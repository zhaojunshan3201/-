import React, { useMemo } from 'react';
import { WellWashMode } from './types';

interface WellWashVisualizerProps {
  mode: WellWashMode;
  debrisLevel: number;
}

const WellWashVisualizer: React.FC<WellWashVisualizerProps> = ({ mode, debrisLevel }) => {
  const width = 500;
  const height = 600;
  const casingWidth = 180;
  const tubingWidth = 50;
  const centerX = width / 2;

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
    <div className="relative w-full h-full flex items-center justify-center bg-gray-50 overflow-hidden rounded-lg border border-gray-200 shadow">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[70vh]">
        <defs>
          <linearGradient id="casingGradWW" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e5e7eb" />
            <stop offset="50%" stopColor="#d1d5db" />
            <stop offset="100%" stopColor="#e5e7eb" />
          </linearGradient>
          <linearGradient id="tubingGradWW" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9ca3af" />
            <stop offset="50%" stopColor="#f3f4f6" />
            <stop offset="100%" stopColor="#9ca3af" />
          </linearGradient>
          <filter id="glowWW">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* 地层背景 */}
        <rect x="0" y="0" width={width} height={height} fill="#fef3c7" />
        <path d="M 0 150 Q 125 170 250 150 T 500 150" stroke="#e5e7eb" fill="none" strokeWidth="4" />
        <path d="M 0 400 Q 125 420 250 400 T 500 400" stroke="#e5e7eb" fill="none" strokeWidth="4" />

        {/* 套管 */}
        <rect 
          x={centerX - casingWidth / 2} 
          y="80" 
          width={casingWidth} 
          height={height - 160} 
          fill="url(#casingGradWW)" 
          stroke="#9ca3af"
          strokeWidth="3"
        />
        
        {/* 环空内容 */}
        <rect 
          x={centerX - casingWidth / 2 + 8} 
          y="88" 
          width={casingWidth - 16} 
          height={height - 176} 
          fill={mode !== WellWashMode.IDLE ? "#0ea5e9" : "#f3f4f6"} 
          fillOpacity={mode !== WellWashMode.IDLE ? "0.2" : "0.5"}
        />

        {/* 油管 */}
        <rect 
          x={centerX - tubingWidth / 2} 
          y="40" 
          width={tubingWidth} 
          height={height - 140} 
          fill="url(#tubingGradWW)" 
          stroke="#6b7280"
          strokeWidth="1"
        />

        {/* 杂质/结蜡 */}
        {debrisLevel > 0 && (
          <g opacity={debrisLevel / 100}>
            <rect 
              x={centerX - tubingWidth / 2 - 2} 
              y="280" 
              width={tubingWidth + 4} 
              height="130" 
              fill="#92400e" 
              fillOpacity="0.6"
            />
            <rect 
              x={centerX - casingWidth / 2 + 8} 
              y="440" 
              width={casingWidth - 16} 
              height="50" 
              fill="#78350f" 
              fillOpacity="0.4"
            />
          </g>
        )}

        {/* 流动动画 */}
        {mode !== WellWashMode.IDLE && (
          <>
            {/* 正洗 */}
            {mode === WellWashMode.POSITIVE && (
              <g>
                {particles.map(p => (
                  <circle key={`t-${p.id}`} r="3" fill="#3b82f6" filter="url(#glowWW)">
                    <animateMotion dur="2.5s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX} 60 L ${centerX} ${height - 130}`} />
                  </circle>
                ))}
                {particles.map(p => (
                  <circle key={`a-${p.id}`} r="2" fill="#60a5fa" filter="url(#glowWW)">
                    <animateMotion dur="4s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX - casingWidth / 3} ${height - 130} L ${centerX - casingWidth / 3} 100`} />
                  </circle>
                ))}
                {renderArrow(centerX, 150, 'down', '#3b82f6')}
                {renderArrow(centerX, 350, 'down', '#3b82f6')}
                {renderArrow(centerX - casingWidth/2 + 30, 200, 'up', '#60a5fa')}
                {renderArrow(centerX + casingWidth/2 - 30, 200, 'up', '#60a5fa')}
              </g>
            )}

            {/* 反洗 */}
            {mode === WellWashMode.REVERSE && (
              <g>
                {particles.map(p => (
                  <circle key={`a-${p.id}`} r="3" fill="#6366f1" filter="url(#glowWW)">
                    <animateMotion dur="3s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX - casingWidth / 3} 100 L ${centerX - casingWidth / 3} ${height - 130}`} />
                  </circle>
                ))}
                {particles.map(p => (
                  <circle key={`t-${p.id}`} r="3" fill="#4f46e5" filter="url(#glowWW)">
                    <animateMotion dur="2s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX} ${height - 130} L ${centerX} 60`} />
                  </circle>
                ))}
                {renderArrow(centerX - casingWidth/2 + 30, 150, 'down', '#6366f1')}
                {renderArrow(centerX + casingWidth/2 - 30, 150, 'down', '#6366f1')}
                {renderArrow(centerX, 250, 'up', '#4f46e5')}
                {renderArrow(centerX, 400, 'up', '#4f46e5')}
              </g>
            )}

            {/* 生产 */}
            {mode === WellWashMode.PRODUCTION && (
              <g>
                {particles.slice(0, 15).map(p => (
                  <circle key={`p-${p.id}`} r="4" fill="#f59e0b" filter="url(#glowWW)">
                    <animateMotion dur="3s" repeatCount="indefinite" begin={`${p.delay}s`} path={`M ${centerX} ${height - 80} L ${centerX} 50`} />
                  </circle>
                ))}
                {renderArrow(centerX, 200, 'up', '#f59e0b')}
                {renderArrow(centerX, 380, 'up', '#f59e0b')}
              </g>
            )}
          </>
        )}

        {/* 井口标签 */}
        <text x={centerX} y="30" textAnchor="middle" fill="#374151" fontSize="14" fontWeight="bold">井口 (Wellhead)</text>
        <path d={`M ${centerX - 100} 80 L ${centerX + 100} 80`} stroke="#6b7280" strokeWidth="4" />
        
        <circle cx={centerX} cy="80" r="6" fill="#6b7280" />
      </svg>

      {/* 模式图例 */}
      <div className="absolute top-6 left-6 flex flex-col gap-3">
        <div className="bg-white/95 backdrop-blur border border-gray-200 p-4 rounded-lg shadow min-w-[180px]">
           <div className="text-xs uppercase tracking-wider text-gray-500 font-bold mb-2">当前模式</div>
           <div className={`text-lg font-bold flex items-center gap-2 ${
             mode === WellWashMode.POSITIVE ? 'text-blue-600' : 
             mode === WellWashMode.REVERSE ? 'text-indigo-600' : 
             mode === WellWashMode.PRODUCTION ? 'text-amber-600' : 'text-gray-500'
           }`}>
             <div className={`w-3 h-3 rounded-full animate-pulse ${
               mode === WellWashMode.POSITIVE ? 'bg-blue-500' : 
               mode === WellWashMode.REVERSE ? 'bg-indigo-500' : 
               mode === WellWashMode.PRODUCTION ? 'bg-amber-500' : 'bg-gray-400'
             }`} />
             {mode === WellWashMode.IDLE && "静止待命"}
             {mode === WellWashMode.POSITIVE && "正洗模式"}
             {mode === WellWashMode.REVERSE && "反洗模式"}
             {mode === WellWashMode.PRODUCTION && "正常采油"}
           </div>
        </div>
        
        {mode !== WellWashMode.IDLE && (
          <div className="bg-white/95 backdrop-blur border border-gray-200 p-3 rounded-lg shadow">
             <div className="text-[10px] uppercase text-gray-500 font-bold mb-2">流向说明</div>
             <div className="space-y-2">
               {mode === WellWashMode.POSITIVE && (
                 <>
                   <div className="flex items-center gap-2 text-xs text-gray-700">
                     <span className="w-2 h-2 rounded-full bg-blue-500" />
                     <span>注入：油管 (向下)</span>
                   </div>
                   <div className="flex items-center gap-2 text-xs text-gray-700">
                     <span className="w-2 h-2 rounded-full bg-blue-300" />
                     <span>返出：套管环空 (向上)</span>
                   </div>
                 </>
               )}
               {mode === WellWashMode.REVERSE && (
                 <>
                   <div className="flex items-center gap-2 text-xs text-gray-700">
                     <span className="w-2 h-2 rounded-full bg-indigo-400" />
                     <span>注入：套管环空 (向下)</span>
                   </div>
                   <div className="flex items-center gap-2 text-xs text-gray-700">
                     <span className="w-2 h-2 rounded-full bg-indigo-600" />
                     <span>返出：油管 (向上)</span>
                   </div>
                 </>
               )}
               {mode === WellWashMode.PRODUCTION && (
                 <div className="flex items-center gap-2 text-xs text-gray-700">
                   <span className="w-2 h-2 rounded-full bg-amber-500" />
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

export default WellWashVisualizer;
