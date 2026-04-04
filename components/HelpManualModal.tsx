
import React, { useState } from 'react';
import { X, HelpCircle, Book, Code, Database, Zap, Terminal, ShieldCheck, Layers, Sparkles, Monitor, Download } from 'lucide-react';
import OfficialLogo from './OfficialLogo';

interface HelpManualModalProps {
  onClose: () => void;
  isDarkMode?: boolean;
}

const HelpManualModal: React.FC<HelpManualModalProps> = ({ onClose, isDarkMode = false }) => {
  const [activeSection, setActiveSection] = useState<'intro' | 'sql' | 'engine' | 'workspace' | 'shortcuts'>('intro');

  const sections = [
    { id: 'intro', label: 'Visão Geral', icon: <Book size={14} /> },
    { id: 'sql', label: 'Dialetos SQL', icon: <Code size={14} /> },
    { id: 'engine', label: 'Arquitetura Engine', icon: <Layers size={14} /> },
    { id: 'workspace', label: 'Gestão Workspace', icon: <Database size={14} /> },
    { id: 'shortcuts', label: 'Atalhos Teclado', icon: <Terminal size={14} /> },
  ];

  // Fix: Made children optional to satisfy TypeScript compiler even when children are provided in JSX context.
  // This resolves "Property 'children' is missing in type '{}'" errors when nested within complex JSX structures.
  const Kbd = ({ children }: { children?: React.ReactNode }) => (
    <kbd className={`px-2 py-1 rounded text-[10px] font-mono font-bold shadow-sm border transition-colors ${
      isDarkMode 
      ? 'bg-[#3E3E42] border-[#454545] text-white shadow-black/40' 
      : 'bg-[#F3F3F3] border-[#CCC] text-[#333] shadow-slate-200'
    }`}>
      {children}
    </kbd>
  );

  return (
    <div className="fixed inset-0 z-[4000] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className={`w-[920px] h-[640px] shadow-2xl border flex flex-col ssms-font animate-in fade-in zoom-in duration-300 transition-all ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-[#F0F0F0] border-[#999]'}`}>
        
        {/* Header Corporativo */}
        <div className={`px-4 py-2 flex items-center justify-between border-b transition-colors ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] text-[#D4D4D4]' : 'bg-white border-[#CCC] text-[#333]'}`}>
          <div className="flex items-center text-[12px] space-x-3 font-bold uppercase tracking-widest">
            <OfficialLogo width={20} isDarkMode={isDarkMode} animated={false} />
            <span>Query Dock Enterprise • Documentação Técnica</span>
          </div>
          <button onClick={onClose} className="hover:bg-red-500 hover:text-white p-1.5 transition-colors rounded-md group">
            <X size={18} className="opacity-60 group-hover:opacity-100" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar Navigation */}
          <div className={`w-[220px] border-r p-4 flex flex-col space-y-1.5 transition-colors ${isDarkMode ? 'bg-[#252526] border-[#454545]' : 'bg-[#E9ECF1] border-[#CCC]'}`}>
            <div className={`text-[10px] font-black mb-4 uppercase tracking-[0.2em] opacity-40 ${isDarkMode ? 'text-white' : 'text-black'}`}>Navegação</div>
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id as any)}
                className={`flex items-center space-x-3 px-4 py-2.5 text-[12px] border transition-all rounded-lg ${
                  activeSection === s.id 
                  ? (isDarkMode ? 'bg-[#094771] border-[#007ACC] text-white font-bold shadow-md' : 'bg-white border-[#0078D4] text-[#0078D4] font-bold shadow-md translate-x-1') 
                  : (isDarkMode ? 'border-transparent hover:bg-[#3E3E42] text-[#D4D4D4]' : 'border-transparent hover:bg-[#D9EBF9] text-[#333]')
                }`}
              >
                <span className={activeSection === s.id ? 'text-inherit' : 'opacity-50'}>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
            <div className="flex-1" />
            <div className={`p-4 border rounded-xl text-[10px] space-y-2 transition-colors ${isDarkMode ? 'bg-[#1E1E1E] border-[#454545] text-[#5B9BD5]' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
              <div className="flex items-center space-x-2 font-bold uppercase tracking-tighter">
                <ShieldCheck size={12} />
                <span>Instance Verified</span>
              </div>
              <p className="opacity-70 leading-tight">Engine v3.2.0 Build 2025.A. Stable Production Level.</p>
            </div>
          </div>

          {/* Content Area */}
          <div className={`flex-1 overflow-y-auto p-10 transition-colors ${isDarkMode ? 'bg-[#1E1E1E]' : 'bg-white'}`}>
            {activeSection === 'intro' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                <div className="space-y-2">
                  <h1 className="text-3xl font-black tracking-tight text-[#0078D4]">Enterprise SQL Simulator</h1>
                  <p className={`text-[15px] opacity-70 leading-relaxed font-light ${isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}`}>
                    O Query Dock é uma plataforma de simulação de alta fidelidade projetada para emular o comportamento de RDBMS tradicionais (como SQL Server e MySQL) diretamente no ambiente do navegador, sem dependência de hardware externo.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6">
                  <div className={`p-6 border rounded-2xl space-y-3 transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                       <ShieldCheck size={20} />
                    </div>
                    <h3 className={`font-bold text-[14px] uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>Zero-Install Learning</h3>
                    <p className={`text-[12px] opacity-60 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Ambiente sandbox totalmente isolado. Toda a manipulação de dados ocorre na memória volátil da sessão do cliente.</p>
                  </div>
                  <div className={`p-6 border rounded-2xl space-y-3 transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                       <Monitor size={20} />
                    </div>
                    <h3 className={`font-bold text-[14px] uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>Fidelidade Operacional</h3>
                    <p className={`text-[12px] opacity-60 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Suporte a IntelliSense contextualizado, Object Explorer hierárquico e exportação nativa para Excel.</p>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'sql' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                <h1 className="text-2xl font-black text-[#0078D4]">Dialetos e Gramática</h1>
                <p className={`text-[13px] opacity-70 ${isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}`}>O simulador adapta sua sintaxe com base no modo de engine selecionado (T-SQL, MySQL ou PostgreSQL).</p>
                
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-[11px] font-bold uppercase tracking-widest opacity-40">Principais Implementações</h3>
                    <div className={`p-4 rounded-xl border ${isDarkMode ? 'bg-[#000] border-[#333]' : 'bg-slate-900 border-slate-800'}`}>
                      <code className="text-[13px] text-green-400 font-mono block mb-2">-- Comandos DDL Suportados</code>
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
                        <span>CREATE DATABASE</span>
                        <span>CREATE TABLE</span>
                        <span>DROP TABLE</span>
                        <span>IDENTITY / AUTO_INCREMENT</span>
                        <span>PRIMARY KEY</span>
                        <span>FOREIGN KEY</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-[11px] font-bold uppercase tracking-widest opacity-40">Diferenças de Dialeto</h3>
                    <div className={`p-4 rounded-xl border flex divide-x ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545] divide-[#454545]' : 'bg-slate-50 border-slate-200 divide-slate-200'}`}>
                      <div className="flex-1 pr-4">
                        <span className="text-[10px] font-bold text-blue-500 uppercase mb-2 block">SQL Server (T-SQL)</span>
                        <code className={`text-[11px] font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>SELECT TOP 10 * ...</code>
                        <code className={`text-[11px] font-mono block mt-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>GO (Batch separator)</code>
                      </div>
                      <div className="flex-1 pl-4">
                        <span className="text-[10px] font-bold text-orange-500 uppercase mb-2 block">MySQL / PostgreSQL</span>
                        <code className={`text-[11px] font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>SELECT * ... LIMIT 10</code>
                        <code className={`text-[11px] font-mono block mt-1 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>; (Statement separator)</code>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'engine' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                <h1 className="text-2xl font-black text-[#0078D4]">Arquitetura do Motor</h1>
                <p className={`text-[13px] opacity-70 ${isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}`}>O Query Dock Engine utiliza um sistema de persistência em memória estruturado por objetos para garantir latência zero.</p>
                
                <div className="space-y-6">
                   <div className={`p-5 rounded-2xl border border-l-4 border-l-[#0078D4] ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-blue-50 border-blue-100'}`}>
                      <h4 className={`font-bold text-[14px] flex items-center mb-2 ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>
                        <Zap size={16} className="mr-2 text-blue-500" /> Transações ACID Simuladas
                      </h4>
                      <p className={`text-[12px] opacity-70 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        Implementamos um controle de pilha para comandos de transação. Ao iniciar um <code>BEGIN TRANSACTION</code>, o estado atual do banco é empilhado. O comando <code>ROLLBACK</code> restaura o estado anterior instantaneamente, enquanto o <code>COMMIT</code> limpa o cache de reversão.
                      </p>
                   </div>

                   <div className={`p-5 rounded-2xl border border-l-4 border-l-purple-500 ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-purple-50 border-purple-100'}`}>
                      <h4 className={`font-bold text-[14px] flex items-center mb-2 ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>
                        <Sparkles size={16} className="mr-2 text-purple-500" /> IntelliSense Contextual
                      </h4>
                      <p className={`text-[12px] opacity-70 leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                        O motor de autocompletar analisa o esquema do banco selecionado em tempo real. Ele identifica dinamicamente novas tabelas e colunas assim que o comando de criação (CREATE) é processado com sucesso.
                      </p>
                   </div>
                </div>
              </div>
            )}

            {activeSection === 'workspace' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                <h1 className="text-2xl font-black text-[#0078D4]">Gestão de Workspace</h1>
                <p className={`text-[13px] opacity-70 ${isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}`}>Mantenha seu trabalho seguro e transportável entre sessões.</p>
                
                <div className="grid grid-cols-1 gap-4">
                  <div className={`flex items-start space-x-4 p-5 rounded-2xl border ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <Download className="text-blue-500 mt-1" size={24} />
                    <div>
                      <h4 className={`font-bold text-[14px] ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>Exportação (.qdworkspace)</h4>
                      <p className={`text-[12px] opacity-60 mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Gera um snapshot completo em formato JSON contendo todos os scripts das abas, tabelas criadas no motor e configurações do simulador.</p>
                    </div>
                  </div>
                  <div className={`flex items-start space-x-4 p-5 rounded-2xl border ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-white border-slate-200 shadow-sm'}`}>
                    <Database className="text-green-500 mt-1" size={24} />
                    <div>
                      <h4 className={`font-bold text-[14px] ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>Restore Flexível</h4>
                      <p className={`text-[12px] opacity-60 mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Importe arquivos de banco de dados SQL padrão ou planilhas Excel para criar tabelas instantaneamente através da inferência automática de tipos.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'shortcuts' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
                <h1 className="text-2xl font-black text-[#0078D4]">Atalhos de Produtividade</h1>
                <div className={`border rounded-2xl overflow-hidden ${isDarkMode ? 'bg-[#252526] border-[#454545]' : 'bg-white border-slate-200 shadow-sm'}`}>
                  <table className="w-full text-left text-[13px] border-collapse">
                    <thead className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-[#2d2d2d] text-[#808080]' : 'bg-slate-50 text-slate-500'}`}>
                      <tr>
                        <th className="p-5 border-b border-inherit">Ação do Sistema</th>
                        <th className="p-5 border-b border-inherit">Atalho de Teclado</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${isDarkMode ? 'divide-[#333]' : 'divide-slate-100'}`}>
                      {[
                        { action: 'Executar Script / Seleção', keys: ['F5', 'Ctrl + E'] },
                        { action: 'Formatar Script (Prettier SQL)', keys: ['Ctrl + K + D'] },
                        { action: 'Criar Nova Aba de Query', keys: ['Ctrl + N'] },
                        { action: 'Acionar IntelliSense Manual', keys: ['Ctrl + Espaço'] },
                        { action: 'Múltiplos Cursores (Multi-Edit)', keys: ['Ctrl + Clique'] },
                        { action: 'Alternar Assistente IA', keys: ['Alt + I'] },
                        { action: 'Exportar Resultados para Excel', keys: ['Ctrl + Alt + X'] },
                      ].map((item, idx) => (
                        <tr key={idx} className={`transition-colors ${isDarkMode ? 'hover:bg-[#2D2D2D]' : 'hover:bg-slate-50'}`}>
                          <td className={`p-5 font-bold ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>
                            {item.action}
                          </td>
                          <td className="p-5">
                            <div className="flex items-center space-x-1.5">
                              {item.keys.map((k, kIdx) => (
                                <React.Fragment key={kIdx}>
                                  <Kbd>{k}</Kbd>
                                  {kIdx < item.keys.length - 1 && <span className="text-[10px] opacity-40 px-1 font-bold">ou</span>}
                                </React.Fragment>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={`border-t p-4 flex justify-end transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-[#F0F0F0] border-[#999]'}`}>
          <button 
            onClick={onClose}
            className={`px-10 py-2 rounded-xl border text-[12px] font-bold uppercase tracking-widest transition-all ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] hover:bg-[#454545] text-[#D4D4D4]' : 'bg-[#0078D4] border-transparent text-white hover:bg-[#005a9e] shadow-lg active:scale-95'}`}
          >
            Encerrar Leitura
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpManualModal;
