
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Activity, Beaker, Play, Pause, RotateCcw, Settings, Database, TrendingUp, Info, Droplets, Waves } from 'lucide-react';
import ReservoirMap from './components/ReservoirMap';
import Dashboard from './components/Dashboard';
import { INITIAL_WELLS, INITIAL_HISTORY } from './constants';
import { SimulationState, ProductionData } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<SimulationState>({
    wells: INITIAL_WELLS,
    currentDay: 30,
    history: INITIAL_HISTORY,
    isSimulating: false,
    globalInjectionMultiplier: 1.0,
  });

  const [viscosity, setViscosity] = useState(800); // mPa.s

  const runSimulationStep = useCallback(() => {
    setState(prev => {
      const last = prev.history[prev.history.length - 1];
      const newDay = prev.currentDay + 1;
      
      const injectionTotal = prev.wells.reduce((sum, w) => sum + (w.type === 'INJECTOR' ? w.rate : 0), 0) * prev.globalInjectionMultiplier;
      const productionTotal = prev.wells.reduce((sum, w) => sum + (w.type === 'PRODUCER' ? w.rate : 0), 0);
      const vrr = injectionTotal / (productionTotal || 1);
      
      // 稠油物理：由于指进现象，含水上升极快
      // 粘度越高，流度比越差，指进越严重
      const fingerEffect = (viscosity / 200) * 0.08;
      const waterCutRise = (0.04 + fingerEffect) * prev.globalInjectionMultiplier;
      const newWaterCut = Math.min(99.5, last.waterCut + waterCutRise);
      
      // 油产率随指进加剧而迅速下降
      const oilDecline = 0.01 + (viscosity / 15000);
      const newOilRate = Math.max(2, last.oilRate * (1 - oilDecline));
      
      const newWaterRate = (newOilRate / (1 - newWaterCut/100)) - newOilRate;
      const newPressure = Math.max(10, last.reservoirPressure + (vrr - 1.15) * 0.1);

      const newData: ProductionData = {
        time: newDay,
        oilRate: newOilRate,
        waterRate: newWaterRate,
        injectionRate: injectionTotal,
        reservoirPressure: newPressure,
        waterCut: newWaterCut
      };

      return {
        ...prev,
        currentDay: newDay,
        history: [...prev.history, newData].slice(-100),
      };
    });
  }, [viscosity]);

  useEffect(() => {
    let interval: number;
    if (state.isSimulating) {
      interval = window.setInterval(runSimulationStep, 200);
    }
    return () => clearInterval(interval);
  }, [state.isSimulating, runSimulationStep]);

  // 计算当前的指进程度 (0-100)
  const currentFingeringIndex = Math.min(100, (viscosity / 2000) * 40 + (state.history[state.history.length-1].waterCut * 0.6));

  return (
    <div className="flex h-screen w-full bg-[#050403] text-slate-200 overflow-hidden font-sans">
      {/* 侧边导航 */}
      <aside className="w-16 flex flex-col items-center py-6 bg-slate-950 border-r border-slate-900 gap-8">
        <div className="p-3 bg-amber-700 rounded-xl shadow-lg shadow-amber-900/20">
          <Droplets className="w-6 h-6 text-white" />
        </div>
        <nav className="flex flex-col gap-6">
          <div className="p-2 text-amber-500 cursor-pointer bg-slate-900 rounded-lg"><Activity className="w-6 h-6" /></div>
          <div className="p-2 text-slate-600 cursor-pointer hover:bg-slate-900 rounded-lg transition-colors"><TrendingUp className="w-6 h-6" /></div>
          <div className="p-2 text-slate-600 cursor-pointer hover:bg-slate-900 rounded-lg transition-colors"><Beaker className="w-6 h-6" /></div>
        </nav>
      </aside>

      {/* 主界面 */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-slate-900 flex items-center justify-between px-8 bg-slate-950/80 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-amber-500 to-yellow-200">
              稠油注水·粘性指进演化模拟系统
            </h1>
            <span className="px-2 py-0.5 rounded bg-amber-900/30 text-[10px] text-amber-400 uppercase tracking-widest border border-amber-700/30 font-mono">Viscous Fingering Analysis</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">指进发育指数:</span>
              <div className="w-32 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 to-amber-500 transition-all duration-300" 
                  style={{ width: `${currentFingeringIndex}%` }}
                ></div>
              </div>
              <span className="text-xs font-mono text-amber-500 w-8">{currentFingeringIndex.toFixed(0)}%</span>
            </div>
            <div className="h-6 w-px bg-slate-800"></div>
            <button className="p-2 text-slate-500 hover:text-white transition-colors"><Settings className="w-5 h-5" /></button>
          </div>
        </header>

        <div className="flex-1 p-6 grid grid-cols-12 gap-6 overflow-hidden">
          {/* 左侧：油藏地图与粘度控制 */}
          <section className="col-span-7 flex flex-col gap-6 overflow-hidden">
            <div className="flex-1 min-h-0 flex flex-col bg-slate-950 rounded-2xl border border-slate-900 overflow-hidden relative shadow-2xl">
              <div className="p-4 border-b border-slate-900 flex items-center justify-between bg-black/40">
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-blue-400" />
                  <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">粘性指进动态追踪 (Finger Propagation)</h2>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-3 px-3 py-1 bg-slate-900 rounded-lg border border-slate-800">
                      <span className="text-[10px] text-slate-500">原油粘度 (mPa·s):</span>
                      <input 
                        type="range" min="100" max="5000" step="100" 
                        value={viscosity}
                        onChange={(e) => setViscosity(parseInt(e.target.value))}
                        className="w-24 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="text-xs font-mono text-amber-500 w-10">{viscosity}</span>
                   </div>
                  <button 
                    onClick={() => setState(s => ({...s, isSimulating: !s.isSimulating}))}
                    className={`flex items-center gap-2 px-5 py-1.5 rounded-full text-xs font-bold transition-all ${state.isSimulating ? 'bg-amber-600/10 text-amber-500 border border-amber-500/50' : 'bg-amber-600 text-black shadow-lg shadow-amber-600/20'}`}
                  >
                    {state.isSimulating ? <><Pause className="w-3 h-3 fill-current" /> 停止演化</> : <><Play className="w-3 h-3 fill-current" /> 开始演化</>}
                  </button>
                  <button onClick={() => setState(s => ({...s, currentDay: 30, history: INITIAL_HISTORY, isSimulating: false}))} className="p-2 hover:bg-slate-900 rounded-lg text-slate-600"><RotateCcw className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="flex-1 p-4">
                <ReservoirMap 
                  wells={state.wells} 
                  currentDay={state.currentDay} 
                  injectionMultiplier={state.globalInjectionMultiplier}
                  viscosity={viscosity}
                />
              </div>
            </div>
          </section>

          {/* 右侧：生产指标与指进分析图表 */}
          <section className="col-span-5 flex flex-col gap-6 overflow-hidden">
            <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
               <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">当前生产天数</p>
                  <p className="text-3xl font-mono font-bold text-white">{state.currentDay} <span className="text-sm font-normal text-slate-500">Day</span></p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-amber-500 uppercase font-bold mb-1">流度比 (M)</p>
                  <p className="text-3xl font-mono font-bold text-amber-500">{(viscosity / 50).toFixed(1)}</p>
                </div>
              </div>
              <Dashboard data={state.history} />
              
              {/* 指进演化阶段分析卡片 */}
              <div className="mt-6 p-5 bg-gradient-to-br from-slate-900 to-black rounded-2xl border border-slate-800 shadow-xl">
                 <h3 className="text-xs font-bold text-slate-300 mb-4 flex items-center gap-2">
                   <Info className="w-4 h-4 text-amber-500" />
                   指进发育阶段评估 (Stage Assessment)
                 </h3>
                 <div className="space-y-4">
                    <div className={`p-3 rounded-lg border ${currentFingeringIndex < 30 ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-slate-800/50 border-slate-700 opacity-50'}`}>
                      <h4 className="text-xs font-bold text-emerald-400">1. 均匀推进期</h4>
                      <p className="text-[10px] text-slate-400 mt-1">注入水受毛管力控制，前缘相对平整。含水上升缓慢。</p>
                    </div>
                    <div className={`p-3 rounded-lg border ${currentFingeringIndex >= 30 && currentFingeringIndex < 70 ? 'bg-amber-500/10 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'bg-slate-800/50 border-slate-700 opacity-50'}`}>
                      <h4 className="text-xs font-bold text-amber-500">2. 指进形成期</h4>
                      <p className="text-[10px] text-slate-400 mt-1">流度比失调导致扰动放大，水相开始沿高渗或优势通道突破。</p>
                    </div>
                    <div className={`p-3 rounded-lg border ${currentFingeringIndex >= 70 ? 'bg-red-500/10 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]' : 'bg-slate-800/50 border-slate-700 opacity-50'}`}>
                      <h4 className="text-xs font-bold text-red-500">3. 恶性突破期</h4>
                      <p className="text-[10px] text-slate-400 mt-1">大孔道形成，注水沿指进流道无效循环。含水陡增，产油锐减。</p>
                    </div>
                 </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;
