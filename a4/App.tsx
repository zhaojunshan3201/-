
import React, { useState, useCallback } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { SimulationParams, SimulationState, MetricPoint } from './types';
import { ReservoirCanvas } from './components/ReservoirCanvas';

const App: React.FC = () => {
  const [params, setParams] = useState<SimulationParams>({
    viscosity: 500,
    initialVoidage: 0.15,
    injectionRate: 5,
    porosity: 0.25,
    permeability: 200,
    waterViscosity: 1
  });

  const [state, setState] = useState<SimulationState>(SimulationState.IDLE);
  const [metricsHistory, setMetricsHistory] = useState<MetricPoint[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<Omit<MetricPoint, 'time'>>({
    pressure: 85,
    oilRecovery: 0,
    waterCut: 0,
    voidage: 15
  });
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  const handleMetricsUpdate = useCallback((pressure: number, recovery: number, waterCut: number, voidage: number) => {
    setCurrentMetrics({ pressure, oilRecovery: recovery, waterCut, voidage });
    setMetricsHistory(prev => {
      const next = [...prev, { 
        time: prev.length, 
        pressure, 
        oilRecovery: recovery, 
        waterCut, 
        voidage 
      }];
      if (next.length > 100) return next.slice(1);
      return next;
    });
  }, []);

  const handleReset = () => {
    setState(SimulationState.IDLE);
    setMetricsHistory([]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-800 p-6 rounded-2xl border border-slate-700">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
            稠油藏亏空块注水开发原理演示
          </h1>
          <p className="text-slate-400 mt-1">Heavy Oil Reservoir Waterflooding in Depleted Blocks</p>
        </div>
        <div className="flex gap-3">
          {state === SimulationState.RUNNING ? (
            <button 
              onClick={() => setState(SimulationState.PAUSED)}
              className="px-6 py-2 bg-yellow-600 hover:bg-yellow-500 rounded-lg font-semibold transition"
            >
              暂停 (Pause)
            </button>
          ) : (
            <button 
              onClick={() => setState(SimulationState.RUNNING)}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-semibold transition"
            >
              开始 (Start)
            </button>
          )}
          <button 
            onClick={handleReset}
            className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-semibold transition"
          >
            重置 (Reset)
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Simulation & Controls */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <ReservoirCanvas 
            params={params} 
            state={state} 
            onMetricsUpdate={handleMetricsUpdate} 
          />

          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="text-blue-400">⚙️</span> 基础参数 (Basic Parameters)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
              <div className="space-y-4">
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-slate-300">稠油粘度 (Viscosity): {params.viscosity} mPa·s</span>
                  </div>
                  <input 
                    type="range" min="10" max="2000" step="10"
                    value={params.viscosity}
                    onChange={(e) => setParams(p => ({ ...p, viscosity: Number(e.target.value) }))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </label>
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-slate-300">初始亏空度 (Initial Voidage): {Math.round(params.initialVoidage * 100)}%</span>
                  </div>
                  <input 
                    type="range" min="0" max="0.5" step="0.01"
                    value={params.initialVoidage}
                    onChange={(e) => setParams(p => ({ ...p, initialVoidage: Number(e.target.value) }))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </label>
              </div>
              <div className="space-y-4">
                <label className="block">
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-slate-300">注入速度 (Injection Rate): {params.injectionRate}</span>
                  </div>
                  <input 
                    type="range" min="1" max="20" step="1"
                    value={params.injectionRate}
                    onChange={(e) => setParams(p => ({ ...p, injectionRate: Number(e.target.value) }))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </label>
                <div className="p-4 bg-slate-900 rounded-lg border border-slate-700">
                  <p className="text-xs text-slate-400">
                    <span className="text-yellow-500 font-bold">提示:</span> 稠油粘度越高，水油流度比越差，越容易发生“水指进”。注水初期需先填补亏空空间，地层压力才会缓慢回升。
                  </p>
                </div>
              </div>
            </div>

            {/* Advanced Settings Collapsible */}
            <div className="border-t border-slate-700 pt-4">
              <button 
                onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                className="flex items-center justify-between w-full text-left text-slate-300 hover:text-white transition group"
              >
                <span className="text-sm font-semibold flex items-center gap-2">
                  <span className={`transition-transform duration-200 ${isAdvancedOpen ? 'rotate-90' : ''}`}>▶</span>
                  高级设置 (Advanced Settings)
                </span>
                <span className="text-xs opacity-50 group-hover:opacity-100">调整渗透率与流体性质</span>
              </button>
              
              {isAdvancedOpen && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6 animate-fade-in">
                  <div className="space-y-4">
                    <label className="block">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-slate-300">地层渗透率 (Permeability): {params.permeability} mD</span>
                      </div>
                      <input 
                        type="range" min="10" max="2000" step="10"
                        value={params.permeability}
                        onChange={(e) => setParams(p => ({ ...p, permeability: Number(e.target.value) }))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </label>
                  </div>
                  <div className="space-y-4">
                    <label className="block">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-slate-300">注入水粘度 (Water Viscosity): {params.waterViscosity} mPa·s</span>
                      </div>
                      <input 
                        type="range" min="0.5" max="10" step="0.5"
                        value={params.waterViscosity}
                        onChange={(e) => setParams(p => ({ ...p, waterViscosity: Number(e.target.value) }))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Metrics */}
        <div className="flex flex-col gap-6">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 flex-1">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="text-emerald-400">📊</span> 实时动态 (Metrics)
            </h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="p-3 bg-slate-900 rounded-lg text-center border border-slate-700">
                <div className="text-xs text-slate-400 uppercase">地层压力 (MPa)</div>
                <div className="text-2xl font-bold text-blue-400">{currentMetrics.pressure.toFixed(1)}</div>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg text-center border border-slate-700">
                <div className="text-xs text-slate-400 uppercase">采收率 (RF %)</div>
                <div className="text-2xl font-bold text-emerald-400">{currentMetrics.oilRecovery.toFixed(1)}%</div>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg text-center border border-slate-700">
                <div className="text-xs text-slate-400 uppercase">综合含水 (Water Cut)</div>
                <div className="text-2xl font-bold text-cyan-400">{currentMetrics.waterCut.toFixed(1)}%</div>
              </div>
              <div className="p-3 bg-slate-900 rounded-lg text-center border border-slate-700">
                <div className="text-xs text-slate-400 uppercase">当前亏空度 (Voidage)</div>
                <div className="text-2xl font-bold text-slate-400">{currentMetrics.voidage.toFixed(1)}%</div>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metricsHistory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="time" hide />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                  <Legend verticalAlign="top" iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                  <Line type="monotone" dataKey="pressure" stroke="#3b82f6" strokeWidth={2} dot={false} name="压力" />
                  <Line type="monotone" dataKey="oilRecovery" stroke="#10b981" strokeWidth={2} dot={false} name="采收率" />
                  <Line type="monotone" dataKey="waterCut" stroke="#22d3ee" strokeWidth={2} dot={false} name="含水" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <footer className="text-center text-slate-500 text-sm mt-8">
        <p>基于达西定律与流体动力学简化模型的实时仿真演示</p>
        <p className="mt-1">© 2024 Heavy Oil Engineering Visualization Tools</p>
      </footer>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
