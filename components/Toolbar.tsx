
import React from 'react';
import { Play, Database as DbIcon, Save, History, FilePlus, Upload, Database, Trophy, Moon, Sun } from 'lucide-react';
import { SqlDialect } from '../types';

interface ToolbarProps {
  onExecute: () => void;
  onNewQuery: () => void;
  onLoadWorkspace: () => void;
  onImportData: () => void;
  onSaveWorkspace: () => void;
  onToggleHistory: () => void;
  onCreateAssignment: () => void;
  databases: string[];
  currentDb: string;
  onDbChange?: (db: string) => void;
  dialect: SqlDialect;
  onDialectChange: (dialect: SqlDialect) => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ 
  onExecute, onNewQuery, onLoadWorkspace, onImportData, onSaveWorkspace, onToggleHistory, onCreateAssignment,
  databases, currentDb, onDbChange, dialect, onDialectChange,
  isDarkMode = false, onToggleTheme
}) => {
  return (
    <div className={`border-b p-1.5 flex items-center space-x-1.5 ssms-font transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#333]' : 'bg-[#E9ECF1] border-[#B9C9DA]'}`}>
      
      <div className={`flex items-center space-x-1 border-r pr-2 ml-1 ${isDarkMode ? 'border-[#454545]' : 'border-[#B9C9DA]'}`}>
        <button onClick={onNewQuery} className={`p-1.5 rounded-md transition-all ${isDarkMode ? 'hover:bg-[#3E3E42] text-blue-400' : 'hover:bg-[#D9EBF9] text-blue-600'}`} title="Nova Query (Ctrl+N)">
          <FilePlus size={18} />
        </button>
        <button onClick={onLoadWorkspace} className={`p-1.5 rounded-md transition-all ${isDarkMode ? 'hover:bg-[#3E3E42] text-[#DAA520]' : 'hover:bg-[#D9EBF9] text-[#DAA520]'}`} title="Abrir Workspace">
          <Upload size={18} />
        </button>
        <button onClick={onImportData} className={`p-1.5 rounded-md transition-all ${isDarkMode ? 'hover:bg-[#3E3E42] text-green-400' : 'hover:bg-[#D9EBF9] text-green-600'}`} title="Importar Dados / Restore">
          <Database size={18} />
        </button>
        <button onClick={onSaveWorkspace} className={`p-1.5 rounded-md transition-all ${isDarkMode ? 'hover:bg-[#3E3E42] text-purple-400' : 'hover:bg-[#D9EBF9] text-purple-600'}`} title="Salvar Projeto">
          <Save size={18} />
        </button>
        <div className={`w-[1px] h-4 mx-1 ${isDarkMode ? 'bg-[#454545]' : 'bg-[#B9C9DA]'}`} />
        <button onClick={onCreateAssignment} className={`p-1.5 rounded-md transition-all ${isDarkMode ? 'hover:bg-blue-500/10 text-blue-400' : 'hover:bg-blue-100 text-blue-700'}`} title="Criar Nova Tarefa Acadêmica">
          <Trophy size={18} />
        </button>
      </div>

      <div className={`flex items-center space-x-3 border-r px-3 ${isDarkMode ? 'border-[#454545]' : 'border-[#B9C9DA]'}`}>
         <select 
            value={dialect}
            onChange={(e) => onDialectChange(e.target.value as SqlDialect)}
            className={`border px-2 py-0.5 text-[11px] rounded outline-none font-bold ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] text-[#D4D4D4]' : 'bg-white border-[#B9C9DA] text-black'}`}
          >
            <option value="SQL">Engine SQL</option>
            <option value="MYSQL">Engine MySQL</option>
            <option value="POSTGRESQL">Engine PostgreSQL</option>
          </select>

         <div className={`flex items-center border px-2 py-0.5 rounded min-w-[120px] text-[11px] ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545]' : 'bg-white border-[#B9C9DA]'}`}>
            <DbIcon size={12} className="text-[#FFD700] mr-2" />
            <select 
              value={currentDb}
              onChange={(e) => onDbChange && onDbChange(e.target.value)}
              className={`outline-none bg-transparent w-full cursor-pointer font-bold ${isDarkMode ? 'text-[#D4D4D4]' : 'text-black'}`}
            >
              {databases.map(db => <option key={db} value={db}>{db}</option>)}
            </select>
         </div>
      </div>

      <div className="flex items-center px-3 border-r">
        <button 
          onClick={onExecute}
          className="flex items-center space-x-2 px-6 py-1.5 bg-[#0078D4] hover:bg-[#005a9e] text-white rounded text-[12px] font-bold shadow-sm transition-all active:scale-95"
          title="Executar (F5)"
        >
          <Play size={14} fill="currentColor" />
          <span>Execute</span>
        </button>
      </div>

      <button onClick={onToggleHistory} className={`p-1.5 rounded hover:bg-black/5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} title="Histórico">
        <History size={18} />
      </button>

      <div className="flex-1" />
      
      <button onClick={onToggleTheme} className={`p-2 rounded-full hover:bg-black/5 ${isDarkMode ? 'text-yellow-400' : 'text-slate-400'}`}>
        {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </div>
  );
};

export default Toolbar;
