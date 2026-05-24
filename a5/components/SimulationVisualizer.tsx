
import React from 'react';
import { SimulationPhase, InjectionMode } from '../types';

interface Props {
  phase: SimulationPhase;
  injectionMode: InjectionMode;
}

const SimulationVisualizer: React.FC<Props> = ({ phase, injectionMode }) => {
  return (
    <div className="relative w-full h-[500px] overflow-hidden rounded-xl bg-slate-900 border border-slate-700 shadow-inner">
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <defs>
          <radialGradient id="heatGradient">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="steamPulseGradient">
            <stop offset="0%" stopColor="rgba(239, 68, 68, 0.4)" />
            <stop offset="70%" stopColor="rgba(239, 68, 68, 0.1)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <radialGradient id="oilGradient">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <linearGradient id="prodGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
            <animate attributeName="y1" values="0;1" dur="1s" repeatCount="indefinite" />
          </linearGradient>
        </defs>

        {/* Sky / Surface */}
        <rect x="0" y="0" width="800" height="100" fill="#1e293b" />
        <line x1="0" y1="100" x2="800" y2="100" stroke="#475569" strokeWidth="2" />
        
        {/* Reservoir Strata */}
        <rect x="0" y="100" width="800" height="400" fill="#0f172a" />
        <path d="M0 250 Q 200 230, 400 250 T 800 250" fill="none" stroke="#334155" strokeWidth="1" opacity="0.3" />
        <path d="M0 350 Q 200 370, 400 350 T 800 350" fill="none" stroke="#334155" strokeWidth="1" opacity="0.3" />

        {/* Oil Zone */}
        <ellipse cx="400" cy="350" rx="360" ry="130" fill="#020617" opacity="0.9" />
        <ellipse cx="400" cy="350" rx="340" ry="110" fill="url(#oilGradient)" opacity="0.4" />
        
        {/* Well Pipe */}
        <rect x="390" y="20" width="20" height="360" fill="#64748b" />
        <rect x="393" y="20" width="4" height="360" fill="#94a3b8" opacity="0.3" />
        <rect x="385" y="10" width="30" height="15" fill="#475569" rx="2" />

        {/* Injection Phase */}
        {phase === SimulationPhase.INJECTION && (
          <g>
            {/* Strategy Specific Visuals */}
            {injectionMode === InjectionMode.PRE_INJECTION ? (
              // 氮气前置: 氮气在外圈，蒸汽在内圈
              <g>
                {/* Outer Nitrogen Buffer */}
                <circle cx="400" cy="370" r="150" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="10,5" opacity="0.3">
                   <animate attributeName="r" values="100;220;100" dur="4s" repeatCount="indefinite" />
                </circle>
                
                {/* Steam following N2 */}
                {[0, 1].map((delay, i) => (
                  <circle key={`steam-pre-${i}`} cx="400" cy="370" r="10" fill="url(#steamPulseGradient)">
                    <animate attributeName="r" values="5;140" dur="2s" begin={`${delay}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.8;0" dur="2s" begin={`${delay}s`} repeatCount="indefinite" />
                  </circle>
                ))}

                {/* Leading N2 particles */}
                <g filter="url(#glow)">
                  {[...Array(20)].map((_, i) => {
                    const angle = Math.random() * Math.PI * 2;
                    const distance = 150 + Math.random() * 100;
                    const tx = Math.cos(angle) * distance;
                    const ty = Math.sin(angle) * (distance * 0.4);
                    return (
                      <circle key={`n2-pre-${i}`} r="3" fill="#fbbf24">
                        <animateTransform
                          attributeName="transform"
                          type="translate"
                          from="400 370"
                          to={`${400 + tx} ${370 + ty}`}
                          dur="3s"
                          repeatCount="indefinite"
                        />
                        <animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite" />
                      </circle>
                    );
                  })}
                </g>
              </g>
            ) : (
              // 氮气同注: 蒸汽与氮气混合爆发
              <g>
                {[0, 0.5, 1, 1.5].map((delay, i) => (
                  <circle key={`steam-co-${i}`} cx="400" cy="370" r="10" fill="url(#steamPulseGradient)">
                    <animate attributeName="r" values="5;220" dur="1.5s" begin={`${delay}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0" dur="1.5s" begin={`${delay}s`} repeatCount="indefinite" />
                  </circle>
                ))}
                
                <g filter="url(#glow)">
                  {[...Array(35)].map((_, i) => {
                    const angle = Math.random() * Math.PI * 2;
                    const distance = 50 + Math.random() * 200;
                    const tx = Math.cos(angle) * distance;
                    const ty = Math.sin(angle) * (distance * 0.4);
                    return (
                      <circle key={`n2-co-${i}`} r={2 + Math.random() * 3} fill="#fbbf24">
                        <animateTransform
                          attributeName="transform"
                          type="translate"
                          from="400 370"
                          to={`${400 + tx} ${370 + ty}`}
                          dur={`${0.6 + Math.random() * 0.6}s`}
                          repeatCount="indefinite"
                        />
                        <animate attributeName="opacity" values="1;0" dur={`${0.6 + Math.random() * 0.6}s`} repeatCount="indefinite" />
                      </circle>
                    );
                  })}
                </g>
              </g>
            )}

            <rect x="388" y="30" width="24" height="340" fill="white" opacity="0.1">
               <animate attributeName="opacity" values="0.1;0.4;0.1" dur="0.5s" repeatCount="indefinite" />
            </rect>

            <g transform="translate(420, 60)">
              <rect width="160" height="28" rx="4" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="1" />
              <text x="10" y="18" fill="#ef4444" fontSize="12" fontWeight="bold">
                {injectionMode === InjectionMode.PRE_INJECTION ? '氮气前置策略' : '氮气同注策略'}
              </text>
            </g>
          </g>
        )}

        {/* Soaking Phase */}
        {phase === SimulationPhase.SOAKING && (
          <g>
            <ellipse cx="400" cy="350" rx="200" ry="90" fill="url(#heatGradient)" opacity="0.3">
               <animate attributeName="rx" values="200;230;200" dur="4s" repeatCount="indefinite" />
               <animate attributeName="opacity" values="0.2;0.4;0.2" dur="4s" repeatCount="indefinite" />
            </ellipse>
            <g>
              {[...Array(12)].map((_, i) => (
                <circle key={`mig-${i}`} cx={150 + Math.random() * 500} cy={300 + Math.random() * 80} r="3" fill="#fbbf24" opacity="0.6">
                  <animate attributeName="cy" values={`${300 + Math.random() * 80}; 230`} dur={`${3 + Math.random() * 5}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.6;0" dur={`${3 + Math.random() * 5}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>
            <path d="M120 250 Q 400 220 680 250" stroke="#fbbf24" strokeWidth="8" strokeDasharray="10,5" opacity="0.4" fill="none">
               <animate attributeName="opacity" values="0.3;0.6;0.3" dur="3s" repeatCount="indefinite" />
            </path>
            <g transform="translate(420, 60)">
              <rect width="130" height="24" rx="4" fill="rgba(251, 191, 36, 0.2)" stroke="#fbbf24" strokeWidth="1" />
              <text x="10" y="16" fill="#fbbf24" fontSize="12" fontWeight="bold">焖井阶段：物理扩散</text>
            </g>
          </g>
        )}

        {/* Production Phase */}
        {phase === SimulationPhase.PRODUCTION && (
          <g>
            <g>
              {[...Array(20)].map((_, i) => (
                <circle key={`prod-${i}`} r="3" fill="#10b981">
                  <animateTransform
                    attributeName="transform"
                    type="translate"
                    from={`${100 + Math.random() * 600} ${300 + Math.random() * 100}`}
                    to="400 370"
                    dur={`${0.8 + Math.random() * 1.2}s`}
                    repeatCount="indefinite"
                  />
                  <animate attributeName="opacity" values="1;0.8;0" dur={`${0.8 + Math.random() * 1.2}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>

            <g transform="translate(400, 370)" filter="url(#glow)">
              {[...Array(12)].map((_, i) => {
                const angle = (Math.PI / 6) + (Math.random() * Math.PI * 0.6);
                const dist = 30 + Math.random() * 40;
                const dx = Math.cos(angle) * dist * (Math.random() > 0.5 ? 1 : -1);
                const dy = -Math.sin(angle) * dist;
                return (
                  <circle key={`splash-bottom-${i}`} r="2" fill="#059669">
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      from="0 0"
                      to={`${dx} ${dy}`}
                      dur="0.6s"
                      begin={`${Math.random() * 1}s`}
                      repeatCount="indefinite"
                    />
                    <animate attributeName="opacity" values="1;0" dur="0.6s" repeatCount="indefinite" />
                    <animate attributeName="r" values="2;4;1" dur="0.6s" repeatCount="indefinite" />
                  </circle>
                );
              })}
            </g>

            <rect x="392" y="50" width="16" height="320" fill="url(#prodGradient)" />
            
            <g>
              {[...Array(6)].map((_, i) => (
                <circle key={`pipe-bubble-${i}`} cx="400" r="2" fill="#34d399" opacity="0.6">
                  <animate attributeName="cy" values="370;50" dur={`${1 + Math.random()}s`} repeatCount="indefinite" />
                  <animate attributeName="r" values="1;3;1" dur={`${1 + Math.random()}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>

            <g transform="translate(400, 50)" filter="url(#glow)">
              {[...Array(10)].map((_, i) => {
                const tx = (Math.random() - 0.5) * 80;
                const ty = -10 - Math.random() * 40;
                return (
                  <circle key={`splash-top-${i}`} r="1.5" fill="#10b981">
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      from="0 0"
                      to={`${tx} ${ty}`}
                      dur="0.5s"
                      begin={`${Math.random() * 0.5}s`}
                      repeatCount="indefinite"
                    />
                    <animate attributeName="opacity" values="1;0" dur="0.5s" repeatCount="indefinite" />
                  </circle>
                );
              })}
            </g>
            
            <g transform="translate(420, 60)">
              <rect width="130" height="24" rx="4" fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" strokeWidth="1" />
              <text x="10" y="16" fill="#10b981" fontSize="12" fontWeight="bold">回采阶段：受热增产</text>
            </g>
          </g>
        )}
      </svg>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 p-3 bg-slate-800/90 backdrop-blur-sm rounded-lg border border-slate-600 text-[10px] uppercase tracking-wider font-semibold">
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.6)]"></div>
            <span className="text-slate-300">高温蒸汽 (Steam)</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-400 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.6)]"></div>
            <span className="text-slate-300">注入氮气 (Nitrogen)</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
            <span className="text-slate-300">采出原油 (Recovered Oil)</span>
         </div>
      </div>

      {/* Surface Wellhead Deco */}
      <div className="absolute top-[20px] left-[370px] w-[60px] h-[40px] border-x-2 border-t-2 border-slate-600 rounded-t-lg bg-slate-800/50 flex items-center justify-center">
        <div className="w-4 h-4 rounded-full bg-slate-700 animate-pulse"></div>
      </div>
    </div>
  );
};

export default SimulationVisualizer;
