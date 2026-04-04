
import React, { useState } from 'react';
import { X, Trophy, Code, Info, Share2, AlertCircle, Database, GraduationCap, Timer } from 'lucide-react';
import { ExerciseMode } from '../types';

interface AssignmentCreatorProps {
  onClose: () => void;
  onShare: (config: any) => void;
  isDarkMode?: boolean;
}

const AssignmentCreator: React.FC<AssignmentCreatorProps> = ({ onClose, onShare, isDarkMode = false }) => {
  const [title, setTitle] = useState('Exercício de SELECT');
  const [instruction, setInstruction] = useState('Recupere todos os clientes da cidade de São Paulo.');
  const [mode, setMode] = useState<ExerciseMode>('TRAINING');
  const [initialSql, setInitialSql] = useState('-- Escreva sua query aqui\nSELECT * FROM ...');
  const [solutionSql, setSolutionSql] = useState('SELECT * FROM CLIENTES WHERE CIDADE = \'SÃO PAULO\'');
  const [maxAttempts, setMaxAttempts] = useState(3);

  const inputClasses = `w-full px-4 py-2.5 border outline-none text-[13px] transition-all focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 rounded-xl ${
    isDarkMode 
    ? 'bg-[#3C3C3C] border-[#454545] text-[#D4D4D4]' 
    : 'bg-white border-[#DDD] text-[#333]'
  }`;

  const labelClasses = "text-[10px] font-black uppercase tracking-[0.15em] opacity-50 block mb-1.5 ml-1";

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className={`w-[960px] h-[740px] shadow-2xl border flex flex-col ssms-font animate-in zoom-in duration-200 transition-all rounded-[1.5rem] overflow-hidden ${isDarkMode ? 'bg-[#2D2D2D] border-[#454545]' : 'bg-[#F6F8FA] border-[#CCC]'}`}>
        
        {/* Header Profissional */}
        <div className={`px-6 py-4 flex items-center justify-between border-b transition-colors ${isDarkMode ? 'bg-[#3C3C3C] border-[#454545] text-[#D4D4D4]' : 'bg-white border-[#EEE] text-[#333]'}`}>
          <div className="flex items-center text-[12px] space-x-3 font-bold uppercase tracking-widest">
            <div className="p-2 bg-blue-600 rounded-lg shadow-md">
              < Trophy size={16} className="text-white" />
            </div>
            <span>Assignment Designer</span>
          </div>
          <button onClick={onClose} className="hover:bg-red-500 hover:text-white p-2 rounded-lg transition-all group">
            <X size={18} className="opacity-60 group-hover:opacity-100" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Banner de Ajuda */}
          <div className={`p-5 rounded-2xl border flex items-center space-x-4 transition-all ${isDarkMode ? 'bg-blue-500/5 border-blue-500/20 text-blue-400' : 'bg-blue-50 border-blue-100 text-blue-800'}`}>
            <Info size={20} className="flex-shrink-0" />
            <p className="text-[12px] leading-relaxed">
              Defina o ambiente do exercício. O sistema comparará automaticamente a saída de dados da query do aluno com o seu <strong>Gabarito</strong>.
            </p>
          </div>

          {/* Seção 1: Configurações Básicas */}
          <div className="space-y-5">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-8">
                <label className={labelClasses}>Título do Exercício</label>
                <input 
                  type="text" value={title} onChange={e => setTitle(e.target.value)}
                  className={inputClasses}
                />
              </div>
              <div className="col-span-4">
                <label className={labelClasses}>Modo de Execução</label>
                <div className="relative">
                  <select 
                    value={mode} onChange={e => setMode(e.target.value as ExerciseMode)}
                    className={`${inputClasses} appearance-none pr-10 cursor-pointer`}
                  >
                    <option value="TRAINING">🎓 Treino Livre</option>
                    <option value="EVALUATION">⏱️ Avaliação</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-9">
                <label className={labelClasses}>Instruções para o Aluno</label>
                <input 
                  type="text" value={instruction} onChange={e => setInstruction(e.target.value)}
                  placeholder="O que deve ser feito?"
                  className={inputClasses}
                />
              </div>
              <div className="col-span-3">
                <label className={labelClasses}>Limite de Tentativas</label>
                <input 
                  type="number" 
                  min={1}
                  max={99}
                  disabled={mode === 'TRAINING'}
                  value={maxAttempts} 
                  onChange={e => setMaxAttempts(parseInt(e.target.value) || 1)}
                  className={`${inputClasses} text-center font-bold ${mode === 'TRAINING' ? 'opacity-20 cursor-not-allowed bg-gray-500/10 [appearance:none]' : ''}`}
                />
              </div>
            </div>
          </div>

          {/* Seção 2: Editores de Código */}
          <div className="grid grid-cols-2 gap-6 h-[320px]">
            <div className="flex flex-col h-full">
               <div className="flex items-center justify-between mb-2 px-1">
                  <label className={labelClasses}>Template Inicial (Aluno)</label>
                  <Code size={14} className="opacity-30" />
               </div>
               <textarea 
                value={initialSql} 
                onChange={e => setInitialSql(e.target.value)}
                spellCheck={false}
                className={`flex-1 w-full p-4 font-mono text-[12px] border resize-none outline-none focus:border-blue-500 transition-all rounded-2xl ${
                  isDarkMode ? 'bg-[#1E1E1E] border-[#454545] text-blue-400' : 'bg-slate-50 border-[#DDD] text-blue-700'
                }`}
              />
            </div>

            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between mb-2 px-1">
                  <label className={labelClasses}>Gabarito (Professor)</label>
                  <Database size={14} className="opacity-30" />
               </div>
               <textarea 
                value={solutionSql} 
                onChange={e => setSolutionSql(e.target.value)}
                spellCheck={false}
                className={`flex-1 w-full p-4 font-mono text-[12px] border resize-none outline-none focus:border-green-500 transition-all rounded-2xl ${
                  isDarkMode ? 'bg-[#1E1E1E] border-[#454545] text-green-400' : 'bg-[#F0FFF4] border-[#DDD] text-green-800'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`px-8 py-5 border-t flex items-center justify-between transition-colors ${isDarkMode ? 'bg-[#3C3C3C]/40 border-[#454545]' : 'bg-white border-[#EEE]'}`}>
          <div className="flex items-center space-x-3 text-[11px] opacity-40">
            <AlertCircle size={16} className="text-amber-500" />
            <span>O link gerado criptografa os dados da tarefa automaticamente.</span>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={onClose}
              className={`px-6 py-2 rounded-xl text-[12px] font-bold transition-all ${isDarkMode ? 'bg-[#444] text-white hover:bg-[#555]' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              Cancelar
            </button>
            <button 
              onClick={() => {
                onShare({ title, instruction, mode, initialSql, solutionSql, maxAttempts });
                onClose();
              }}
              className="flex items-center space-x-2 px-8 py-2 bg-[#0078D4] hover:bg-[#005a9e] text-white rounded-xl text-[12px] font-bold shadow-lg transition-all active:scale-95 border border-[#006cc0]"
            >
              <Share2 size={16} />
              <span>Gerar & Copiar Link</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentCreator;
