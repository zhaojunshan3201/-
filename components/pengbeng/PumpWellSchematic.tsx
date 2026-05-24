import React, { useMemo } from 'react';
import { PumpStrokePhase } from './types';

interface WellSchematicProps {
  position: number;
  phase: PumpStrokePhase;
  isTagging: boolean;
  isTaggingMode: boolean;
  scalingLevel: number;
}

const PumpWellSchematic: React.FC<WellSchematicProps> = ({ position, phase, isTagging, isTaggingMode, scalingLevel }) => {
  const width = 400;
  const height = 600;
  const groundY = 180;
  
  const normalizedHeight = useMemo(() => {
    if (phase === PumpStrokePhase.IDLE) return 0;
    return phase === PumpStrokePhase.UPSTROKE ? position : (1 - position);
  }, [phase, position]);

  const pivotX = 100;
  const pivotY = 80;
  const beamLength = 100;
  const beamAngle = (0.5 - normalizedHeight) * 36; 

  const wellCenterX = 200;
  const barrelTop = 400;
  const barrelBottom = 550;
  const plungerHeight = 40;
  const strokeRange = barrelBottom - barrelTop - plungerHeight;
  
  const plungerY = barrelBottom - (normalizedHeight * strokeRange) - plungerHeight;
  const horseHeadY = pivotY + Math.sin((beamAngle * Math.PI) / 180) * beamLength;

  const isTravelingValveOpen = phase === PumpStrokePhase.DOWNSTROKE;
  const isStandingValveOpen = phase === PumpStrokePhase.UPSTROKE;

  const particles = useMemo(() => {
    const count = Math.floor(scalingLevel / 1.5);
    return Array.from({ length: count }).map((_, i) => ({
      x: (Math.random() - 0.5) * 28,
      y: Math.random() * 140 + 405,
      size: Math.random() * 2 + 0.8,
    }));
  }, [scalingLevel]);

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center bg-slate-900 rounded-2xl border border-slate-700 overflow-hidden shadow-2xl transition-all duration-300 ${isTagging ? 'scale-[1.005] brightness-110' : ''}`}>
      {/* 状态标签 */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <div className={`px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] border backdrop-blur-md shadow transition-all duration-500 ${
          isTaggingMode 
            ? 'bg-amber-500/20 text-amber-400 border-amber-500/50 scale-110' 
            : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
        }`}>
          {isTaggingMode ? '碰泵工艺执行中' : '正常生产模式'}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className={`w-full h-full max-h-[600px] select-none ${isTagging ? 'animate-[shake_0.2s_ease-in-out_infinite]' : ''}`}>
        <style>
          {`
            @keyframes shake {
              0% { transform: translate(1px, 1px) rotate(0deg); }
              20% { transform: translate(-1px, -1px) rotate(0.1deg); }
              40% { transform: translate(-2px, 0px) rotate(-0.1deg); }
              60% { transform: translate(1px, 2px) rotate(0deg); }
              80% { transform: translate(-1px, -1px) rotate(0.1deg); }
              100% { transform: translate(1px, -1px) rotate(-0.1deg); }
            }
          `}
        </style>
        
        <defs>
          <linearGradient id="skyGradientPb" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
          <filter id="glowPb">
            <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* 背景与地面 */}
        <rect x="0" y="0" width={width} height={groundY} fill="url(#skyGradientPb)" />
        <rect x="0" y={groundY} width={width} height={height - groundY} fill="#78350f" />
        <line x1="0" y1={groundY} x2={width} y2={groundY} stroke="#475569" strokeWidth="2" />

        {/* 井筒 */}
        <rect x={wellCenterX - 40} y={groundY} width="80" height={height - groundY} fill="#334155" />
        <rect x={wellCenterX - 35} y={groundY} width="70" height={height - groundY} fill="#1e293b" />

        {/* 油管 */}
        <rect x={wellCenterX - 20} y={groundY} width="40" height="370" fill="#64748b" />
        <rect x={wellCenterX - 16} y={groundY} width="32" height="370" fill="#475569" />

        {/* 泵筒 */}
        <rect x={wellCenterX - 22} y={400} width="44" height="160" fill="#475569" rx="2" />
        <rect x={wellCenterX - 18} y={404} width="36" height="152" fill="#1e293b" rx="1" />

        {/* 结垢视觉效果 */}
        {particles.map((p, i) => (
          <circle key={i} cx={wellCenterX + p.x} cy={p.y} r={p.size} fill="#fbbf24" opacity="0.6" />
        ))}

        {/* 固定阀 (SV) */}
        <g transform={`translate(${wellCenterX}, 555)`}>
           <circle cx="0" cy="0" r="10" fill="#64748b" />
           <circle cx="0" cy={isStandingValveOpen ? -5 : 0} r="6" fill={isStandingValveOpen ? "#10b981" : "#ef4444"} className="transition-all duration-300" filter={isStandingValveOpen ? "url(#glowPb)" : ""} />
           <text x="18" y="4" fill="#94a3b8" fontSize="9" fontWeight="bold">SV</text>
        </g>

        {/* 抽油杆 */}
        <line 
          x1={wellCenterX} 
          y1={horseHeadY} 
          x2={wellCenterX} 
          y2={plungerY} 
          stroke={isTagging ? "#f59e0b" : "#94a3b8"} 
          strokeWidth={isTagging ? "4" : "2.5"} 
          strokeLinecap="round"
          className="transition-all duration-100"
        />

        {/* 活塞 (Plunger) */}
        <g transform={`translate(${wellCenterX - 15}, ${plungerY})`}>
          <rect width="30" height={plungerHeight} fill={isTaggingMode ? "#f59e0b" : "#ef4444"} rx="2" className="transition-colors duration-500 shadow-xl" />
          <rect width="4" height={plungerHeight} x="2" fill="rgba(255,255,255,0.2)" />
          <circle cx="15" cy="20" r="8" fill="#1e293b" />
          <circle cx="15" cy={isTravelingValveOpen ? 15 : 20} r="5" fill={isTravelingValveOpen ? "#10b981" : "#ef4444"} className="transition-all duration-300" filter={isTravelingValveOpen ? "url(#glowPb)" : ""} />
          <text x="35" y="24" fill={isTaggingMode ? "#f59e0b" : "#ef4444"} fontSize="9" fontWeight="bold">TV</text>
        </g>

        {/* 地面抽油机设备 */}
        <path d={`M ${pivotX - 30} ${groundY} L ${pivotX} ${pivotY} L ${pivotX + 30} ${groundY}`} stroke="#64748b" strokeWidth="4" fill="none" />
        <rect x={pivotX - 50} y={groundY - 5} width="100" height="6" fill="#94a3b8" rx="2" />

        {/* 游梁 (Walking Beam) */}
        <g transform={`rotate(${beamAngle}, ${pivotX}, ${pivotY})`}>
          <rect x={pivotX - 80} y={pivotY - 6} width="180" height={isTagging ? 14 : 12} fill="#64748b" rx="3" className="transition-all duration-100" />
          <rect x={pivotX - 90} y={pivotY - 10} width="35" height="20" fill="#94a3b8" rx="2" />
          <g transform={`translate(${pivotX + 100}, ${pivotY})`}>
             <path d="M 0 -25 Q 30 0 0 30 L -8 30 L -8 -25 Z" fill="#64748b" />
          </g>
        </g>

        {/* 碰泵冲击特效 */}
        {isTagging && (
          <g transform={`translate(${wellCenterX}, 550)`}>
            <circle r="0" fill="none" stroke="#f59e0b" strokeWidth="4" opacity="0.8">
               <animate attributeName="r" from="5" to="120" dur="0.25s" fill="freeze" />
               <animate attributeName="opacity" from="1" to="0" dur="0.25s" fill="freeze" />
               <animate attributeName="strokeWidth" from="8" to="1" dur="0.25s" fill="freeze" />
            </circle>
            <circle r="0" fill="none" stroke="#fbbf24" strokeWidth="2" opacity="0.6">
               <animate attributeName="r" from="2" to="160" dur="0.35s" begin="0.05s" fill="freeze" />
               <animate attributeName="opacity" from="0.8" to="0" dur="0.35s" begin="0.05s" fill="freeze" />
            </circle>
            <circle r="15" fill="#ffffff" opacity="1" filter="url(#glowPb)">
               <animate attributeName="r" from="15" to="40" dur="0.15s" fill="freeze" />
               <animate attributeName="opacity" from="1" to="0" dur="0.15s" fill="freeze" />
            </circle>
            <text 
              x="0" 
              y="-140" 
              fill="#ef4444" 
              fontSize="28" 
              fontWeight="900" 
              textAnchor="middle" 
              style={{ letterSpacing: '2px' }}
            >
              机械碰撞!
              <animate attributeName="y" from="-120" to="-160" dur="0.2s" fill="freeze" />
              <animate attributeName="opacity" from="1" to="0" dur="0.4s" begin="0.2s" fill="freeze" />
            </text>
          </g>
        )}
      </svg>
      
      {/* 底部渐变遮罩 */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent pointer-events-none"></div>
    </div>
  );
};

export default PumpWellSchematic;
