
import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import OfficialLogo from './OfficialLogo';

interface SplashScreenProps {
  onFinish: () => void;
  isDarkMode?: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish, isDarkMode = false }) => {
  const [status, setStatus] = useState('Iniciando Query Dock...');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const steps = [
      { p: 15, m: 'Carregando componentes do sistema...' },
      { p: 45, m: 'Sincronizando Engine SQL...' },
      { p: 80, m: 'Restaurando última sessão...' },
      { p: 100, m: 'Pronto' }
    ];

    let current = 0;
    const interval = setInterval(() => {
      if (current < steps.length) {
        setStatus(steps[current].m);
        setProgress(steps[current].p);
        current++;
      } else {
        clearInterval(interval);
        setTimeout(onFinish, 1200);
      }
    }, 600);
    return () => clearInterval(interval);
  }, [onFinish]);

  return (
    <div className={`fixed inset-0 z-[3000] flex flex-col items-center justify-center ssms-font overflow-hidden transition-colors duration-700 ${isDarkMode ? 'bg-[#0f172a] text-[#f8fafc]' : 'bg-white text-[#1A1A1A]'}`}>
      <div className="flex flex-col items-center w-full max-w-4xl px-10">
        
        <div className="mb-4">
          <OfficialLogo width={620} isDarkMode={isDarkMode} />
        </div>

        <div className="text-center mb-10">
          <div className="flex items-center justify-center text-[62px] md:text-[82px] leading-none tracking-tighter">
            <span className={`font-normal ${isDarkMode ? 'text-slate-300' : 'text-[#3a3a3a]'}`}>QUERY</span>
            <span className="font-bold text-[#5B9BD5]">DOCK</span>
          </div>
          <p className={`text-[13px] uppercase tracking-[0.6em] font-bold mt-8 ${isDarkMode ? 'text-slate-500' : 'text-[#8e8e8e]'}`}>
            ENTERPRISE MANAGEMENT STUDIO
          </p>
        </div>

        <div className={`w-[450px] h-[2px] relative mb-12 rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-[#f0f2f5]'}`}>
          <div 
            className="absolute left-0 top-0 h-full bg-[#5B9BD5] transition-all duration-700 ease-out shadow-[0_0_15px_rgba(91,155,213,0.3)]"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className={`flex items-center space-x-3 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
           <Loader2 size={16} className="animate-spin text-[#5B9BD5]" />
           <span className="text-[14px] font-medium tracking-wide">
            {status}
           </span>
        </div>
      </div>

      <div className={`absolute bottom-12 text-[10px] uppercase tracking-[0.4em] font-semibold opacity-60 ${isDarkMode ? 'text-slate-600' : 'text-slate-300'}`}>
        Powered by Enterprise Database Engine
      </div>
    </div>
  );
};

export default SplashScreen;
