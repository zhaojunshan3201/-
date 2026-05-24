
import React from 'react';
import { SimulationStage } from '../types';

interface SimulationCanvasProps {
  stage: SimulationStage;
}

const SimulationCanvas: React.FC<SimulationCanvasProps> = ({ stage }) => {
  return (
    <div className="relative w-full h-[500px] bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-2xl rock-texture">
      <svg viewBox="0 0 800 500" className="w-full h-full">
        {/* Ground Layers */}
        <rect x="0" y="0" width="800" height="150" fill="#5c4033" opacity="0.6" />
        <rect x="0" y="150" width="800" height="200" fill="#3d2b1f" opacity="0.8" />
        <rect x="0" y="350" width="800" height="150" fill="#2b1b17" />
        
        {/* Reservoir Zone Label */}
        <text x="20" y="250" fill="#fbbf24" className="text-sm font-bold opacity-50">油层段 (Reservoir)</text>

        {/* Wellbore */}
        <rect x="385" y="0" width="30" height="500" fill="#475569" />
        <rect x="390" y="0" width="20" height="500" fill="#1e293b" />
        
        {/* Perforations */}
        {[200, 240, 280, 320].map(y => (
          <g key={y}>
            <line x1="385" y1={y} x2="360" y2={y} stroke="#94a3b8" strokeWidth="2" />
            <line x1="415" y1={y} x2="440" y2={y} stroke="#94a3b8" strokeWidth="2" />
          </g>
        ))}

        {/* Dynamic Effects based on Stage */}
        {stage === SimulationStage.FRACTURING && (
          <g>
            <path d="M 360 260 Q 300 250 200 260 M 440 260 Q 500 270 600 260" 
                  fill="none" stroke="#ef4444" strokeWidth="4" className="animate-pulse" />
            <path d="M 360 220 Q 280 200 180 220 M 440 220 Q 520 230 620 220" 
                  fill="none" stroke="#ef4444" strokeWidth="4" className="animate-pulse" />
            {/* Liquid flow arrows */}
            <path d="M 400 50 L 400 250" fill="none" stroke="#3b82f6" strokeWidth="6" className="animate-flow" />
          </g>
        )}

        {stage === SimulationStage.PROPPING && (
          <g>
            {/* Propped Fractures */}
            <path d="M 360 260 L 150 260 M 440 260 L 650 260" 
                  stroke="#fbbf24" strokeWidth="12" strokeLinecap="round" opacity="0.9" />
            <path d="M 360 220 L 120 220 M 440 220 L 680 220" 
                  stroke="#fbbf24" strokeWidth="12" strokeLinecap="round" opacity="0.9" />
            {/* Particles */}
            {[...Array(20)].map((_, i) => (
              <circle key={i} cx={400} cy={100 + i * 15} r="2" fill="#fbbf24" className="animate-bounce" style={{ animationDelay: `${i*0.1}s` }} />
            ))}
          </g>
        )}

        {stage === SimulationStage.PRODUCTION && (
          <g>
            {/* Permeable proppant packs */}
            <rect x="300" y="210" width="60" height="120" fill="#f59e0b" fillOpacity="0.4" rx="4" />
            <rect x="440" y="210" width="60" height="120" fill="#f59e0b" fillOpacity="0.4" rx="4" />
            {/* Oil Flow In */}
            <path d="M 150 260 L 360 260 M 650 260 L 440 260" 
                  fill="none" stroke="#22c55e" strokeWidth="3" className="animate-flow" />
            <path d="M 400 250 L 400 50" fill="none" stroke="#22c55e" strokeWidth="6" className="animate-flow" />
          </g>
        )}
      </svg>
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-slate-900/80 p-3 rounded-lg border border-slate-600 text-xs space-y-1">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
          <span>压裂液 (Fluid)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
          <span>支撑剂 (Proppant)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span>原油产量 (Production)</span>
        </div>
      </div>
    </div>
  );
};

export default SimulationCanvas;
