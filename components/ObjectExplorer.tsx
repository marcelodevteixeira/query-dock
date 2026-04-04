
import React, { useState } from 'react';
import { Database, ServerState, Table } from '../types';
import { Database as DbIcon, Table as TableIcon, ChevronRight, ChevronDown, Folder, Server, FileCode, Eye } from 'lucide-react';

interface ObjectExplorerProps {
  serverState: ServerState;
  onScriptTable?: (tableName: string) => void;
  onSelectTop?: (tableName: string) => void;
  isDarkMode?: boolean;
}

const ObjectExplorer: React.FC<ObjectExplorerProps> = ({ serverState, onScriptTable, onSelectTop, isDarkMode = false }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ 'server': true, 'databases': true });

  const toggle = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const renderDatabases = () => {
    return Object.values(serverState.databases).map((db: Database) => (
      <div key={db.name} className="ml-4">
        <div 
          className={`flex items-center cursor-pointer py-0.5 text-[11.5px] transition-colors ${isDarkMode ? 'hover:bg-[#3E3E42]' : 'hover:bg-[#D9EBF9]'}`}
          onClick={() => toggle(`db-${db.name}`)}
        >
          {expanded[`db-${db.name}`] ? <ChevronDown size={14} className="text-[#808080]" /> : <ChevronRight size={14} className="text-[#808080]" />}
          <DbIcon size={14} className="text-[#FFD700] mx-1" fill="#FFD700" fillOpacity={isDarkMode ? 0.4 : 0.2} />
          <span className={isDarkMode ? 'text-[#D4D4D4]' : 'text-[#1e1e1e]'}>{db.name}</span>
        </div>

        {expanded[`db-${db.name}`] && (
          <div className="ml-4">
            <div className={`flex items-center cursor-pointer py-0.5 text-[11.5px] transition-colors ${isDarkMode ? 'hover:bg-[#3E3E42]' : 'hover:bg-[#D9EBF9]'}`} onClick={() => toggle(`tables-${db.name}`)}>
                {expanded[`tables-${db.name}`] ? <ChevronDown size={14} className="text-[#808080]" /> : <ChevronRight size={14} className="text-[#808080]" />}
                <Folder size={14} className="text-[#F0D890] mx-1" fill="#F0D890" fillOpacity={isDarkMode ? 0.6 : 0.4} />
                <span className={isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}>Tables</span>
            </div>
            
            {expanded[`tables-${db.name}`] && Object.values(db.tables).map((table: Table) => (
              <div key={table.name} className="ml-4 group relative">
                <div 
                  className={`flex items-center cursor-pointer py-0.5 text-[11.5px] transition-colors ${isDarkMode ? 'hover:bg-[#3E3E42]' : 'hover:bg-[#D9EBF9]'}`}
                  onClick={() => toggle(`table-${db.name}-${table.name}`)}
                >
                  {expanded[`table-${db.name}-${table.name}`] ? <ChevronDown size={14} className="text-[#808080]" /> : <ChevronRight size={14} className="text-[#808080]" />}
                  <TableIcon size={14} className="text-[#4F81BD] mx-1" fill="#4F81BD" fillOpacity={isDarkMode ? 0.5 : 0.2} />
                  <span className={isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}>{table.schema}.{table.name}</span>
                  
                  <div className="ml-auto flex items-center space-x-1 pr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onSelectTop && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onSelectTop(table.name); }}
                        className={`p-0.5 rounded ${isDarkMode ? 'hover:bg-[#555] text-green-400' : 'hover:bg-green-100 text-green-600'}`}
                        title="Select Top 1000 Rows"
                      >
                        <Eye size={12} />
                      </button>
                    )}
                    {onScriptTable && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onScriptTable(table.name); }}
                        className={`p-0.5 rounded ${isDarkMode ? 'hover:bg-[#555] text-blue-400' : 'hover:bg-blue-100 text-blue-600'}`}
                        title="Script Table as CREATE"
                      >
                        <FileCode size={12} />
                      </button>
                    )}
                  </div>
                </div>

                {expanded[`table-${db.name}-${table.name}`] && (
                   <div className="ml-4">
                      <div className={`flex items-center cursor-pointer py-0.5 text-[11.5px] ${isDarkMode ? 'hover:bg-[#3E3E42]' : 'hover:bg-[#D9EBF9]'}`}>
                        <ChevronRight size={14} className="text-[#808080]" />
                        <Folder size={14} className="text-[#F0D890] mx-1" fill="#F0D890" fillOpacity={isDarkMode ? 0.6 : 0.4} />
                        <span className={isDarkMode ? 'text-[#969696]' : 'text-[#666]'}>Columns</span>
                      </div>
                   </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    ));
  };

  return (
    <div className={`h-full border-r overflow-y-auto ssms-font select-none transition-colors ${isDarkMode ? 'bg-[#252526] border-[#333]' : 'bg-white border-[#B9C9DA]'}`}>
      <div className={`p-1.5 font-semibold text-[12px] border-b transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#333] text-[#CCC]' : 'bg-[#E9ECF1] border-[#B9C9DA] text-[#333]'}`}>
        Object Explorer
      </div>
      <div className="p-1">
        <div className={`flex items-center py-0.5 text-[11.5px] cursor-pointer transition-colors ${isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}`} onClick={() => toggle('server')}>
          {expanded['server'] ? <ChevronDown size={14} className="text-[#808080]" /> : <ChevronRight size={14} className="text-[#808080]" />}
          <Server size={14} className={`mx-1 ${isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}`} />
          <span className="font-semibold">(local)\SQL2025</span>
        </div>

        {expanded['server'] && (
          <div className="ml-4">
            <div className={`flex items-center cursor-pointer py-0.5 text-[11.5px] transition-colors ${isDarkMode ? 'hover:bg-[#3E3E42]' : 'hover:bg-[#D9EBF9]'}`} onClick={() => toggle('databases')}>
              {expanded['databases'] ? <ChevronDown size={14} className="text-[#808080]" /> : <ChevronRight size={14} className="text-[#808080]" />}
              <Folder size={14} className="text-[#F0D890] mx-1" fill="#F0D890" fillOpacity={isDarkMode ? 0.6 : 0.4} />
              <span className={isDarkMode ? 'text-[#D4D4D4]' : 'text-[#333]'}>Databases</span>
            </div>
            {expanded['databases'] && renderDatabases()}
          </div>
        )}
      </div>
    </div>
  );
};

export default ObjectExplorer;
