
import React, { useMemo } from 'react';
import { WashMode } from '../types';

interface WellVisualizerProps {
  mode: WashMode;
  debrisLevel: number;
}

export const WellVisualizer: React.FC<WellVisualizerProps> = ({ mode, debrisLevel }) => {
  const width = 500;
  const height = 700;
  const casingWidth = 180;
  const tubingWidth = 50;
  const centerX = width / 2;

  // Particle animation logic
  const particles = useMemo(() => {
    return Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      delay: i * 0.3,
    }));
  }, []);

  const renderArrow = (x: number, y: number, direction: 'up' | 'down', color: string) => (
    <path 
      d={direction === 'down' ? "M -8 -8 L 0 0 L 8 -8" : "M -8 8 L 0 0 L 8 8"} 
      stroke={color} 
      strokeWidth="3" 
      fill="none" 
      strokeLinecap="round"
      transform={`translate(${x}, ${y})`}
    >
      <animateTransform 
        attributeName="transform" 
        type="translate" 
        from={`${x} ${direction === 'down' ? y - 20 : y + 20}`} 
        to={`${x} ${direction === 'down' ? y + 20 : y - 20}`} 
        dur="1.5s" 
        repeatCount="indefinite" 
      />
    </path>
  );

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-slate-900 overflow-hidden rounded-2xl border border-slate-700 shadow-2xl">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[85vh]">
        <defs>
          <linearGradient id="casingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <linearGradient id="tubingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Geological Strata */}
        <rect x="0" y="0" width={width} height={height} fill="#0f172a" />
        <path d="M 0 150 Q 125 170 250 150 T 500 150" stroke="#1e293b" fill="none" strokeWidth="4" />
        <path d="M 0 400 Q 125 420 250 400 T 500 400" stroke="#1e293b" fill="none" strokeWidth="4" />

        {/* Casing (套管) */}
        <rect 
          x={centerX - casingWidth / 2} 
          y="80" 
          width={casingWidth} 
          height={height - 160} 
          fill="url(#casingGrad)" 
          stroke="#0f172a"
          strokeWidth="6"
        />
        
        {/* Annulus Content (环空) */}
        <rect 
          x={centerX - casingWidth / 2 + 8} 
          y="88" 
          width={casingWidth - 16} 
          height={height - 176} 
          fill={mode !== WashMode.IDLE ? "#0ea5e9" : "#1e293b"} 
          fillOpacity={mode !== WashMode.IDLE ? "0.15" : "0.3"}
        />

        {/* Tubing (油管) */}
        <rect 
          x={centerX - tubingWidth / 2} 
          y="40" 
          width={tubingWidth} 
          height={height - 140} 
          fill="url(#tubingGrad)" 
          stroke="#334155"
          strokeWidth="2"
        />

        {/* Debris / Paraffin (杂质/结蜡) */}
        {debrisLevel > 0 && (
          <g opacity={debrisLevel / 100}>
            <rect 
              x={centerX - tubingWidth / 2 - 2} 
              y="300" 
              width={tubingWidth + 4} 
              height="150" 
              fill="#78350f" 
              fillOpacity="0.7"
            />
            <rect 
              x={centerX - casingWidth / 2 + 8} 
              y="500" 
              width={casingWidth - 16} 
              height="60" 
              fill="#422006" 
              fillOpacity="0.5"
            />
          </g>
        )}

        {/* Flow Animation */}
        {mode !== WashMode.IDLE && (
          <>
            {/* Positive Wash: Tubing Down, Annulus Up */}
            {mode === WashMode.POSITIVE && (
              <g>
                {/* Tubing Down Particles */}
                {particles.map(p => (
                  <circle key={`t-${p.id}`} r="3" fill="#38bdf8" filter="url(#glow)">
                    <animateMotion dur="2.5s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX} 60 L ${centerX} ${height - 130}`} />
                  </circle>
                ))}
                {/* Annulus Up Particles */}
                {particles.map(p => (
                  <circle key={`a-${p.id}`} r="2" fill="#7dd3fc" filter="url(#glow)">
                    <animateMotion dur="4s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX - casingWidth / 3} ${height - 130} L ${centerX - casingWidth / 3} 100`} />
                  </circle>
                ))}
                {/* Directional Arrows */}
                {renderArrow(centerX, 150, 'down', '#38bdf8')}
                {renderArrow(centerX, 350, 'down', '#38bdf8')}
                {renderArrow(centerX - casingWidth/2 + 30, 200, 'up', '#7dd3fc')}
                {renderArrow(centerX + casingWidth/2 - 30, 200, 'up', '#7dd3fc')}
              </g>
            )}

            {/* Reverse Wash: Annulus Down, Tubing Up */}
            {mode === WashMode.REVERSE && (
              <g>
                {/* Annulus Down Particles */}
                {particles.map(p => (
                  <circle key={`a-${p.id}`} r="3" fill="#38bdf8" filter="url(#glow)">
                    <animateMotion dur="3s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX - casingWidth / 3} 100 L ${centerX - casingWidth / 3} ${height - 130}`} />
                  </circle>
                ))}
                {/* Tubing Up Particles */}
                {particles.map(p => (
                  <circle key={`t-${p.id}`} r="3" fill="#0284c7" filter="url(#glow)">
                    <animateMotion dur="2s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX} ${height - 130} L ${centerX} 60`} />
                  </circle>
                ))}
                {/* Directional Arrows */}
                {renderArrow(centerX - casingWidth/2 + 30, 150, 'down', '#38bdf8')}
                {renderArrow(centerX + casingWidth/2 - 30, 150, 'down', '#38bdf8')}
                {renderArrow(centerX, 250, 'up', '#0284c7')}
                {renderArrow(centerX, 450, 'up', '#0284c7')}
              </g>
            )}

            {/* Production: Reservoir Up Tubing */}
            {mode === WashMode.PRODUCTION && (
              <g>
                {particles.slice(0, 15).map(p => (
                  <circle key={`p-${p.id}`} r="4" fill="#fbbf24" filter="url(#glow)">
                    <animateMotion dur="3s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX} ${height - 80} L ${centerX} 50`} />
                  </circle>
                ))}
                {renderArrow(centerX, 200, 'up', '#fbbf24')}
                {renderArrow(centerX, 400, 'up', '#fbbf24')}
              </g>
            )}
          </>
        )}

        {/* Labels & Structural Parts */}
        <text x={centerX} y="30" textAnchor="middle" fill="#94a3b8" fontSize="14" fontWeight="bold">井口 (Wellhead)</text>
        <path d={`M ${centerX - 100} 80 L ${centerX + 100} 80`} stroke="#475569" strokeWidth="4" />
        
        {/* Connection Points */}
        <circle cx={centerX} cy="80" r="6" fill="#64748b" />
        <rect x={centerX - casingWidth/2 - 10} y="100" width="20" height="10" fill="#334155" />
        <rect x={centerX + casingWidth/2 - 10} y="100" width="20" height="10" fill="#334155" />
      </svg>

      {/* Mode Overlay Legend */}
      <div className="absolute top-6 left-6 flex flex-col gap-3">
        <div className="bg-slate-900/90 backdrop-blur border border-slate-700 p-4 rounded-xl shadow-xl min-w-[200px]">
           <div className="text-xs uppercase tracking-[0.2em] text-slate-500 font-bold mb-2">当前模式</div>
           <div className={`text-xl font-bold flex items-center gap-2 ${
             mode === WashMode.POSITIVE ? 'text-sky-400' : 
             mode === WashMode.REVERSE ? 'text-indigo-400' : 
             mode === WashMode.PRODUCTION ? 'text-amber-400' : 'text-slate-400'
           }`}>
             <div className={`w-3 h-3 rounded-full animate-pulse ${
               mode === WashMode.POSITIVE ? 'bg-sky-400' : 
               mode === WashMode.REVERSE ? 'bg-indigo-400' : 
               mode === WashMode.PRODUCTION ? 'bg-amber-400' : 'bg-slate-400'
             }`} />
             {mode === WashMode.IDLE && "静止待命"}
             {mode === WashMode.POSITIVE && "正洗模式"}
             {mode === WashMode.REVERSE && "反洗模式"}
             {mode === WashMode.PRODUCTION && "正常采油"}
           </div>
        </div>
        
        {mode !== WashMode.IDLE && (
          <div className="bg-slate-900/90 backdrop-blur border border-slate-700 p-3 rounded-xl shadow-xl">
             <div className="text-[10px] uppercase text-slate-500 font-bold mb-2">流向说明</div>
             <div className="space-y-2">
               {mode === WashMode.POSITIVE && (
                 <>
                   <div className="flex items-center gap-2 text-xs">
                     <span className="w-2 h-2 rounded-full bg-sky-400" />
                     <span>注入：油管 (向下)</span>
                   </div>
                   <div className="flex items-center gap-2 text-xs">
                     <span className="w-2 h-2 rounded-full bg-sky-200" />
                     <span>返出：套管环空 (向上)</span>
                   </div>
                 </>
               )}
               {mode === WashMode.REVERSE && (
                 <>
                   <div className="flex items-center gap-2 text-xs">
                     <span className="w-2 h-2 rounded-full bg-sky-400" />
                     <span>注入：套管环空 (向下)</span>
                   </div>
                   <div className="flex items-center gap-2 text-xs">
                     <span className="w-2 h-2 rounded-full bg-sky-600" />
                     <span>返出：油管 (向上)</span>
                   </div>
                 </>
               )}
               {mode === WashMode.PRODUCTION && (
                 <div className="flex items-center gap-2 text-xs">
                   <span className="w-2 h-2 rounded-full bg-amber-400" />
                   <span>采出：地层 → 油管 (向上)</span>
                 </div>
               )}
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
