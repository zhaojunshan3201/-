import React from 'react';
import { N2HuffSimulationPhase, N2HuffInjectionMode } from './types';

interface Props {
  phase: N2HuffSimulationPhase;
  injectionMode: N2HuffInjectionMode;
}

const N2HuffSimulationVisualizer: React.FC<Props> = ({ phase, injectionMode }) => {
  return (
    <div className="relative w-full h-[450px] overflow-hidden rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl">
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <defs>
          <radialGradient id="heatGradientN2">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id="steamPulseGradientN2">
            <stop offset="0%" stopColor="rgba(239, 68, 68, 0.6)" />
            <stop offset="70%" stopColor="rgba(239, 68, 68, 0.2)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id="glowN2">
            <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="prodGradientN2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="50%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <radialGradient id="heat-diffusion-n2">
            <stop offset="0%" stopColor="#ff4d00" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#f97316" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 深色背景 - 地表 */}
        <rect x="0" y="0" width="800" height="100" fill="#0f172a" />
        <line x1="0" y1="100" x2="800" y2="100" stroke="#475569" strokeWidth="2" />
        
        {/* 上覆地层 */}
        <rect x="0" y="100" width="800" height="100" fill="#1e293b" />
        
        {/* 油层 - 深褐色 */}
        <rect x="0" y="200" width="800" height="300" fill="#78350f" />
        <path d="M0 250 Q 200 230, 400 250 T 800 250" fill="none" stroke="#92400e" strokeWidth="1" opacity="0.5" />
        <path d="M0 350 Q 200 370, 400 350 T 800 350" fill="none" stroke="#92400e" strokeWidth="1" opacity="0.5" />
        
        {/* 井筒 - 金属色 */}
        <rect x="390" y="20" width="20" height="380" fill="#94a3b8" />
        <rect x="393" y="20" width="4" height="380" fill="#cbd5e1" opacity="0.3" />
        <rect x="385" y="10" width="30" height="15" fill="#475569" rx="2" />
        
        {/* 地表标签 */}
        <text x="10" y="30" fill="#94a3b8" fontSize="12" fontWeight="bold">地表 (Surface)</text>
        <text x="10" y="150" fill="#64748b" fontSize="12" fontWeight="bold">上覆地层</text>
        <text x="10" y="230" fill="#f1f5f9" fontSize="12" fontWeight="bold">稠油储层</text>

        {/* 注入阶段 */}
        {phase === N2HuffSimulationPhase.INJECTION && (
          <g>
            {injectionMode === N2HuffInjectionMode.PRE_INJECTION ? (
              <g>
                <circle cx="400" cy="370" r="150" fill="none" stroke="#fbbf24" strokeWidth="2" strokeDasharray="10,5" opacity="0.5">
                   <animate attributeName="r" values="100;220;100" dur="4s" repeatCount="indefinite" />
                </circle>
                
                {[0, 1].map((delay, i) => (
                  <circle key={`steam-pre-${i}`} cx="400" cy="370" r="10" fill="url(#steamPulseGradientN2)">
                    <animate attributeName="r" values="5;140" dur="2s" begin={`${delay}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.8;0" dur="2s" begin={`${delay}s`} repeatCount="indefinite" />
                  </circle>
                ))}

                <g filter="url(#glowN2)">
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
              <g>
                {[0, 0.5, 1, 1.5].map((delay, i) => (
                  <circle key={`steam-co-${i}`} cx="400" cy="370" r="10" fill="url(#steamPulseGradientN2)">
                    <animate attributeName="r" values="5;220" dur="1.5s" begin={`${delay}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0" dur="1.5s" begin={`${delay}s`} repeatCount="indefinite" />
                  </circle>
                ))}
                
                <g filter="url(#glowN2)">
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

            <rect x="388" y="30" width="24" height="340" fill="#ef4444" opacity="0.3">
               <animate attributeName="opacity" values="0.2;0.5;0.2" dur="0.5s" repeatCount="indefinite" />
            </rect>

            <g transform="translate(420, 60)">
              <rect width="130" height="28" rx="4" fill="rgba(239, 68, 68, 0.2)" stroke="#ef4444" strokeWidth="1" />
              <text x="10" y="18" fill="#fca5a5" fontSize="12" fontWeight="bold">
                {injectionMode === N2HuffInjectionMode.PRE_INJECTION ? '氮气前置策略' : '氮气同注策略'}
              </text>
            </g>
          </g>
        )}

        {/* 焖井阶段 */}
        {phase === N2HuffSimulationPhase.SOAKING && (
          <g>
            <ellipse cx="400" cy="350" rx="200" ry="90" fill="url(#heat-diffusion-n2)">
               <animate attributeName="rx" values="200;250;200" dur="4s" repeatCount="indefinite" />
               <animate attributeName="opacity" values="0.4;0.7;0.4" dur="4s" repeatCount="indefinite" />
            </ellipse>
            <g>
              {[...Array(12)].map((_, i) => (
                <circle key={`mig-${i}`} cx={150 + Math.random() * 500} cy={300 + Math.random() * 80} r="3" fill="#fbbf24" opacity="0.8">
                  <animate attributeName="cy" values={`${300 + Math.random() * 80}; 230`} dur={`${3 + Math.random() * 5}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0" dur={`${3 + Math.random() * 5}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>
            <path d="M120 280 Q 400 250 680 280" stroke="#fbbf24" strokeWidth="8" strokeDasharray="10,5" opacity="0.6" fill="none">
               <animate attributeName="opacity" values="0.4;0.7;0.4" dur="3s" repeatCount="indefinite" />
            </path>
            <g transform="translate(420, 60)">
              <rect width="140" height="24" rx="4" fill="rgba(251, 191, 36, 0.2)" stroke="#f59e0b" strokeWidth="1" />
              <text x="10" y="16" fill="#fcd34d" fontSize="12" fontWeight="bold">焖井阶段：物理扩散</text>
            </g>
          </g>
        )}

        {/* 回采阶段 */}
        {phase === N2HuffSimulationPhase.PRODUCTION && (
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

            <rect x="392" y="50" width="16" height="320" fill="url(#prodGradientN2)" />
            
            <g>
              {[...Array(6)].map((_, i) => (
                <circle key={`pipe-bubble-${i}`} cx="400" r="2" fill="#34d399" opacity="0.6">
                  <animate attributeName="cy" values="370;50" dur={`${1 + Math.random()}s`} repeatCount="indefinite" />
                  <animate attributeName="r" values="1;3;1" dur={`${1 + Math.random()}s`} repeatCount="indefinite" />
                </circle>
              ))}
            </g>
            
            <g transform="translate(420, 60)">
              <rect width="140" height="24" rx="4" fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" strokeWidth="1" />
              <text x="10" y="16" fill="#6ee7b7" fontSize="12" fontWeight="bold">回采阶段：受热增产</text>
            </g>
          </g>
        )}
      </svg>

      {/* 图例 - 深色主题 */}
      <div className="absolute bottom-4 left-4 p-3 bg-slate-900/90 backdrop-blur rounded-lg text-xs space-y-1.5 border-l-4 border-blue-500/50">
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-sm shadow"></div>
            <span className="text-slate-200">高温蒸汽 (Steam)</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-400 rounded-sm shadow"></div>
            <span className="text-slate-200">注入氮气 (Nitrogen)</span>
         </div>
         <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-emerald-500 rounded-sm shadow"></div>
            <span className="text-slate-200">采出原油 (Recovered Oil)</span>
         </div>
      </div>
    </div>
  );
};

export default N2HuffSimulationVisualizer;
