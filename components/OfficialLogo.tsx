
import React, { useState } from 'react';

/**
 * CONFIGURAÇÃO DO LOGO OFICIAL
 */
const EXTERNAL_LOGO_URL = "https://raw.githubusercontent.com/marcelodevteixeira/imagenswhale/refs/heads/main/imagens/logotransp.png";
// Placeholder para quando você enviar o link da logo para o modo escuro
const EXTERNAL_LOGO_DARK_URL = ""; 

interface OfficialLogoProps {
  width?: number | string;
  className?: string;
  imageUrl?: string;
  animated?: boolean;
  isDarkMode?: boolean;
}

const OfficialLogo: React.FC<OfficialLogoProps> = ({ width = 420, className = "", imageUrl, animated = true, isDarkMode = false }) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Se não tiver link de modo escuro, usa o normal com um filtro de brilho
  const finalUrl = imageUrl || (isDarkMode && EXTERNAL_LOGO_DARK_URL ? EXTERNAL_LOGO_DARK_URL : EXTERNAL_LOGO_URL);

  if (finalUrl && !hasError) {
    return (
      <div 
        className={`${className} flex items-center justify-center transition-all duration-[2000ms] ease-out ${isLoaded ? 'opacity-100' : 'opacity-0'} ${animated ? 'animate-logo-wave' : ''}`}
        style={{ 
          width: typeof width === 'number' ? `${width}px` : width,
          background: 'transparent'
        }}
      >
        <img 
          src={finalUrl} 
          alt="SQL Container Logo" 
          className={`w-full h-auto object-contain pointer-events-none drop-shadow-lg transition-all duration-500 ${isDarkMode && !EXTERNAL_LOGO_DARK_URL ? 'brightness-125 contrast-110' : ''}`}
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            console.warn("Falha ao carregar logo externo transparente.");
            setHasError(true);
          }}
        />
      </div>
    );
  }

  // Fallback para o SVG
  return (
    <div className={animated ? 'animate-logo-wave' : ''}>
      <svg 
        viewBox="0 0 500 350" 
        width={width}
        className={`${className} h-auto select-none transition-opacity duration-500`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="whaleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={isDarkMode ? "#5B9BD5" : "#4A7AB5"} />
            <stop offset="100%" stopColor={isDarkMode ? "#2E4D7A" : "#2E4D7A"} />
          </linearGradient>
        </defs>
        <g fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} transform="translate(255, 60)">
          <path d="M0,0 C-10,-20 0,-35 5,-35 C10,-35 20,-20 10,0 Z" transform="rotate(-20)" />
          <path d="M15,-10 C15,-30 25,-45 30,-45 C35,-45 45,-30 45,-10 Z" />
          <path d="M50,0 C40,-20 50,-35 55,-35 C60,-35 70,-20 60,0 Z" transform="rotate(20, 50, 0)" />
        </g>
        <g transform="translate(205, 85)">
          <rect x="62" y="0" width="55" height="28" fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} rx="2" />
          <rect x="32" y="32" width="55" height="28" fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} rx="2" />
          <rect x="92" y="32" width="55" height="28" fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} rx="2" />
          <rect x="2" y="64" width="55" height="28" fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} rx="2" />
          <rect x="62" y="64" width="55" height="28" fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} rx="2" />
          <rect x="122" y="64" width="55" height="28" fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} rx="2" />
        </g>
        <path 
          fill="url(#whaleGrad)"
          d="M130,170 C130,170 180,240 330,220 C480,200 500,320 460,350 C420,380 280,385 180,350 C130,335 80,260 60,215 L20,235 C5,250 -15,190 35,175 C70,160 110,185 130,170 Z" 
          transform="translate(0, -10)"
        />
        <circle cx="415" cy="275" r="4" fill="white" />
        <path d="M80,335 Q250,390 470,325 L470,340 Q250,405 80,350 Z" fill={isDarkMode ? "#5B9BD5" : "#4A7AB5"} />
      </svg>
    </div>
  );
};

export default OfficialLogo;
