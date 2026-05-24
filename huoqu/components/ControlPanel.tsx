
import React from 'react';
import { Play, Pause, RotateCcw, Thermometer, Settings } from 'lucide-react';
import { SimulationState } from '../types';

interface Props {
  state: SimulationState;
  onToggle: () => void;
  onReset: () => void;
  onSetSpeed: (speed: number) => void;
  onSetDiffusivity: (diff: number) => void;
}

const ControlPanel: React.FC<Props> = ({ state, onToggle, onReset, onSetSpeed, onSetDiffusivity }) => {
  return (
    <div className="bg-[#1a1a1a] p-8 rounded-sm border-t-4 border-[#E60012] shadow-2xl space-y-8">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <h2 className="text-lg font-bold flex items-center gap-3">
          <Settings className="text-[#E60012]" size={20} />
          仿真参数设置
        </h2>
        <span className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest ${state.isRunning ? 'bg-green-600/20 text-green-400' : 'bg-[#E60012]/20 text-[#E60012]'}`}>
          {state.isRunning ? '正在运行' : '任务挂起'}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        <button
          onClick={onToggle}
          className={`flex items-center justify-center gap-3 py-4 px-6 rounded text-sm font-black transition-all ${
            state.isRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#E60012] hover:bg-[#cc0010]'
          } text-white shadow-xl`}
        >
          {state.isRunning ? <Pause size={20} /> : <Play size={20} />}
          {state.isRunning ? '暂停运行' : '启动注气'}
        </button>
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-3 py-4 px-6 rounded text-sm font-black bg-[#333] hover:bg-[#444] text-white transition-all border border-white/10 shadow-lg"
        >
          <RotateCcw size={20} />
          参数重置
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-xs font-bold text-gray-500 block mb-3 uppercase tracking-widest">仿真演进速度: {state.speed}x</label>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={state.speed}
            onChange={(e) => onSetSpeed(parseFloat(e.target.value))}
            className="w-full accent-[#E60012] h-1.5 bg-[#333] rounded-full appearance-none cursor-pointer"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-500 flex items-center gap-2 mb-3 uppercase tracking-widest">
            <Thermometer size={14} className="text-[#FFD100]" />
            地层导热系数: {state.thermalDiffusivity.toFixed(2)}
          </label>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.05"
            value={state.thermalDiffusivity}
            onChange={(e) => onSetDiffusivity(parseFloat(e.target.value))}
            className="w-full accent-[#FFD100] h-1.5 bg-[#333] rounded-full appearance-none cursor-pointer"
          />
        </div>

        <div className="p-5 bg-black/40 rounded border border-white/5 space-y-4">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-gray-500 uppercase">当前注气进度</span>
            <span className="text-[#FFD100] font-mono">{Math.round(state.progress)}%</span>
          </div>
          <div className="w-full bg-[#222] h-3 rounded-full overflow-hidden">
            <div 
              className="bg-[#E60012] h-full transition-all duration-300 ease-out shadow-[0_0_15px_rgba(230,0,18,0.4)]" 
              style={{ width: `${state.progress}%` }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
