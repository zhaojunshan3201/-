
import React from 'react';
import { ZONES } from '../constants';

interface Props {
  progress: number;
  thermalDiffusivity?: number;
}

const ReservoirAnimation: React.FC<Props> = ({ progress, thermalDiffusivity = 1.0 }) => {
  const injectionX = 100;
  const productionX = 800;
  const totalWidth = productionX - injectionX;
  const combustionX = injectionX + (totalWidth * (progress / 100));

  // Dynamic Zone Width Calculations
  const burnedWidth = Math.max(0, combustionX - injectionX);
  const combustionWidth = 20;
  const crackingWidth = 40 * thermalDiffusivity;
  const steamWidth = 80 * thermalDiffusivity;
  const oilBankWidth = 120;

  const crackingX = combustionX + combustionWidth / 2;
  const steamX = crackingX + crackingWidth;
  const oilBankStartX = steamX + steamWidth;
  
  const currentCrackingWidth = Math.max(0, Math.min(crackingWidth, productionX - crackingX));
  const currentSteamWidth = Math.max(0, Math.min(steamWidth, productionX - steamX));
  const currentOilBankWidth = Math.max(0, Math.min(oilBankWidth, productionX - oilBankStartX));

  // Determine core intensity based on progress and diffusivity
  const heatIntensity = Math.min(1.2, (400 + progress * 3) / 700);

  // --- 注入井优化粒子渲染 ---
  const renderInjectionParticles = () => {
    if (progress <= 0) return null;
    return Array.from({ length: 15 }).map((_, i) => (
      <g key={`inj-${i}`}>
        {/* 垂直下降的主气流 */}
        <circle r="1.5" fill="#f0f9ff">
          <animate attributeName="cy" from="20" to="360" dur={`${0.4 + Math.random() * 0.3}s`} begin={`${i * 0.1}s`} repeatCount="indefinite" />
          <animate attributeName="cx" values={`${injectionX - 1};${injectionX + 1};${injectionX - 1}`} dur="0.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;0.5;0" dur="0.6s" repeatCount="indefinite" />
        </circle>
        {/* 射孔处向地层溢出的空气微粒 */}
        <circle r="1" fill="#fff">
          <animate attributeName="cx" from={injectionX} to={injectionX + 15} dur="0.8s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
          <animate attributeName="cy" from={`${80 + Math.random() * 240}`} to={`${80 + Math.random() * 240}`} dur="0.8s" begin={`${i * 0.2}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0" dur="0.8s" repeatCount="indefinite" />
        </circle>
      </g>
    ));
  };

  // --- 生产井优化粒子渲染 (气液混合流/泡沫油) ---
  const renderProductionFlow = () => {
    // 只有当受热前缘推动油墙到达或接近生产井时，产量才会显著增加
    const productionStarted = progress > 15;
    if (!productionStarted) return null;

    const intensity = Math.min(1, (progress - 15) / 30); // 生产强度随进度增加
    const particleCount = Math.floor(12 * intensity);

    return Array.from({ length: particleCount }).map((_, i) => {
      const isGas = Math.random() > 0.7; // 30% 是燃烧产生的废气泡
      return (
        <g key={`prod-${i}`}>
          <circle 
            r={isGas ? 1.5 : 2.5} 
            fill={isGas ? "#fff" : "#1e1b4b"} 
            stroke={isGas ? "none" : "#f59e0b"} 
            strokeWidth="0.5"
          >
            <animate 
              attributeName="cy" 
              from="320" 
              to="40" 
              dur={`${0.5 + Math.random() * 0.4}s`} 
              begin={`${i * 0.12}s`} 
              repeatCount="indefinite" 
            />
            <animate 
              attributeName="cx" 
              values={`${productionX - 2};${productionX + 2};${productionX - 1}`} 
              dur="0.3s" 
              repeatCount="indefinite" 
            />
            <animate attributeName="opacity" values="0;1;1;0" dur="0.8s" repeatCount="indefinite" />
            <animate attributeName="r" values={isGas ? "1;2;1.5" : "2.5;2.5"} dur="0.5s" repeatCount="indefinite" />
          </circle>
        </g>
      );
    });
  };

  const renderFlameParticles = () => {
    if (progress <= 0 || progress >= 100) return null;
    const baseIntensity = Math.min(1, progress / 10);
    const fluctuation = 0.85 + Math.sin(progress * 0.15) * 0.15;
    const intensity = baseIntensity * fluctuation;
    const particleCount = Math.floor(intensity * 130);

    return Array.from({ length: particleCount }).map((_, i) => {
      const yBase = 80 + Math.random() * 240;
      const delay = Math.random() * 3;
      const type = Math.random();
      
      let size: number, duration: number, color: string, xPath: string, yTravel: number, opacityValues: string, blur: string;

      if (type > 0.85) { 
        size = (0.3 + Math.random() * 0.8) * (0.8 + intensity * 0.2);
        duration = (0.4 + Math.random() * 0.5) / (0.9 + intensity * 0.1);
        color = '#ffcc33'; 
        const sway = (Math.random() - 0.5) * 30 * intensity;
        xPath = `0; ${sway}; ${sway * 1.2}`;
        yTravel = (-50 - Math.random() * 40) * intensity;
        opacityValues = "0;1;1;0";
        blur = "0px";
      } else if (type > 0.4) { 
        size = (1.0 + Math.random() * 2.2) * (0.9 + intensity * 0.1);
        duration = 0.6 + Math.random() * 0.8;
        color = Math.random() > 0.6 ? '#f97316' : '#ef4444';
        const sway = (Math.random() - 0.5) * 12 * intensity;
        xPath = `0; ${sway}; ${-sway * 0.5}; 0`;
        yTravel = (-30 - Math.random() * 25) * intensity;
        opacityValues = "0;0.9;0.4;0";
        blur = "0.5px";
      } else if (type > 0.1) {
        size = (3.0 + Math.random() * 5.0) * intensity;
        duration = 1.2 + Math.random() * 1.5;
        color = '#ffffff';
        xPath = `0; ${(Math.random() - 0.5) * 6}`;
        yTravel = (-20 - Math.random() * 15) * intensity;
        opacityValues = "0;0.3;0.1;0";
        blur = "2px";
      } else {
        size = (0.8 + Math.random() * 1.2) * intensity;
        duration = 0.2 + Math.random() * 0.3;
        color = '#ffffff';
        xPath = "0;0";
        yTravel = -10;
        opacityValues = "0;1;0";
        blur = "0px";
      }

      return (
        <g key={`fine-particle-${i}`} transform={`translate(${combustionX}, ${yBase})`}>
          <circle r={size} fill={color} style={{ filter: `blur(${blur})`, mixBlendMode: 'screen' }}>
            <animate attributeName="cx" values={xPath} dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
            <animate attributeName="cy" values={`0; ${yTravel}`} dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values={opacityValues} dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
            <animate attributeName="r" values={`${size}; ${size * 1.1}; 0`} dur={`${duration}s`} begin={`${delay}s`} repeatCount="indefinite" />
          </circle>
        </g>
      );
    });
  };

  return (
    <div className="relative w-full h-[450px] bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-2xl">
      <svg viewBox="0 0 900 450" className="w-full h-full">
        <defs>
          <linearGradient id="fireGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="40%" stopColor="#f97316" />
            <stop offset="80%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>

          <linearGradient id="burnedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#334155" /> 
            <stop offset="80%" stopColor="#64748b" /> 
            <stop offset="100%" stopColor="#991b1b" stopOpacity="0.5" /> 
          </linearGradient>

          <linearGradient id="crackingGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="40%" stopColor="#451a03" /> 
            <stop offset="100%" stopColor="#7c2d12" />
          </linearGradient>

          <linearGradient id="steamGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.7 * heatIntensity} />
            <stop offset="60%" stopColor="#38bdf8" stopOpacity={0.4 * heatIntensity} />
            <stop offset="100%" stopColor="#7dd3fc" stopOpacity={0.1 * heatIntensity} />
          </linearGradient>

          <linearGradient id="viscosityGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fbbf24" /> 
            <stop offset="30%" stopColor="#d97706" /> 
            <stop offset="100%" stopColor="#1e1b4b" /> 
          </linearGradient>
          
          <filter id="heatGlow">
            <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
            <feComposite in2="SourceAlpha" operator="out" />
            <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.4  0 0 0 0 0  0 0 0 1 0" />
            <feBlend in="SourceGraphic" mode="screen" />
          </filter>

          {/* 注入压力光晕滤镜 */}
          <filter id="wellGlow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Reservoir Strata */}
        <rect x="0" y="50" width="900" height="300" fill="#1e293b" />
        <path d="M0 50 Q 225 40 450 50 T 900 50" fill="none" stroke="#334155" strokeWidth="1" />
        <path d="M0 350 Q 225 360 450 350 T 900 350" fill="none" stroke="#334155" strokeWidth="1" />

        {/* --- 注入井结构 --- */}
        <rect x={injectionX - 6} y="20" width="12" height="360" fill="#334155" fillOpacity="0.3" filter="url(#wellGlow)">
          <animate attributeName="fillOpacity" values="0.2;0.5;0.2" dur="2s" repeatCount="indefinite" />
        </rect>
        <line x1={injectionX} y1="20" x2={injectionX} y2="380" stroke="#94a3b8" strokeWidth="8" strokeLinecap="round" />
        <line x1={injectionX} y1="20" x2={injectionX} y2="380" stroke="#0f172a" strokeWidth="4" />
        {renderInjectionParticles()}
        <text x={injectionX - 45} y="25" fill="#94a3b8" fontSize="10" fontWeight="bold">注入井 (Air Injection)</text>
        
        {/* Cold Oil Base Layer */}
        <rect x={injectionX} y="80" width={totalWidth} height="240" fill="#020617" />

        {/* Compressed Oil Bank */}
        <rect x={oilBankStartX} y="80" width={currentOilBankWidth} height="240" fill="url(#viscosityGradient)" className="zone-gradient" />

        {/* Steam and Hot Water Zone */}
        <rect 
          x={steamX} 
          y="80" 
          width={currentSteamWidth} 
          height="240" 
          fill="url(#steamGradient)"
          className="zone-gradient"
        />

        {/* Cracking and Coking Zone */}
        <rect 
          x={crackingX} 
          y="80" 
          width={currentCrackingWidth} 
          height="240" 
          fill="url(#crackingGradient)"
          className="zone-gradient"
        />

        {/* Fire Front Heat Glow */}
        <rect x={combustionX - 10} y="80" width="30" height="240" fill="#f97316" fillOpacity="0.2" filter="url(#heatGlow)" />

        {/* Combustion Zone (Fire Front) */}
        <rect x={Math.min(combustionX - 5, productionX)} y="80" width={Math.min(combustionWidth, productionX - combustionX + 5)} height="240" fill="url(#fireGradient)" />
        {renderFlameParticles()}

        {/* Burned Zone */}
        <rect x={injectionX} y="80" width={burnedWidth} height="240" fill="url(#burnedGradient)" />

        {/* --- 生产井结构 --- */}
        <rect x={productionX - 6} y="20" width="12" height="360" fill="#f59e0b" fillOpacity="0.1">
          <animate attributeName="fillOpacity" values="0.1;0.2;0.1" dur="1.5s" repeatCount="indefinite" />
        </rect>
        <line x1={productionX} y1="20" x2={productionX} y2="380" stroke="#f59e0b" strokeWidth="6" />
        {renderProductionFlow()}
        <text x={productionX - 40} y="25" fill="#f59e0b" fontSize="10" fontWeight="bold">生产井 (Production)</text>

        {/* 动态分区标注系统 */}
        <g className="annotations pointer-events-none transition-all duration-500">
          {burnedWidth > 50 && (
            <g transform={`translate(${injectionX + burnedWidth / 2}, 380)`}>
              <text textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="bold">已燃区 (Burned)</text>
              <line y1="-5" y2="-60" stroke="#94a3b8" strokeWidth="1" strokeDasharray="2,2" />
            </g>
          )}

          <g transform={`translate(${combustionX}, 420)`}>
            <line y1="-70" y2="-10" stroke="#ef4444" strokeWidth="1.5" />
            <circle r="3" fill="#ef4444" />
            <text textAnchor="middle" y="15" fill="#ef4444" fontSize="11" fontWeight="bold">核心燃烧带 (Combustion)</text>
          </g>

          {currentCrackingWidth > 20 && (
            <g transform={`translate(${crackingX + currentCrackingWidth / 2}, 65)`}>
              <line y1="5" y2="15" stroke="#7c2d12" strokeWidth="1" />
              <text textAnchor="middle" y="-2" fill="#7c2d12" fontSize="9" fontWeight="bold">裂解结焦 (Cracking)</text>
            </g>
          )}

          {currentSteamWidth > 30 && (
            <g transform={`translate(${steamX + currentSteamWidth / 2}, 45)`}>
              <line y1="5" y2="35" stroke="#38bdf8" strokeWidth="1" strokeDasharray="4,2" />
              <text textAnchor="middle" y="-2" fill="#38bdf8" fontSize="10" fontWeight="bold">蒸汽/热水带 (Steam Zone)</text>
            </g>
          )}

          {currentOilBankWidth > 40 && (
            <g transform={`translate(${oilBankStartX + currentOilBankWidth / 2}, 395)`}>
              <line y1="-45" y2="-15" stroke="#b45309" strokeWidth="1" />
              <text textAnchor="middle" y="12" fill="#b45309" fontSize="10" fontWeight="bold">富集油墙 (Oil Bank)</text>
            </g>
          )}

          {productionX - (oilBankStartX + currentOilBankWidth) > 60 && (
            <g transform={`translate(${(productionX + (oilBankStartX + currentOilBankWidth)) / 2}, 415)`}>
              <line y1="-65" y2="-15" stroke="#475569" strokeWidth="1" strokeDasharray="2,2" />
              <text textAnchor="middle" y="12" fill="#475569" fontSize="10" fontWeight="bold">冷原油区 (Cold Oil)</text>
            </g>
          )}
        </g>
      </svg>

      {/* Floating Status UI */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <div className="bg-slate-900/90 border border-slate-700 p-2 rounded-lg backdrop-blur-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] text-slate-500 uppercase font-bold">前缘峰值温度</span>
            <span className="text-xs font-mono text-red-400">{Math.round(400 + progress * 3)}°C</span>
          </div>
          <div className="flex items-center justify-between gap-4 mt-1">
            <span className="text-[10px] text-slate-500 uppercase font-bold">原油粘度降幅</span>
            <span className="text-xs font-mono text-blue-400">-{Math.round(progress * 0.9)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservoirAnimation;
