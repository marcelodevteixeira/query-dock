
import React, { useState, useRef, useEffect } from 'react';
import { Play, Coffee, Copy, CheckCircle2, Database, Zap, FileSpreadsheet, User, Info, ExternalLink, ShieldCheck, Moon, Sun, Heart, ArrowDownCircle, Globe, Code2, Users2, Trophy, Star } from 'lucide-react';
import OfficialLogo from './OfficialLogo';
import { supporters } from '../data/supporters';

interface LandingPageProps {
  onStart: (name: string) => void;
  isDarkMode?: boolean;
  toggleTheme?: () => void;
  globalSessions?: number;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart, isDarkMode = false, toggleTheme, globalSessions = 0 }) => {
  const [copiedKey, setCopiedKey] = useState(false);
  const [name, setName] = useState('');
  const [showCarousel, setShowCarousel] = useState(false);
  const donationRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  
  const pixKey = "03491864-89f5-422f-82f4-d8a541e4b1e6";

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowCarousel(true);
        }
      },
      { threshold: 0.1 }
    );

    if (carouselRef.current) {
      observer.observe(carouselRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const copyToClipboard = (text: string, setter: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  const scrollToDonation = () => {
    donationRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  interface FeatureCardProps {
    icon: any;
    title: string;
    description: string;
    key?: React.Key;
  }

  const FeatureCard = ({ icon: Icon, title, description }: FeatureCardProps) => (
    <div className={`flex-shrink-0 w-[280px] md:w-[320px] p-8 rounded-3xl shadow-lg border flex flex-col items-center text-center transition-all hover:scale-105 active:scale-95 whitespace-normal ${isDarkMode ? 'bg-slate-800/60 border-slate-700' : 'bg-white border-slate-100'}`}>
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-inner ${isDarkMode ? 'bg-slate-700 text-[#5B9BD5]' : 'bg-blue-50 text-[#5B9BD5]'}`}>
        <Icon size={28} />
      </div>
      <h3 className={`font-bold text-lg mb-3 break-words w-full ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>{title}</h3>
      <p className="text-slate-500 text-sm leading-relaxed break-words w-full">{description}</p>
    </div>
  );

  const features = [
    { icon: Zap, title: "Prática Imediata", description: "Execute queries, tabelas e transações complexas. Ideal para exercícios de laboratório e provas práticas." },
    { icon: Database, title: "Ambiente Isolado", description: "Não requer instalação de servidores. Treine sem medo de apagar bancos reais; tudo roda no seu browser." },
    { icon: User, title: "Foco em Ensino", description: "Projetado para facilitar o dia a dia de professores que buscam uma ferramenta leve para demonstrações em aula." }
  ];

  return (
    <div className={`fixed inset-0 z-[1500] overflow-y-auto ssms-font transition-colors duration-500 ${isDarkMode ? 'bg-[#0f172a] text-[#f8fafc]' : 'bg-white text-[#003366]'}`}>
      
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center pointer-events-none z-10">
        <div className="flex items-center space-x-2 pointer-events-auto opacity-60 hover:opacity-100 transition-opacity">
          <ShieldCheck size={16} className="text-[#5B9BD5]" />
          <span className="text-[9px] font-bold uppercase tracking-[0.2em]">v3.2 Academic</span>
        </div>
        
        <div className="flex items-center space-x-4 pointer-events-auto">
          <button 
            onClick={scrollToDonation}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border ${isDarkMode ? 'border-slate-700/50 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-50 text-slate-500'}`}
          >
            <Heart size={12} className="text-[#5B9BD5]" />
            <span>Apoiar Projeto</span>
          </button>

          <button 
            onClick={toggleTheme}
            className={`p-2 rounded-full transition-all hover:scale-110 active:scale-90 backdrop-blur-md shadow-sm border ${isDarkMode ? 'bg-slate-800/40 text-yellow-400 border-slate-700/50 hover:bg-slate-800' : 'bg-slate-100/80 text-slate-500 border-slate-200 hover:bg-slate-100'}`}
            title={isDarkMode ? "Modo Claro" : "Modo Escuro"}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>

      <div className="min-h-[92vh] max-w-6xl mx-auto px-6 pt-12 md:pt-16 flex flex-col items-center justify-center">
        
        <div className="mb-[-20px]">
          <OfficialLogo width={400} isDarkMode={isDarkMode} />
        </div>

        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-1">
            <span className={`text-5xl md:text-7xl font-light ${isDarkMode ? 'text-slate-300' : 'text-[#3a3a3a]'}`}>QUERY</span>
            <span className="text-[#5B9BD5] text-5xl md:text-7xl font-bold tracking-tight">DOCK</span>
          </div>
          <div className={`text-xl md:text-2xl font-light max-w-2xl mx-auto leading-tight space-y-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            <p>O simulador de SQL projetado para <span className={`font-semibold ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>estudantes e professores</span>.</p>
            <p className="text-sm md:text-lg opacity-80 italic">Pratique sem servidores. Tudo no seu navegador.</p>
          </div>
        </div>

        <div className="w-full max-w-sm mb-8 animate-standard">
           <div className="relative group">
              <div className={`absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors ${isDarkMode ? 'text-slate-500 group-focus-within:text-white' : 'text-slate-400 group-focus-within:text-[#003366]'}`}>
                <User size={18} />
              </div>
              <input 
                type="text" 
                placeholder="Seu nome (para histórico local)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full border rounded-2xl py-4 pl-12 pr-4 text-base outline-none transition-all shadow-sm ${isDarkMode ? 'bg-slate-800/50 border-slate-700 text-white focus:ring-2 focus:ring-[#5B9BD5]/30 focus:border-[#5B9BD5]' : 'bg-slate-50 border-slate-200 text-slate-700 focus:ring-2 focus:ring-[#5B9BD5]/20 focus:border-[#5B9BD5]'}`}
              />
           </div>
        </div>

        <div className="flex flex-col items-center animate-standard" style={{ animationDelay: '0.2s' }}>
          <button 
            onClick={() => onStart(name)}
            className={`group relative flex items-center space-x-3 text-white px-14 py-5 rounded-3xl font-bold text-xl shadow-2xl transition-all hover:scale-[1.03] active:scale-[0.97] ${isDarkMode ? 'bg-[#5B9BD5] hover:bg-[#4a89c4]' : 'bg-[#003366] hover:bg-[#004080]'}`}
          >
            <div className="bg-white/10 p-2 rounded-xl group-hover:bg-white/20 transition-colors">
              <Play size={20} fill="white" className="group-hover:translate-x-0.5 transition-transform" />
            </div>
            <span className="tracking-tight uppercase">Iniciar Console de Treino</span>
          </button>
          
          <button 
            onClick={() => carouselRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className={`mt-10 flex flex-col items-center space-y-2 opacity-50 hover:opacity-100 transition-all group text-[#5B9BD5]`}
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.4em]">Conheça o Projeto</span>
            <ArrowDownCircle size={20} className="animate-bounce" />
          </button>
        </div>
      </div>

      <div 
        ref={carouselRef}
        className={`py-20 overflow-hidden border-y transition-all duration-1000 transform ${showCarousel ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'} ${isDarkMode ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-50/50 border-slate-100'}`}
      >
        <div className="mask-fade-edges py-4">
          <div className="flex space-x-16 animate-scroll whitespace-nowrap">
            {features.concat(features, features).map((f, i) => (
              <FeatureCard 
                key={i} 
                icon={f.icon} 
                title={f.title} 
                description={f.description} 
              />
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#5B9BD5]/10 text-[#5B9BD5] text-[10px] font-bold uppercase tracking-widest">
                <Code2 size={12} />
                <span>Open Source & Comunitário</span>
              </div>
              <h2 className={`text-4xl font-bold leading-tight ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>
                Transformando o Ensino de <span className="text-[#5B9BD5]">Dados</span> no Brasil.
              </h2>
              <div className={`space-y-4 text-base leading-relaxed ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                <p>
                  O <strong>Query Dock</strong> nasceu de uma convicção simples: aprender SQL não deve exigir instalações complexas, servidores pesados ou hardware de última geração. 
                  Desenvolvemos uma ferramenta de <strong>código aberto</strong>, focada na funcionalidade e na experiência do aluno.
                </p>
                <p>
                  Acreditamos no poder do <strong>conhecimento colaborativo</strong>. Este projeto é mantido pela paixão de desenvolvedores que acreditam na educação 
                  como o principal motor de transformação tecnológica.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
                <Users2 size={24} className="text-[#5B9BD5] mb-3" />
                <h4 className={`text-sm font-bold uppercase mb-1 ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>Colaborativo</h4>
                <p className="text-xs text-slate-500">Desenvolvido por e para a comunidade de dados.</p>
              </div>
              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-slate-800/40 border-slate-700' : 'bg-white border-slate-100 shadow-sm'}`}>
                <ShieldCheck size={24} className="text-[#5B9BD5] mb-3" />
                <h4 className={`text-sm font-bold uppercase mb-1 ${isDarkMode ? 'text-white' : 'text-[#003366]'}`}>Mural de Honra</h4>
                <p className="text-xs text-slate-500">Seu apoio eternizado em nosso Hall of Fame.</p>
              </div>
            </div>
          </div>

          <div ref={donationRef} className={`rounded-[2.5rem] border shadow-2xl overflow-hidden flex flex-col transition-all ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
            <div className={`p-10 text-white flex flex-col justify-center ${isDarkMode ? 'bg-slate-900' : 'bg-[#003366]'}`}>
              <div className="flex items-center space-x-2 mb-4">
                <Coffee size={24} className="text-[#5B9BD5]" />
                <span className="font-bold tracking-widest uppercase text-xs text-slate-300">Sustentabilidade</span>
              </div>
              <h3 className="text-3xl font-bold mb-6">Entre para o Hall of Fame</h3>
              <p className="text-slate-300 text-sm leading-relaxed mb-8">
                Manter o Query Dock online e gratuito exige recursos. Sua contribuição via Pix ajuda na manutenção do projeto e garante seu nome em nosso <strong>Mural de Apoiadores</strong>.
              </p>
              
              <div className="flex flex-col md:flex-row gap-10 items-center justify-center pt-8 border-t border-white/10">
                <div className="flex flex-col items-center">
                  <div className={`p-3 rounded-2xl bg-white shadow-xl mb-3`}>
                    <img 
                      src="https://raw.githubusercontent.com/marcelodevteixeira/imagenswhale/refs/heads/main/imagens/qrcode_pix.png" 
                      alt="Pix QR Code" 
                      className="w-32 h-32 object-contain"
                      onError={(e) => { e.currentTarget.src = "https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=03491864-89f5-422f-82f4-d8a541e4b1e6"; }}
                    />
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">Escaneie o QR Code</span>
                </div>

                <div className="flex-1 w-full space-y-6">
                  <div>
                    <label className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2 block">Chave Pix</label>
                    <div className="flex items-center space-x-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={pixKey} 
                        className={`flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-mono outline-none truncate text-slate-300`}
                      />
                      <button 
                        onClick={() => copyToClipboard(pixKey, setCopiedKey)}
                        className={`p-3 rounded-xl transition-all shadow-lg ${copiedKey ? 'bg-green-500' : 'bg-[#5B9BD5] hover:bg-[#4a89c4]'}`}
                      >
                        {copiedKey ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                      </button>
                    </div>
                  </div>
                  <div className={`p-4 rounded-xl text-[11px] leading-relaxed border ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-white/5 border-white/10'} text-slate-400 shadow-inner`}>
                    <p>⚠️ Importante: Mencione <span className="text-white font-bold">QUERYDOCK</span> na mensagem da transação para que possamos adicioná-lo ao mural de apoiadores.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-4">
        <div className="flex flex-col items-center space-y-6">
          <div className="w-full flex flex-col items-center opacity-40 hover:opacity-100 transition-all duration-500">
             <div className={`flex items-center space-x-2 text-[8px] font-bold uppercase tracking-[0.3em] mb-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
               <Star size={10} className="text-amber-500" fill="currentColor" />
               <span>Mural de Apoiadores</span>
               <Star size={10} className="text-amber-500" fill="currentColor" />
             </div>
             <div className="flex flex-wrap justify-center gap-2">
               {supporters.map((s, idx) => (
                 <span key={idx} className={`px-4 py-1.5 rounded-full border text-[9px] font-medium transition-colors shadow-sm ${isDarkMode ? 'bg-slate-800/40 border-slate-700 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-500'}`}>
                   {s}
                 </span>
               ))}
             </div>
          </div>

          <div className="flex justify-center pb-8 opacity-30 hover:opacity-100 transition-opacity">
             <div className={`flex items-center space-x-3 text-[10px] font-bold uppercase tracking-[0.4em] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                <Globe size={14} className="text-[#5B9BD5]" />
                <span>{globalSessions.toLocaleString()} Estudantes já visitaram nosso projeto</span>
             </div>
          </div>
        </div>
      </div>

      <div className={`pb-12 text-center text-[10px] uppercase tracking-[0.5em] font-medium ${isDarkMode ? 'text-slate-600' : 'text-slate-400'}`}>
        Projeto Educacional por Marcelo Teixeira & Comunidade • © 2025
      </div>
    </div>
  );
};

export default LandingPage;
