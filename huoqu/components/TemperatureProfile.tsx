
import React from 'react';

interface Props {
  progress: number;
  thermalDiffusivity: number;
}

const TemperatureProfile: React.FC<Props> = ({ progress, thermalDiffusivity }) => {
  const injectionX = 100;
  const productionX = 800;
  const totalWidth = productionX - injectionX;
  const combustionX = injectionX + (totalWidth * (progress / 100));

  // Points for the temperature curve
  const getTempAtX = (x: number) => {
    // x is relative to injectionX (0-100 scale)
    const currentX = injectionX + (totalWidth * (x / 100));
    const distToFront = currentX - combustionX;

    if (currentX < injectionX) return 30;
    if (currentX > productionX) return 30;

    // Burned Zone: Cooling down from front towards injection
    if (distToFront < -120) return 100 + (distToFront + totalWidth) * 0.05; 
    if (distToFront < 0) return 180 + (120 + distToFront) * 4.3; // Rise to peak
    
    // Combustion Front Peak
    if (distToFront === 0) return 700;

    // Ahead of front: Spread based on thermal diffusivity
    const spreadMultiplier = thermalDiffusivity;
    
    if (distToFront < 40 * spreadMultiplier) {
      // Coking/Cracking Zone (Sharp drop from peak)
      return 700 - (distToFront / spreadMultiplier) * 12; 
    }
    if (distToFront < 140 * spreadMultiplier) {
      // Steam/Hot water Zone (Plateau or gentle gradient)
      return 220 - ((distToFront / spreadMultiplier) - 40) * 1.2;
    }
    // Cold oil zone (Asymptotic to ambient)
    return Math.max(30, 100 - ((distToFront / spreadMultiplier) - 140) * 0.4);
  };

  const points = Array.from({ length: 101 }).map((_, i) => {
    const temp = getTempAtX(i);
    const height = (temp / 800) * 100; // Normalized height for SVG (Peak 800 for headroom)
    return `${(i / 100) * totalWidth + injectionX},${100 - height}`;
  }).join(' ');

  // Calculate dynamic gradient stops based on physical zones and diffusivity
  // progress is 0-100
  const stop1 = Math.max(0, progress - 20); // End of cooling burned zone
  const stopPeak = progress;
  const stopCracking = Math.min(100, progress + 4 * thermalDiffusivity);
  const stopSteam = Math.min(100, progress + 15 * thermalDiffusivity);
  const stopCold = Math.min(100, progress + 25 * thermalDiffusivity);

  return (
    <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-3">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          地层温度剖面 (Thermal Profile)
        </h3>
        <div className="flex gap-4 text-[10px] font-mono">
          <span className="text-slate-500">30°C</span>
          <span className="text-blue-400">100°C</span>
          <span className="text-orange-400">300°C</span>
          <span className="text-red-500 font-bold">700°C</span>
        </div>
      </div>

      <div className="relative h-20 w-full overflow-hidden rounded-md border border-slate-700/50 bg-slate-950">
        {/* Heatmap Gradient Bar - Refined for Zone accuracy */}
        <div 
          className="absolute bottom-0 left-0 h-3 w-full transition-all duration-500 opacity-80"
          style={{
            background: `linear-gradient(to right, 
              #1e293b 0%, 
              #475569 ${stop1}%, 
              #ef4444 ${stopPeak}%, 
              #7c2d12 ${stopCracking}%, 
              #38bdf8 ${stopSteam}%, 
              #1e293b ${stopCold}%,
              #0f172a 100%)`
          }}
        />

        {/* Temperature Curve */}
        <svg viewBox="0 0 900 100" preserveAspectRatio="none" className="absolute top-0 left-0 w-full h-full">
          <defs>
            <linearGradient id="tempCurveGradient" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0" />
              <stop offset="30%" stopColor="#3b82f6" stopOpacity="0.2" />
              <stop offset="70%" stopColor="#f97316" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.7" />
            </linearGradient>
          </defs>
          <polyline
            fill="url(#tempCurveGradient)"
            stroke="none"
            points={`100,100 ${points} 800,100`}
          />
          <polyline
            fill="none"
            stroke="#ef4444"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
            className="transition-all duration-300 drop-shadow-[0_0_3px_rgba(239,68,68,0.5)]"
          />
        </svg>

        {/* Vertical Scanline at Combustion Peak */}
        <div 
          className="absolute top-0 bottom-0 w-px bg-white/30 border-l border-dashed border-white/20 transition-all duration-300"
          style={{ left: `${(combustionX / 900) * 100}%` }}
        >
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_#fff]" />
          <div className="absolute top-1 left-2 text-[8px] text-white/60 font-mono whitespace-nowrap bg-slate-900/80 px-1 rounded">
            T_peak: {Math.round(getTempAtX(progress))}°C
          </div>
        </div>
      </div>
      
      <div className="flex justify-between px-[100px] text-[9px] text-slate-600 font-mono">
        <span>注入井 (Injection)</span>
        <span className="text-[8px] opacity-50 uppercase">Temperature Distribution Profile</span>
        <span>生产井 (Production)</span>
      </div>
    </div>
  );
};

export default TemperatureProfile;
