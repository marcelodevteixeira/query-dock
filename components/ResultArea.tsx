
import React, { useState } from 'react';
import { ExecutionResult } from '../types';
import { Download, Terminal, Table, Brain, AlertCircle, CheckCircle2, XCircle, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ResultAreaProps {
  results: ExecutionResult[];
  isDarkMode?: boolean;
  onExplainError?: (errorMessage: string) => void;
}

const DISPLAY_LIMIT = 1000;

const ResultArea: React.FC<ResultAreaProps> = ({ results, isDarkMode = false, onExplainError }) => {
  const [activeTab, setActiveTab] = useState<'results' | 'messages'>('results');
  const dataResults = results.filter(res => res.success && res.data);

  const exportToExcel = (gridIdx: number = 0) => {
    const res = dataResults[gridIdx];
    if (!res || !res.data || !res.columns) return;

    const worksheet = XLSX.utils.json_to_sheet(res.data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Results");
    XLSX.writeFile(workbook, `Query_Dock_Result_${gridIdx + 1}.xlsx`);
  };

  return (
    <div className={`flex flex-col h-full ssms-font transition-colors ${isDarkMode ? 'bg-[#1E1E1E] text-[#D4D4D4]' : 'bg-white text-[#1e1e1e]'}`}>
      {/* Barra de Abas Superior com Exportação Discreta */}
      <div className={`flex items-center justify-between border-t border-b transition-colors ${isDarkMode ? 'bg-[#252526] border-[#333]' : 'bg-[#E9ECF1] border-[#B9C9DA]'}`}>
        <div className="flex h-full">
          <button 
            onClick={() => setActiveTab('results')}
            className={`px-4 py-1 text-[11px] flex items-center space-x-2 transition-all ${activeTab === 'results' ? (isDarkMode ? 'bg-[#1E1E1E] border-t-2 border-t-[#007ACC] text-[#D4D4D4] font-semibold' : 'bg-white border-t-2 border-t-[#0078D4] border-r border-[#B9C9DA] text-black font-semibold') : (isDarkMode ? 'text-[#969696] hover:bg-[#3E3E42]' : 'text-gray-600 hover:bg-[#D9EBF9]')}`}
          >
            <Table size={12} />
            <span>Results {dataResults.length > 0 && `(${dataResults.length})`}</span>
          </button>
          <button 
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-1 text-[11px] flex items-center space-x-2 transition-all ${activeTab === 'messages' ? (isDarkMode ? 'bg-[#1E1E1E] border-t-2 border-t-[#007ACC] text-[#D4D4D4] font-semibold' : 'bg-white border-t-2 border-t-[#0078D4] border-l border-r border-[#B9C9DA] text-black font-semibold') : (isDarkMode ? 'text-[#969696] hover:bg-[#3E3E42]' : 'text-gray-600 hover:bg-[#D9EBF9]')}`}
          >
            <Terminal size={12} />
            <span>Messages {results.length > 0 && `(${results.length})`}</span>
          </button>
        </div>

        {/* Botão de Exportação DISCRETO */}
        {activeTab === 'results' && dataResults.length > 0 && (
          <div className="pr-4 flex items-center h-full">
            <button 
              onClick={() => exportToExcel(0)}
              className={`flex items-center space-x-1.5 px-2 py-0.5 border border-transparent rounded-sm transition-colors group ${isDarkMode ? 'text-green-500/70 hover:bg-[#3E3E42] hover:border-[#454545]' : 'text-green-700/70 hover:bg-[#D9EBF9] hover:border-[#B9C9DA]'}`}
              title="Exportar para Excel"
            >
              <FileSpreadsheet size={12} />
              <span className="text-[10px] font-medium tracking-tight">Excel</span>
            </button>
          </div>
        )}
      </div>

      <div className={`flex-1 overflow-auto transition-colors ${isDarkMode ? 'bg-[#1E1E1E]' : 'bg-white'}`}>
        {activeTab === 'results' && (
          <div className="min-h-full">
            {dataResults.length > 0 ? (
              <div className="flex flex-col space-y-4 pb-10">
                {dataResults.map((res, gridIdx) => {
                  const hasMore = res.data && res.data.length > DISPLAY_LIMIT;
                  const visibleData = hasMore ? res.data?.slice(0, DISPLAY_LIMIT) : res.data;

                  return (
                    <div key={gridIdx} className={`relative group border-b flex flex-col ${isDarkMode ? 'border-[#333]' : 'border-[#B9C9DA]'}`}>
                      {/* Tabela de Resultados */}
                      <div className="overflow-x-auto w-full">
                        <table className={`min-w-full text-[11px] border-collapse select-text transition-colors ${isDarkMode ? 'text-[#D4D4D4]' : 'text-black'}`}>
                          <thead className={`sticky top-0 z-10 transition-colors ${isDarkMode ? 'bg-[#2D2D2D]' : 'bg-[#F0F0F0]'}`}>
                            <tr>
                              <th className={`border px-2 py-0.5 text-left font-normal w-8 ${isDarkMode ? 'border-[#454545] bg-[#2D2D2D] text-[#808080]' : 'border-[#B9C9DA] bg-[#F0F0F0] text-gray-500'}`}>#</th>
                              {res.columns?.map((col, i) => (
                                <th key={i} className={`border px-2 py-0.5 text-left font-normal whitespace-nowrap ${isDarkMode ? 'border-[#454545] bg-[#2D2D2D] text-[#D4D4D4]' : 'border-[#B9C9DA] bg-[#F0F0F0] text-black'}`}>{col}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {visibleData?.map((row, rowIdx) => (
                              <tr key={rowIdx} className={`transition-colors ${isDarkMode ? 'hover:bg-[#094771] odd:bg-[#1E1E1E] even:bg-[#252526]' : 'hover:bg-[#D9EBF9] odd:bg-white even:bg-[#FAFAFA]'}`}>
                                <td className={`border px-2 py-0.5 text-center ${isDarkMode ? 'border-[#454545] bg-[#2D2D2D] text-[#808080]' : 'border-[#B9C9DA] bg-[#F0F0F0] text-gray-500'}`}>{rowIdx + 1}</td>
                                {res.columns?.map((col, colIdx) => {
                                  const cellValue = row[col];
                                  const isNull = cellValue === null || cellValue === undefined;
                                  return (
                                    <td key={colIdx} className={`border px-2 py-0.5 whitespace-nowrap transition-colors ${isDarkMode ? 'border-[#454545]' : 'border-[#B9C9DA]'}`}>
                                      {isNull ? (
                                        <span className="text-[#808080] italic">NULL</span>
                                      ) : (
                                        String(cellValue)
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                            {hasMore && (
                              <tr>
                                <td colSpan={(res.columns?.length || 0) + 1} className={`p-4 text-center transition-colors ${isDarkMode ? 'bg-[#2d2d2d] text-[#969696]' : 'bg-amber-50 text-amber-700'}`}>
                                  <div className="flex flex-col items-center justify-center space-y-1">
                                    <AlertCircle size={16} />
                                    <p className="font-bold">Visualização limitada às primeiras {DISPLAY_LIMIT} linhas.</p>
                                    <p className="text-[10px]">Use o botão Excel no topo para baixar o conjunto completo ({res.data?.length} linhas).</p>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Barra de Status Inferior */}
                      <div className={`text-[10px] px-2 py-0.5 border-t flex items-center justify-between transition-colors ${isDarkMode ? 'bg-[#252526] text-[#969696] border-[#333]' : 'bg-[#E9ECF1] text-gray-500 border-[#B9C9DA]'}`}>
                        <div className="flex items-center space-x-4">
                           <span className="font-semibold">Grid {gridIdx + 1}</span>
                           <span className="opacity-60">{res.data?.length} row(s) affected</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-gray-400 text-[11px] italic p-4">
                No data results returned for the last execution.
              </div>
            )}
          </div>
        )}

        {activeTab === 'messages' && (
          <div className={`sql-font text-[12px] p-0 h-full overflow-y-auto transition-colors ${isDarkMode ? 'bg-[#1E1E1E] text-[#D4D4D4]' : 'bg-white text-black'}`}>
            {results.length > 0 ? (
              <div className="flex flex-col">
                {results.map((res, i) => (
                  <div key={i} className={`p-3 border-b transition-colors ${isDarkMode ? 'border-[#333]' : 'border-gray-100'} ${!res.success ? (isDarkMode ? 'bg-red-900/10' : 'bg-red-50/50') : ''}`}>
                    <div className="flex items-start space-x-3">
                      <div className="mt-0.5 flex-shrink-0">
                        {res.success ? 
                          <CheckCircle2 size={16} className="text-green-500" /> : 
                          <XCircle size={16} className="text-red-500" />
                        }
                      </div>
                      <div className="flex-1">
                        <div className={`font-bold text-[11px] mb-1 flex items-center justify-between`}>
                           <span className={res.success ? 'text-blue-500' : 'text-red-600'}>
                              {res.success ? 'SUCCESS' : 'EXECUTION ERROR'}
                           </span>
                           <span className="opacity-40 font-normal">Command #{i+1}</span>
                        </div>
                        
                        {res.commandText && (
                          <div className={`text-[10px] font-mono p-1.5 mb-2 rounded border truncate ${isDarkMode ? 'bg-black/20 border-white/5 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
                            {res.commandText}
                          </div>
                        )}

                        <div className="mt-1 leading-relaxed whitespace-pre-wrap">{res.message}</div>
                        
                        {!res.success && onExplainError && (
                          <button 
                            onClick={() => onExplainError(res.message)}
                            className={`mt-3 flex items-center space-x-1.5 px-3 py-1.5 rounded border text-[10px] font-bold uppercase tracking-tight shadow-sm transition-all ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545] text-blue-400 hover:bg-[#3E3E42]' : 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100'}`}
                          >
                            <Brain size={12} />
                            <span>Dock Suporte</span>
                          </button>
                        )}

                        <div className="text-gray-500 text-[10px] mt-2 italic flex items-center space-x-2">
                          <span>{new Date().toLocaleTimeString()}</span>
                          <span>•</span>
                          <span>Time: {res.executionTime.toFixed(2)}ms</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-400 italic p-4">No execution log available.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultArea;
