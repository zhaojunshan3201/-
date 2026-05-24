
import React from 'react';
import { SimulationPhase } from '../types';
import { Play, Pause, RotateCcw, Flame, CheckCircle2, FastForward } from 'lucide-react';

interface Props {
  phase: SimulationPhase;
  progress: number;
  simulationSpeed: number;
  onPhaseChange: (phase: SimulationPhase) => void;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
}

const ControlPanel: React.FC<Props> = ({ 
  phase, 
  progress, 
  simulationSpeed, 
  onPhaseChange, 
  onSpeedChange, 
  onReset 
}) => {
  const isInjectionAvailable = phase === SimulationPhase.IDLE || phase === SimulationPhase.PRODUCTION;
  const isSoakingAvailable = phase === SimulationPhase.INJECTION;
  const isProductionAvailable = phase === SimulationPhase.SOAKING;

  return (
    <div className="flex flex-col gap-4 p-5 glass-panel rounded-lg shadow-2xl border border-slate-700/50">
      {/* Simulation Speed Control */}
      <div className="bg-slate-950 p-3 rounded border border-slate-800">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2 text-slate-300">
            <FastForward size={14} className="text-[#FDC400]" />
            <span className="text-[11px] font-bold uppercase tracking-wider">系统模拟步长控制</span>
          </div>
          <span className="text-[11px] font-mono text-[#FDC400] font-bold">{simulationSpeed}x</span>
        </div>
        <input 
          type="range" 
          min="0.5" 
          max="4" 
          step="0.5" 
          value={simulationSpeed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#D7000F]"
        />
        <div className="flex justify-between mt-1 text-[9px] text-slate-500 font-mono">
          <span>慢速</span>
          <span>标准</span>
          <span>加速</span>
          <span>最高</span>
        </div>
      </div>

      {/* 1. 注汽阶段 (Huff) - CNPC Red Theme */}
      <div className="relative">
        <button 
          onClick={() => onPhaseChange(SimulationPhase.INJECTION)}
          disabled={!isInjectionAvailable || phase === SimulationPhase.INJECTION}
          className={`w-full flex items-center justify-between px-6 py-5 rounded transition-all duration-300 font-bold relative overflow-hidden active:scale-[0.98] ${
            phase === SimulationPhase.INJECTION 
              ? 'bg-[#D7000F]/20 border-2 border-[#D7000F] shadow-[0_0_15px_rgba(215,0,15,0.3)]' 
              : isInjectionAvailable 
                ? 'bg-[#D7000F] hover:bg-[#b5000d] text-white shadow-lg' 
                : 'bg-slate-800 text-slate-600 border border-slate-700 opacity-50 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center space-x-3 z-10">
            <div className={`p-1.5 rounded ${phase === SimulationPhase.INJECTION ? 'bg-[#D7000F] text-white' : 'bg-white/10'}`}>
              <Flame size={20} />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-sm tracking-tight">01. 蒸汽注入 (Huff)</span>
              {phase === SimulationPhase.INJECTION && <span className="text-[10px] opacity-80 font-normal">正注入高温湿蒸汽...</span>}
            </div>
          </div>
          <div className="z-10">
            {phase === SimulationPhase.INJECTION ? (
              <span className="text-xs font-mono bg-black/40 px-2 py-1 rounded border border-[#D7000F]/30">{progress}%</span>
            ) : isInjectionAvailable && phase !== SimulationPhase.IDLE ? (
              <CheckCircle2 size={18} className="text-[#FDC400]" />
            ) : null}
          </div>
          {phase === SimulationPhase.INJECTION && (
            <div className="absolute inset-0 bg-[#D7000F]/20" style={{ width: `${progress}%`, transition: 'width 0.5s ease-out' }} />
          )}
        </button>
      </div>

      {/* 2. 焖井阶段 (Soak) - CNPC Yellow Theme */}
      <div className="relative">
        <button 
          onClick={() => onPhaseChange(SimulationPhase.SOAKING)}
          disabled={!isSoakingAvailable}
          className={`w-full flex items-center justify-between px-6 py-5 rounded transition-all duration-300 font-bold relative overflow-hidden active:scale-[0.98] ${
            phase === SimulationPhase.SOAKING 
              ? 'bg-[#FDC400]/20 border-2 border-[#FDC400] shadow-[0_0_15px_rgba(253,196,0,0.3)]' 
              : isSoakingAvailable 
                ? 'bg-[#FDC400] text-black hover:bg-[#eab100] shadow-lg' 
                : 'bg-slate-800 text-slate-600 border border-slate-700 opacity-50 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center space-x-3 z-10">
            <div className={`p-1.5 rounded ${phase === SimulationPhase.SOAKING ? 'bg-[#FDC400] text-black' : 'bg-black/10'}`}>
              <Pause size={20} />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-sm tracking-tight">02. 焖井热扩散 (Soak)</span>
              {phase === SimulationPhase.SOAKING && <span className="text-[10px] opacity-80 font-normal">热能在储层内传递中...</span>}
            </div>
          </div>
          <div className="z-10">
            {phase === SimulationPhase.SOAKING && (
              <span className="text-xs font-mono bg-black/40 px-2 py-1 rounded border border-[#FDC400]/30 text-[#FDC400]">{progress}%</span>
            )}
          </div>
          {phase === SimulationPhase.SOAKING && (
            <div className="absolute inset-0 bg-[#FDC400]/10" style={{ width: `${progress}%`, transition: 'width 0.5s ease-out' }} />
          )}
        </button>
      </div>

      {/* 3. 采油阶段 (Puff) - Industrial Green Theme */}
      <div className="relative">
        <button 
          onClick={() => onPhaseChange(SimulationPhase.PRODUCTION)}
          disabled={!isProductionAvailable}
          className={`w-full flex items-center justify-between px-6 py-5 rounded transition-all duration-300 font-bold relative overflow-hidden active:scale-[0.98] ${
            phase === SimulationPhase.PRODUCTION 
              ? 'bg-green-600/20 border-2 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]' 
              : isProductionAvailable 
                ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg' 
                : 'bg-slate-800 text-slate-600 border border-slate-700 opacity-50 cursor-not-allowed'
          }`}
        >
          <div className="flex items-center space-x-3 z-10">
            <div className={`p-1.5 rounded ${phase === SimulationPhase.PRODUCTION ? 'bg-green-500 text-white' : 'bg-black/10'}`}>
              <Play size={20} />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-sm tracking-tight">03. 降压开采 (Puff)</span>
              {phase === SimulationPhase.PRODUCTION && <span className="text-[10px] opacity-80 font-normal">低粘原油排采中...</span>}
            </div>
          </div>
          <div className="z-10">
            {phase === SimulationPhase.PRODUCTION && (
              <span className="text-xs font-mono bg-black/40 px-2 py-1 rounded border border-green-500/30 text-green-400">{progress}%</span>
            )}
          </div>
          {phase === SimulationPhase.PRODUCTION && (
            <div className="absolute inset-0 bg-green-500/10" style={{ width: `${progress}%`, transition: 'width 0.5s ease-out' }} />
          )}
        </button>
      </div>

      <div className="h-[1px] bg-slate-800 my-2"></div>

      <button 
        onClick={onReset}
        className="flex items-center justify-center space-x-2 px-6 py-3 rounded bg-transparent hover:bg-red-950/30 hover:text-red-500 transition-all duration-300 font-semibold text-slate-500 border border-slate-800 active:scale-95"
      >
        <RotateCcw size={14} />
        <span className="text-xs">系统紧急复位</span>
      </button>
    </div>
  );
};

export default ControlPanel;
