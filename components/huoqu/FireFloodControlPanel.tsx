import React from 'react';
import { Play, Pause, RotateCcw, Thermometer, Settings } from 'lucide-react';
import { FireFloodSimulationState } from './types';

interface Props {
  state: FireFloodSimulationState;
  onToggle: () => void;
  onReset: () => void;
  onSetSpeed: (speed: number) => void;
  onSetDiffusivity: (diff: number) => void;
}

const FireFloodControlPanel: React.FC<Props> = ({ state, onToggle, onReset, onSetSpeed, onSetDiffusivity }) => {
  return (
    <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <h2 className="text-base font-bold flex items-center gap-2 text-gray-800">
          <Settings className="text-red-700" size={18} />
          仿真参数设置
        </h2>
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${state.isRunning ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {state.isRunning ? '正在运行' : '已暂停'}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <button
          onClick={onToggle}
          className={`flex items-center justify-center gap-2 py-3 px-4 rounded text-sm font-bold transition-all ${
            state.isRunning ? 'bg-yellow-500 hover:bg-yellow-600 text-white' : 'bg-red-700 hover:bg-red-800 text-white'
          } shadow`}
        >
          {state.isRunning ? <Pause size={18} /> : <Play size={18} />}
          {state.isRunning ? '暂停运行' : '启动注气'}
        </button>
        <button
          onClick={onReset}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded text-sm font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 transition-all border border-gray-200"
        >
          <RotateCcw size={18} />
          参数重置
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-bold text-gray-600 block mb-2">仿真演进速度: {state.speed}x</label>
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={state.speed}
            onChange={(e) => onSetSpeed(parseFloat(e.target.value))}
            className="w-full accent-red-700 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-gray-600 flex items-center gap-2 mb-2">
            <Thermometer size={14} className="text-yellow-600" />
            地层导热系数: {state.thermalDiffusivity.toFixed(2)}
          </label>
          <input
            type="range"
            min="0.5"
            max="3"
            step="0.05"
            value={state.thermalDiffusivity}
            onChange={(e) => onSetDiffusivity(parseFloat(e.target.value))}
            className="w-full accent-yellow-500 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer"
          />
        </div>

        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex justify-between text-xs font-bold mb-2">
            <span className="text-gray-600">当前注气进度</span>
            <span className="text-red-700 font-mono">{Math.round(state.progress)}%</span>
          </div>
          <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-red-700 to-yellow-500 h-full transition-all duration-300 ease-out" 
              style={{ width: `${state.progress}%` }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FireFloodControlPanel;
