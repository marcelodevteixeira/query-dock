
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import ObjectExplorer from './components/ObjectExplorer';
import Editor from './components/Editor';
import ResultArea from './components/ResultArea';
import Toolbar from './components/Toolbar';
import RestoreModal from './components/RestoreModal';
import HelpManualModal from './components/HelpManualModal';
import LandingPage from './components/LandingPage';
import SplashScreen from './components/SplashScreen';
import OfficialLogo from './components/OfficialLogo';
import AssignmentCreator from './components/AssignmentCreator';
import { SqlEngine } from './services/SqlEngine';
import { ServerState, ExecutionResult, SqlDialect, QueryTab, AIChatMessage, ExerciseMode } from './types';
import { X, Plus, User, Brain, FilePlus, Database, FileText, Sparkles, Trophy, Info, Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const STORAGE_KEY = 'query_dock_workspace_v1';
const THEME_KEY = 'query_dock_theme';

const App: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [showLanding, setShowLanding] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem(THEME_KEY) === 'dark');
  const [userName, setUserName] = useState('Acadêmico-Convidado');
  
  const [dialect, setDialect] = useState<SqlDialect>('MYSQL');
  const [engine] = useState(new SqlEngine('MYSQL'));
  const [serverState, setServerState] = useState<ServerState>(engine.getState());
  
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  
  const [selectedText, setSelectedText] = useState<string>('');
  const [sidebarWidth, setSidebarWidth] = useState(260);
  const [tabs, setTabs] = useState<QueryTab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string>('');

  const [showAI, setShowAI] = useState(false);
  const [aiMessages, setAiMessages] = useState<AIChatMessage[]>([
    { role: 'model', text: 'Sessão iniciada. Como posso ajudar com suas queries hoje?' }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const aiScrollRef = useRef<HTMLDivElement>(null);

  const activeTab = useMemo(() => tabs.find(t => t.id === activeTabId), [tabs, activeTabId]);

  const addTab = useCallback((name?: string, content?: string, exerciseData?: Partial<QueryTab>) => {
    const newId = Math.random().toString(36).substr(2, 9);
    const newTab: QueryTab = { 
      id: newId, 
      name: name || `consulta${tabs.length + 1}.sql`, 
      content: content || '-- Novo Script SQL\n', 
      results: [],
      ...exerciseData
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newId);
    return newId;
  }, [tabs.length]);

  const closeTab = useCallback((e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setTabs(prev => {
      const newTabs = prev.filter(t => t.id !== id);
      if (activeTabId === id) {
        if (newTabs.length > 0) {
          setActiveTabId(newTabs[newTabs.length - 1].id);
        } else {
          setActiveTabId('');
        }
      }
      return newTabs;
    });
  }, [activeTabId]);

  const executeQuery = useCallback(() => {
    setTabs(prev => {
      const current = prev.find(t => t.id === activeTabId);
      if (!current || current.isCompleted) return prev;
      
      const codeToExecute = (selectedText && selectedText.trim().length > 0) ? selectedText : current.content;
      const executionResults = engine.execute(codeToExecute);
      setServerState(engine.getState());
      
      return prev.map(t => t.id === activeTabId ? { ...t, results: executionResults } : t);
    });
  }, [engine, activeTabId, selectedText]);

  const validateExercise = useCallback(() => {
    const current = activeTab;
    if (!current || !current.isExercise || current.isCompleted) return;

    // 1. Executar a solução do professor para ter o gabarito
    const expectedResults = engine.execute(current.solutionSql || '');
    const studentResults = engine.execute(current.content);

    const expected = expectedResults[0];
    const student = studentResults[0];

    let success = false;
    let feedback = "";

    if (!student.success) {
      feedback = "Sua query possui erros de sintaxe. Corrija-os antes de enviar.";
    } else if (!expected.data || !student.data) {
      feedback = "Erro ao processar dados de comparação.";
    } else {
      // Comparação estrutural profunda
      const sameLength = expected.data.length === student.data.length;
      const sameCols = JSON.stringify(expected.columns?.sort()) === JSON.stringify(student.columns?.sort());
      const sameData = JSON.stringify(expected.data) === JSON.stringify(student.data);

      if (sameLength && sameCols && sameData) {
        success = true;
        feedback = "Excelente! Sua query retornou exatamente o conjunto de dados esperado.";
      } else {
        feedback = "Resultado incorreto. Verifique se você aplicou todos os filtros e ordenações solicitados.";
        if (!sameCols) feedback += " (As colunas retornadas não batem com o esperado)";
        else if (!sameLength) feedback += ` (Esperado: ${expected.data.length} linhas, Recebido: ${student.data.length})`;
      }
    }

    setTabs(prev => prev.map(t => {
      if (t.id === activeTabId) {
        const attempts = (t.currentAttempts || 0) + 1;
        const reachedMax = t.exerciseMode === 'EVALUATION' && attempts >= (t.maxAttempts || 3);
        return {
          ...t,
          currentAttempts: attempts,
          isCompleted: success || reachedMax,
          score: success ? 100 : (reachedMax ? 0 : undefined),
          results: [{
            success: success,
            message: feedback,
            executionTime: 0,
            commandText: "SISTEMA DE AVALIAÇÃO"
          }]
        };
      }
      return t;
    }));
  }, [activeTab, engine, activeTabId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F5' || (e.ctrlKey && e.key === 'Enter')) {
        e.preventDefault();
        executeQuery();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [executeQuery]);

  const handleShareExercise = (exerciseConfig: any) => {
    const payload = { 
      type: 'EXERCISE_v1',
      title: exerciseConfig.title,
      instruction: exerciseConfig.instruction,
      mode: exerciseConfig.mode,
      initialSql: exerciseConfig.initialSql,
      solutionSql: exerciseConfig.solutionSql,
      maxAttempts: exerciseConfig.maxAttempts,
      db: serverState.currentDatabase,
      dialect: dialect
    };
    
    const token = btoa(encodeURIComponent(JSON.stringify(payload)));
    const url = `${window.location.origin}${window.location.pathname}?task=${token}`;
    
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      alert("Link de Tarefa gerado e copiado! Envie para seus alunos.");
    } else {
      window.prompt("Copie o link da tarefa:", url);
    }
  };

  useEffect(() => {
    const init = async () => {
      const params = new URLSearchParams(window.location.search);
      const taskToken = params.get('task');
      
      if (taskToken) {
        try {
          const data = JSON.parse(decodeURIComponent(atob(taskToken)));
          setDialect(data.dialect);
          engine.setDialect(data.dialect);
          
          addTab(`Tarefa: ${data.title}`, data.initialSql, {
            isExercise: true,
            exerciseTitle: data.title,
            instruction: data.instruction,
            exerciseMode: data.mode,
            solutionSql: data.solutionSql,
            maxAttempts: data.maxAttempts || 3,
            currentAttempts: 0
          });
          
          setShowLanding(false);
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch(e) {
          console.error("Erro ao carregar tarefa");
        }
      } else {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            engine.restoreFullState(parsed.serverState);
            setServerState(engine.getState());
            setTabs(parsed.tabs || []);
            setActiveTabId(parsed.activeTabId || '');
          } catch(e) {}
        }
      }
    };
    init();
  }, [addTab, engine]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, isDarkMode ? 'dark' : 'light');
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  if (isInitializing) return <SplashScreen onFinish={() => setIsInitializing(false)} isDarkMode={isDarkMode} />;

  return (
    <>
      {showLanding && (
        <LandingPage onStart={(name) => { if(name.trim()) setUserName(name); setShowLanding(false); }} isDarkMode={isDarkMode} toggleTheme={() => setIsDarkMode(!isDarkMode)} />
      )}

      <div className={`flex flex-col h-screen w-full overflow-hidden select-none transition-colors ${isDarkMode ? 'bg-[#1e1e1e] text-[#d4d4d4]' : 'bg-[#f3f3f3] text-[#333]'}`}>
        
        {/* Barra Superior */}
        <div className={`h-8 flex items-center px-4 border-b transition-colors ${isDarkMode ? 'bg-[#252526] border-[#333]' : 'bg-[#efefef] border-[#ccc]'}`}>
          <div className="flex-1 flex items-center font-bold tracking-tight opacity-40">
            <span className="uppercase text-[11px] tracking-widest">Query Dock Simulator v3.2</span>
          </div>
          <div className="flex items-center space-x-4 h-full">
            <div className="flex items-center space-x-2 opacity-60 h-full pt-[1px]">
              <User size={14} className="flex-shrink-0" />
              <span className="text-[11px] font-bold whitespace-nowrap">{userName}</span>
            </div>
          </div>
        </div>

        <Toolbar 
          onExecute={executeQuery} 
          onNewQuery={() => addTab()}
          onLoadWorkspace={() => {}}
          onImportData={() => setIsRestoreModalOpen(true)}
          onSaveWorkspace={() => {}}
          onToggleHistory={() => {}}
          onCreateAssignment={() => setIsCreatorOpen(true)}
          databases={Object.keys(serverState.databases)} 
          currentDb={serverState.currentDatabase} 
          onDbChange={(db) => { engine.setCurrentDatabase(db); setServerState(engine.getState()); }} 
          dialect={dialect} 
          onDialectChange={(d) => { setDialect(d); engine.setDialect(d); setServerState(engine.getState()); }} 
          isDarkMode={isDarkMode} 
          onToggleTheme={() => setIsDarkMode(!isDarkMode)} 
        />

        {/* Notificação de Exercício Ativo */}
        {activeTab?.isExercise && (
          <div className={`px-6 py-2 border-b flex items-center justify-between shadow-sm animate-in slide-in-from-top duration-300 ${isDarkMode ? 'bg-[#2d2d2d] border-[#444]' : 'bg-blue-50 border-blue-100'}`}>
            <div className="flex items-center space-x-4">
              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-500 text-white'}`}>
                <Trophy size={16} />
              </div>
              <div>
                <h4 className="text-[12px] font-bold flex items-center">
                  {activeTab.exerciseTitle} 
                  <span className={`ml-3 px-2 py-0.5 rounded text-[9px] uppercase tracking-widest ${activeTab.exerciseMode === 'EVALUATION' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                    {activeTab.exerciseMode === 'EVALUATION' ? 'Avaliativa' : 'Treino Livre'}
                  </span>
                </h4>
                <p className="text-[11px] opacity-70 mt-0.5">{activeTab.instruction}</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              {activeTab.exerciseMode === 'EVALUATION' && (
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase opacity-40">Tentativas</div>
                  <div className={`text-[13px] font-black ${activeTab.currentAttempts! >= activeTab.maxAttempts! ? 'text-red-500' : ''}`}>
                    {activeTab.currentAttempts} / {activeTab.maxAttempts}
                  </div>
                </div>
              )}
              {!activeTab.isCompleted ? (
                <button 
                  onClick={validateExercise}
                  className="flex items-center space-x-2 px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold shadow-lg transition-all active:scale-95"
                >
                  <Send size={14} />
                  <span className="uppercase text-[11px] tracking-wider">Entregar Tarefa</span>
                </button>
              ) : (
                <div className="flex items-center space-x-2 px-6 py-2 bg-slate-500/20 text-slate-500 rounded-lg font-bold">
                  <CheckCircle2 size={16} />
                  <span className="uppercase text-[11px] tracking-wider">Tarefa Finalizada</span>
                  {activeTab.score !== undefined && (
                    <span className="ml-2 bg-blue-500 text-white px-2 rounded-md">Score: {activeTab.score}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden relative">
          <div style={{ width: sidebarWidth }} className="flex-shrink-0">
            <ObjectExplorer serverState={serverState} isDarkMode={isDarkMode} onScriptTable={(t) => addTab(`DDL_${t}.sql`, engine.generateTableScript(t))} onSelectTop={(t) => addTab(`Top_${t}.sql`, engine.generateSelectTopScript(t))} />
          </div>

          <div className={`w-[3px] cursor-col-resize transition-colors ${isDarkMode ? 'bg-[#333] hover:bg-[#007ACC]' : 'bg-[#ccc] hover:bg-[#0078D4]'}`}
            onMouseDown={(e) => {
              const startX = e.clientX;
              const startWidth = sidebarWidth;
              const move = (m: MouseEvent) => setSidebarWidth(Math.max(150, Math.min(600, startWidth + (m.clientX - startX))));
              const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
              document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
            }}
          />

          <div className="flex-1 flex flex-col overflow-hidden">
            <div className={`flex overflow-x-auto no-scrollbar items-center border-b ${isDarkMode ? 'bg-[#252526] border-[#333]' : 'bg-[#efefef] border-[#ccc]'}`}>
              {tabs.map(tab => (
                <div key={tab.id} onClick={() => setActiveTabId(tab.id)} className={`flex items-center min-w-[120px] max-w-[200px] h-[28px] px-3 text-[11px] border-r cursor-pointer transition-all ${activeTabId === tab.id ? (isDarkMode ? 'bg-[#1e1e1e] border-t-2 border-t-[#0078d4] text-white font-semibold' : 'bg-white border-t-2 border-t-[#0078d4] text-black font-semibold') : (isDarkMode ? 'bg-[#2d2d2d] text-[#969696] hover:bg-[#3E3E42]' : 'bg-[#e1e1e1] text-[#666] hover:bg-[#dcdcdc]')}`}>
                  <FileText size={12} className="mr-2 opacity-50" />
                  <span className="truncate flex-1">{tab.name}</span>
                  <X size={12} className="ml-2 opacity-40 hover:text-red-500 hover:opacity-100 transition-all" onClick={(e) => closeTab(e, tab.id)} />
                </div>
              ))}
              <button onClick={() => addTab()} className="px-3 hover:bg-black/5 h-full transition-colors"><Plus size={14} /></button>
            </div>

            {tabs.length > 0 ? (
              <div className="flex-1 flex flex-col min-h-0">
                 <div className="h-1/2 min-h-0 flex-shrink-0">
                    <Editor value={activeTab?.content || ''} onChange={(c) => setTabs(t => t.map(x => x.id === activeTabId ? {...x, content: c} : x))} onSelectionChange={setSelectedText} serverState={serverState} isDarkMode={isDarkMode} />
                 </div>
                 <div className={`h-[4px] cursor-row-resize transition-colors ${isDarkMode ? 'bg-[#333]' : 'bg-[#ccc]'}`} />
                 <div className="flex-1 min-h-0 overflow-hidden">
                    <ResultArea results={activeTab?.results || []} isDarkMode={isDarkMode} />
                 </div>
              </div>
            ) : (
              <div className={`flex-1 flex flex-col items-center justify-center transition-colors relative ${isDarkMode ? 'bg-[#1e1e1e]' : 'bg-[#efefef]'}`}>
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
                   <OfficialLogo width={800} isDarkMode={isDarkMode} className="opacity-[0.03] grayscale" animated={false} />
                </div>
                <div className="text-center z-10">
                  <h2 className={`text-2xl font-black uppercase tracking-[0.6em] mb-2 ${isDarkMode ? 'text-slate-700' : 'text-slate-400'}`}>Workplace</h2>
                  <p className={`text-[10px] uppercase tracking-[0.3em] font-medium mb-10 ${isDarkMode ? 'text-slate-600' : 'text-slate-500'}`}>Console de Gerenciamento Pronto</p>
                  <button 
                    onClick={() => addTab()} 
                    className="flex items-center mx-auto space-x-2.5 px-8 py-2.5 bg-[#0078D4] hover:bg-[#005a9e] text-white rounded font-bold shadow-md transition-all active:scale-95 border border-[#006cc0]"
                  >
                    <Plus size={14} />
                    <span className="uppercase tracking-[0.2em] text-[11px]">Nova Query</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {isCreatorOpen && (
          <AssignmentCreator 
            onClose={() => setIsCreatorOpen(false)} 
            onShare={handleShareExercise}
            isDarkMode={isDarkMode}
          />
        )}

        <div className={`h-6 text-white flex items-center px-4 justify-between text-[10px] font-bold tracking-widest ${isDarkMode ? 'bg-[#007ACC]' : 'bg-[#0078D4]'}`}>
           <span>INSTÂNCIA: (LOCAL)\SQL2025</span>
        </div>

        {isRestoreModalOpen && <RestoreModal onClose={() => setIsRestoreModalOpen(false)} onRestore={(db, content, type) => {
          if (type === 'JSON') engine.restoreDatabase(JSON.parse(content));
          else engine.execute(`CREATE DATABASE ${db}; USE ${db}; ${content}`);
          setServerState(engine.getState()); setIsRestoreModalOpen(false);
        }} isDarkMode={isDarkMode} />}
        {isHelpModalOpen && <HelpManualModal onClose={() => setIsHelpModalOpen(false)} isDarkMode={isDarkMode} />}
      </div>
    </>
  );
};

export default App;
