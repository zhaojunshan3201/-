import React, { useMemo } from 'react';
import { DynamometerDataPoint } from './types';

interface DynamometerCardProps {
  data: DynamometerDataPoint[];
  currentDisplacement: number;
  currentLoad: number;
  isTaggingMode: boolean;
}

const PumpDynamometerCard: React.FC<DynamometerCardProps> = ({ data, currentDisplacement, currentLoad, isTaggingMode }) => {
  const chartWidth = 300;
  const chartHeight = 180;
  const padding = 20;

  const scaleX = (val: number) => (val / 100) * (chartWidth - 2 * padding) + padding;
  const scaleY = (val: number) => (chartHeight - padding) - (val / 120) * (chartHeight - 2 * padding);

  const pathData = useMemo(() => {
    if (data.length === 0) return '';
    const points = data.map(p => `${scaleX(p.displacement)},${scaleY(p.load)}`);
    return `M ${points.join(' L ')} Z`;
  }, [data]);

  return (
    <div className="w-full bg-slate-900/80 p-5 rounded-2xl border border-slate-700 shadow-2xl">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500"></div>
          抽油泵示功图 (做功全过程)
        </h3>
        {isTaggingMode && (
          <span className="text-[9px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/30">
            检测到下碰载荷
          </span>
        )}
      </div>

      <div className="relative aspect-[16/10] w-full">
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full">
          {/* 网格线 */}
          <line x1={padding} y1={padding} x2={padding} y2={chartHeight - padding} stroke="#475569" strokeWidth="1" />
          <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#475569" strokeWidth="1" />
          
          <line x1={padding} y1={scaleY(60)} x2={chartWidth - padding} y2={scaleY(60)} stroke="#334155" strokeDasharray="2 2" />
          <line x1={scaleX(50)} y1={padding} x2={scaleX(50)} y2={chartHeight - padding} stroke="#334155" strokeDasharray="2 2" />

          {/* 示功图闭环 */}
          <path
            d={pathData}
            fill={isTaggingMode ? "rgba(245, 158, 11, 0.2)" : "rgba(239, 68, 68, 0.15)"}
            stroke={isTaggingMode ? "#f59e0b" : "#ef4444"}
            strokeWidth="2"
            strokeLinejoin="round"
            className="transition-all duration-500"
          />

          {/* 实时位置指示器 */}
          <circle
            cx={scaleX(currentDisplacement)}
            cy={scaleY(currentLoad)}
            r="4"
            fill="#ef4444"
            className="shadow-lg"
            filter="url(#glowDyno)"
          />
          <line 
            x1={scaleX(currentDisplacement)} 
            y1={padding} 
            x2={scaleX(currentDisplacement)} 
            y2={chartHeight - padding} 
            stroke="rgba(239, 68, 68, 0.4)" 
            strokeDasharray="3 3" 
          />

          {/* 发光滤镜 */}
          <defs>
            <filter id="glowDyno">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* 坐标轴标注 */}
          <text x={chartWidth - padding} y={chartHeight - 5} fill="#64748b" fontSize="8" textAnchor="end">位移 (m)</text>
          <text x={5} y={padding} fill="#64748b" fontSize="8" transform={`rotate(-90, 5, ${padding})`} textAnchor="end">载荷 (kN)</text>
        </svg>

        {/* 区域说明 */}
        <div className="absolute top-2 right-2 text-right">
          <div className="text-[8px] text-slate-500">
            <span className="text-red-400 font-bold">闭环面积</span> 代表一个冲程做的功
          </div>
          {isTaggingMode && (
            <div className="text-[8px] text-amber-400 font-bold mt-1">
              左下角尖峰为碰泵机械能损耗
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700">
          <div className="text-[8px] text-slate-500 uppercase font-bold">当前载荷</div>
          <div className="text-sm font-mono font-bold text-slate-200">{currentLoad.toFixed(1)} kN</div>
        </div>
        <div className="bg-slate-800/50 p-2 rounded-lg border border-slate-700">
          <div className="text-[8px] text-slate-500 uppercase font-bold">当前位移</div>
          <div className="text-sm font-mono font-bold text-slate-200">{(currentDisplacement/20).toFixed(2)} m</div>
        </div>
      </div>
    </div>
  );
};

export default PumpDynamometerCard;
