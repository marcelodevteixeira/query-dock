
import React, { useState, useRef } from 'react';
import { X, Database, Info, Loader2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import { ColumnDefinition, Table, Database as DbType } from '../types';

interface RestoreModalProps {
  onClose: () => void;
  onRestore: (dbName: string, content: string, type: 'JSON' | 'SQL') => void;
  isDarkMode?: boolean;
}

const RestoreModal: React.FC<RestoreModalProps> = ({ onClose, onRestore, isDarkMode = false }) => {
  const [dbName, setDbName] = useState('RestoreDB_1');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<'General' | 'Files' | 'Options'>('General');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const name = file.name.split('.')[0].replace(/[^a-zA-Z0-9_]/g, '');
      setDbName(name);
    }
  };

  const executeRestore = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setProgress(10);
    setStatusMessage('Lendo arquivo de dados...');

    const fileName = selectedFile.name.toLowerCase();
    const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv') || fileName.endsWith('.ods');

    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        setProgress(40);
        setStatusMessage('Analisando estrutura e tipos...');
        
        // Pequeno delay para garantir que o usuário veja a barra se o arquivo for muito pequeno
        await new Promise(r => setTimeout(r, 500));

        if (isExcel) {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          if (jsonData.length === 0) throw new Error("O arquivo selecionado está vazio.");

          setProgress(70);
          setStatusMessage('Indexando registros na memória...');
          await new Promise(r => setTimeout(r, 400));

          // Inferir colunas
          const firstRow = jsonData[0] as any;
          const columns: ColumnDefinition[] = Object.keys(firstRow).map(key => ({
            name: key,
            type: typeof firstRow[key] === 'number' ? 'DECIMAL' : 'NVARCHAR',
            nullable: true,
            isPrimaryKey: false,
            isIdentity: false
          }));

          const tableName = firstSheetName.replace(/[^a-zA-Z0-9_]/g, '') || 'ImportedTable';
          
          const table: Table = {
            name: tableName,
            schema: 'dbo',
            columns,
            data: jsonData,
            identitySeed: 1
          };

          const db: DbType = {
            name: dbName,
            tables: { [tableName]: table },
            views: {}
          };

          setProgress(100);
          setStatusMessage('Restauração concluída com sucesso!');
          await new Promise(r => setTimeout(r, 300));
          onRestore(dbName, JSON.stringify(db), 'JSON');
        } else {
          const content = e.target?.result as string;
          const type = fileName.endsWith('.json') ? 'JSON' : 'SQL';
          setProgress(90);
          setStatusMessage('Finalizando transação...');
          await new Promise(r => setTimeout(r, 400));
          onRestore(dbName, content, type);
        }
      } catch (error: any) {
        alert("Restore error: " + error.message);
        setIsProcessing(false);
      }
    };

    if (isExcel) {
      reader.readAsArrayBuffer(selectedFile);
    } else {
      reader.readAsText(selectedFile);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-[1px]">
      <div className={`w-[700px] h-[520px] shadow-2xl border flex flex-col ssms-font transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-[#F0F0F0] border-[#999]'}`}>
        {/* Header */}
        <div className={`px-2 py-1 flex items-center justify-between border-b transition-colors ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] text-[#D4D4D4]' : 'bg-white border-[#CCC] text-[#333]'}`}>
          <div className="flex items-center text-[12px] space-x-2">
            <Database size={14} className="text-[#0078D4]" />
            <span>Restore Database - {dbName}</span>
          </div>
          <button onClick={onClose} disabled={isProcessing} className="hover:bg-red-500 hover:text-white p-1 transition-colors">
            <X size={14} />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden relative">
          {/* Sidebar */}
          <div className={`w-[180px] border-r p-4 flex flex-col space-y-1 transition-colors ${isDarkMode ? 'bg-[#252526] border-[#454545]' : 'bg-white border-[#CCC]'}`}>
            <div className={`text-[11px] font-bold mb-2 uppercase tracking-tight ${isDarkMode ? 'text-[#969696]' : 'text-[#666]'}`}>Select a page</div>
            <button 
              onClick={() => setActiveTab('General')}
              className={`text-left px-4 py-1.5 text-[12px] border transition-colors ${activeTab === 'General' ? (isDarkMode ? 'bg-[#094771] border-[#007ACC] text-white' : 'bg-[#D9EBF9] border-[#0078D4]') : (isDarkMode ? 'border-transparent hover:bg-[#3E3E42] text-[#D4D4D4]' : 'border-transparent hover:bg-[#F5F5F5] text-[#333]')}`}
            >
              General
            </button>
            <button className="text-left px-4 py-1.5 text-[12px] text-gray-400 cursor-not-allowed">Files</button>
            <button className="text-left px-4 py-1.5 text-[12px] text-gray-400 cursor-not-allowed">Options</button>
          </div>

          {/* Content Area */}
          <div className={`flex-1 p-4 overflow-y-auto space-y-6 transition-colors ${isDarkMode ? 'bg-[#1E1E1E]' : 'bg-[#F0F0F0]'}`}>
            {isProcessing && (
                <div className="absolute inset-0 z-50 bg-black/10 backdrop-blur-[2px] flex flex-col items-center justify-center p-8">
                    <div className={`w-full max-w-sm p-6 rounded-lg shadow-xl border flex flex-col transition-colors ${isDarkMode ? 'bg-[#2d2d2d] border-[#454545]' : 'bg-white border-gray-200'}`}>
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[11px] font-bold uppercase tracking-widest text-[#0078D4]">Status de Importação</span>
                            <Loader2 size={16} className="animate-spin text-[#0078D4]" />
                        </div>
                        <div className={`w-full h-3 rounded-full overflow-hidden mb-3 ${isDarkMode ? 'bg-[#1e1e1e]' : 'bg-gray-100 shadow-inner'}`}>
                            <div 
                                className="h-full bg-[#0078D4] transition-all duration-300 relative overflow-hidden"
                                style={{ width: `${progress}%` }}
                            >
                                <div className="absolute inset-0 bg-white/20 animate-[pulse_1.5s_infinite]" />
                            </div>
                        </div>
                        <div className={`text-[11px] text-center font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            {statusMessage}
                        </div>
                    </div>
                </div>
            )}

            <div className={`border p-2 flex items-start space-x-2 mb-4 transition-colors ${isDarkMode ? 'bg-[#3E3E42] border-[#454545] text-[#D4D4D4]' : 'bg-[#FFFFE1] border-[#E6DB55] text-[#333]'}`}>
               <Info size={16} className={`mt-0.5 ${isDarkMode ? 'text-[#5B9BD5]' : 'text-[#808080]'}`} />
               <div className="text-[11px]">
                  Suporta arquivos <b>.BAK</b>, <b>.SQL</b>, <b>.JSON</b> e agora todos os formatos <b>Excel (.xlsx, .xls, .csv, .ods)</b>.
               </div>
            </div>

            <section>
              <div className={`text-[12px] font-semibold border-b pb-1 mb-3 transition-colors ${isDarkMode ? 'text-[#007ACC] border-[#454545]' : 'text-[#003399] border-[#A0A0A0]'}`}>Source</div>
              <div className="space-y-3">
                <div className="flex items-center text-[12px]">
                  <span className={`w-24 ${isDarkMode ? 'text-[#D4D4D4]' : ''}`}>Device:</span>
                  <div className="flex-1 flex space-x-2">
                    <input 
                      type="text" 
                      readOnly 
                      value={selectedFile ? selectedFile.name : ''} 
                      placeholder="Selecione um banco ou planilha..."
                      className={`flex-1 border px-2 py-0.5 outline-none text-[11px] transition-colors ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] text-[#D4D4D4]' : 'bg-white border-[#CCC]'}`} 
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isProcessing}
                      className={`border px-3 py-0.5 transition-colors text-[12px] ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] hover:bg-[#454545] text-[#D4D4D4]' : 'bg-[#E1E1E1] border-[#ADADAD] hover:bg-[#D5D5D5] active:bg-[#CCC]'}`}
                    >
                      ...
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept=".bak,.sql,.json,.txt,.xlsx,.xls,.csv,.ods"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
              </div>
            </section>

            <section>
              <div className={`text-[12px] font-semibold border-b pb-1 mb-3 transition-colors ${isDarkMode ? 'text-[#007ACC] border-[#454545]' : 'text-[#003399] border-[#A0A0A0]'}`}>Destination</div>
              <div className="space-y-3">
                <div className="flex items-center text-[12px]">
                  <span className={`w-24 ${isDarkMode ? 'text-[#D4D4D4]' : ''}`}>Database:</span>
                  <input 
                    type="text" 
                    value={dbName}
                    disabled={isProcessing}
                    onChange={(e) => setDbName(e.target.value)}
                    className={`flex-1 border px-2 py-0.5 outline-none focus:border-[#0078D4] transition-colors ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] text-[#D4D4D4]' : 'bg-white border-[#CCC]'}`} 
                  />
                </div>
              </div>
            </section>

            <section className="flex-1">
                <div className={`text-[12px] font-semibold border-b pb-1 mb-3 transition-colors ${isDarkMode ? 'text-[#007ACC] border-[#454545]' : 'text-[#003399] border-[#A0A0A0]'}`}>Backup sets to restore</div>
                <div className={`border h-[100px] overflow-auto transition-colors ${isDarkMode ? 'bg-[#1E1E1E] border-[#454545]' : 'bg-white border-[#CCC]'}`}>
                    <table className="w-full text-[11px] border-collapse">
                        <thead className={`sticky top-0 border-b transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-[#F0F0F0] border-[#CCC]'}`}>
                            <tr>
                                <th className={`p-1 border-r text-left font-normal w-6 transition-colors ${isDarkMode ? 'border-[#454545]' : 'border-[#CCC]'}`}>Restore</th>
                                <th className={`p-1 border-r text-left font-normal transition-colors ${isDarkMode ? 'border-[#454545]' : 'border-[#CCC]'}`}>Name</th>
                                <th className={`p-1 border-r text-left font-normal transition-colors ${isDarkMode ? 'border-[#454545]' : 'border-[#CCC]'}`}>Component</th>
                                <th className="p-1 text-left font-normal">Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            {selectedFile ? (
                                <tr className={isDarkMode ? 'bg-[#094771] text-white' : 'bg-[#D9EBF9]'}>
                                    <td className={`p-1 border-r text-center transition-colors ${isDarkMode ? 'border-[#454545]' : 'border-[#CCC]'}`}><input type="checkbox" checked readOnly /></td>
                                    <td className={`p-1 border-r truncate transition-colors ${isDarkMode ? 'border-[#454545]' : 'border-[#CCC]'}`}>{selectedFile.name}</td>
                                    <td className={`p-1 border-r transition-colors ${isDarkMode ? 'border-[#454545]' : 'border-[#CCC]'}`}>Database</td>
                                    <td className="p-1">{selectedFile.name.split('.').pop()?.toUpperCase()}</td>
                                </tr>
                            ) : (
                                <tr>
                                    <td colSpan={4} className="p-4 text-center text-gray-400 italic">Nenhum conjunto de backup selecionado</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <div className={`border-t p-3 flex justify-end space-x-2 transition-colors ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-[#F0F0F0] border-[#CCC]'}`}>
          <button 
            disabled={!selectedFile || isProcessing}
            onClick={executeRestore}
            className={`px-6 py-1 border text-[12px] transition-colors ${selectedFile && !isProcessing ? (isDarkMode ? 'bg-[#3C3C3C] border-[#454545] hover:bg-[#454545] text-[#D4D4D4]' : 'bg-[#E1E1E1] border-[#ADADAD] hover:bg-[#D5D5D5]') : (isDarkMode ? 'bg-[#252526] border-[#333] text-gray-600 cursor-not-allowed' : 'bg-[#F5F5F5] border-[#D0D0D0] text-gray-400 cursor-not-allowed')}`}
          >
            {isProcessing ? 'Processando...' : 'OK'}
          </button>
          <button 
            onClick={onClose}
            disabled={isProcessing}
            className={`px-6 py-1 border transition-colors text-[12px] ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] hover:bg-[#454545] text-[#D4D4D4]' : 'bg-[#E1E1E1] border-[#ADADAD] hover:bg-[#D5D5D5]'}`}
          >
            Cancel
          </button>
          <button className={`px-6 py-1 border transition-colors text-[12px] ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] hover:bg-[#454545] text-[#D4D4D4]' : 'bg-[#E1E1E1] border-[#ADADAD] hover:bg-[#D5D5D5]'}`}>
            Help
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestoreModal;
