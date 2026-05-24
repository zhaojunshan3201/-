
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SimulationPhase, ReservoirState } from './types';
import ReservoirVisual from './components/ReservoirVisual';
import StatsPanel from './components/StatsPanel';
import ControlPanel from './components/ControlPanel';
import Charts from './components/Charts';
import { Fuel, Info, BookOpen, LayoutDashboard, ShieldCheck } from 'lucide-react';

const INITIAL_STATE: ReservoirState = {
  temperature: 65,
  pressure: 8.5,
  oilViscosity: 50000,
  productionRate: 0,
  cumulativeOil: 0,
  cycleCount: 0
};

const App: React.FC = () => {
  const [phase, setPhase] = useState<SimulationPhase>(SimulationPhase.IDLE);
  const [stats, setStats] = useState<ReservoirState>(INITIAL_STATE);
  const [history, setHistory] = useState<any[]>([]);
  const [timer, setTimer] = useState(0);
  const [soakTicks, setSoakTicks] = useState(0);
  const [simulationSpeed, setSimulationSpeed] = useState(1.0);

  const calculateViscosity = (temp: number) => {
    const v = 50000 * Math.exp(-0.035 * (temp - 65));
    return Math.max(v, 15);
  };

  // 核心仿真引擎：引入多轮次衰减逻辑
  const updateSimulation = useCallback(() => {
    setStats(prev => {
      let next = { ...prev };
      
      // 多轮次衰减因子：每增加一轮，能量补充效率下降 5%，基础压力释放更快
      const cycleEfficiency = Math.max(1 - (prev.cycleCount * 0.05), 0.6);
      const depletionFactor = 1 + (prev.cumulativeOil / 1000); // 随累产增加，压力下降趋势加剧

      switch (phase) {
        case SimulationPhase.INJECTION:
          // 注汽：压力回升，但受多轮次影响，回升上限和速度略微下降
          next.temperature = Math.min(next.temperature + (5 * cycleEfficiency), 320);
          next.pressure = Math.min(next.pressure + (0.3 * cycleEfficiency), 18 - (prev.cycleCount * 0.5));
          break;
        case SimulationPhase.SOAKING:
          // 焖井：压力微降，温度由于向远端扩散而缓慢下降
          next.temperature = Math.max(next.temperature - 0.5, 250); 
          next.pressure = Math.max(next.pressure - 0.05, 10);
          setSoakTicks(s => s + 1);
          break;
        case SimulationPhase.PRODUCTION:
          // 采油：压力和温度下降
          next.temperature = Math.max(next.temperature - 0.8, 65);
          // 压力下降受采出量影响（压降速度随累产增加）
          next.pressure = Math.max(next.pressure - (0.12 * depletionFactor), 4.5);
          
          // 产能计算：受粘度、压力差及多轮次含水上升的影响（简化为效率下降）
          const prodPower = (220000 / next.oilViscosity) * (next.pressure / 8) * cycleEfficiency;
          next.productionRate = Math.max(prodPower, 0);
          next.cumulativeOil += next.productionRate / 24;
          break;
        default:
          next.productionRate = 0;
      }

      next.oilViscosity = calculateViscosity(next.temperature);
      return next;
    });

    setTimer(t => t + 1);
  }, [phase]);

  const currentProgress = useMemo(() => {
    switch (phase) {
      case SimulationPhase.INJECTION:
        // 以压力或温度到达上限为进度参考
        const tRange = 320 - 65;
        const tCurrent = Math.max(stats.temperature - 65, 0);
        return Math.min(Math.round((tCurrent / tRange) * 100), 100);
      case SimulationPhase.SOAKING:
        return Math.min(Math.round((soakTicks / 60) * 100), 100);
      case SimulationPhase.PRODUCTION:
        // 采油阶段直到压力降至基础水平
        const pRange = 12 - 5;
        const pCurrent = Math.max(stats.pressure - 5, 0);
        return Math.min(Math.round((1 - pCurrent / pRange) * 100), 100);
      default:
        return 0;
    }
  }, [phase, stats.temperature, stats.pressure, soakTicks]);

  useEffect(() => {
    const baseInterval = 500;
    const intervalTime = baseInterval / simulationSpeed;
    const interval = setInterval(() => {
      updateSimulation();
    }, intervalTime);
    return () => clearInterval(interval);
  }, [updateSimulation, simulationSpeed]);

  useEffect(() => {
    setHistory(prev => [...prev, { ...stats, time: timer }].slice(-100)); // 延长历史记录以观察锯齿波形
  }, [stats, timer]);

  const handlePhaseChange = (newPhase: SimulationPhase) => {
    if (newPhase === SimulationPhase.INJECTION && (phase === SimulationPhase.IDLE || phase === SimulationPhase.PRODUCTION)) {
      setStats(prev => ({ ...prev, cycleCount: prev.cycleCount + 1 }));
    }
    if (newPhase === SimulationPhase.SOAKING) {
      setSoakTicks(0);
    }
    setPhase(newPhase);
  };

  const resetAll = () => {
    setPhase(SimulationPhase.IDLE);
    setStats(INITIAL_STATE);
    setHistory([]);
    setTimer(0);
    setSoakTicks(0);
    setSimulationSpeed(1.0);
  };

  return (
    <div className="min-h-screen pb-12 space-y-6 max-w-7xl mx-auto">
      {/* CNPC Standard Header */}
      <header className="bg-[#D7000F] text-white p-4 shadow-2xl flex items-center justify-between border-b-4 border-[#FDC400]">
        <div className="flex items-center space-x-4">
          <div className="bg-white p-1 rounded-sm shadow-inner">
             <div className="w-8 h-8 flex items-center justify-center bg-[#D7000F] rounded-sm transform rotate-45 border border-[#FDC400]/30">
                <Fuel size={16} className="text-[#FDC400] -rotate-45" />
             </div>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">中国石油稠油蒸汽吞吐仿真系统</h1>
            <div className="flex items-center text-[10px] opacity-80 space-x-2">
               <ShieldCheck size={12} />
               <span>CNPC 勘探开发生产技术演示版 2025 | 多轮次衰减分析模式</span>
            </div>
          </div>
        </div>
        
        <div className="hidden md:flex items-center space-x-6">
          <div className="flex flex-col items-end">
             <span className="text-[10px] uppercase opacity-70">Multi-Cycle Simulation</span>
             <span className="text-sm font-bold text-[#FDC400]">轮次：{stats.cycleCount} | 状态正常</span>
          </div>
          <div className="h-8 w-[1px] bg-white/20"></div>
          <div className="bg-white/10 px-3 py-1 rounded border border-white/20">
             <span className="text-xs font-mono">Speed: {simulationSpeed.toFixed(1)}x</span>
          </div>
        </div>
      </header>

      <div className="px-4 lg:px-8 space-y-6">
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <ReservoirVisual phase={phase} temp={stats.temperature} pressure={stats.pressure} />
            
            <div className="space-y-4">
               <h3 className="flex items-center space-x-2 text-lg font-bold text-white border-l-4 border-[#D7000F] pl-3">
                 <BookOpen size={20} className="text-[#D7000F]" />
                 <span>生产运行参数实时监测</span>
               </h3>
               <StatsPanel state={stats} phase={phase} />
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-4">
               <h3 className="flex items-center space-x-2 text-lg font-bold text-white border-l-4 border-[#FDC400] pl-3">
                 <LayoutDashboard size={20} className="text-[#FDC400]" />
                 <span>吞吐控制台 / Multi-Round Control</span>
               </h3>
               <ControlPanel 
                  phase={phase} 
                  progress={currentProgress}
                  simulationSpeed={simulationSpeed}
                  onPhaseChange={handlePhaseChange} 
                  onSpeedChange={setSimulationSpeed}
                  onReset={resetAll} 
               />
               <div className="p-4 bg-slate-900 border border-slate-700/50 rounded-lg text-xs text-slate-400 leading-relaxed shadow-inner">
                  <p className="font-bold mb-2 text-[#FDC400] flex items-center gap-1">
                    <Info size={14} /> 多轮次开发提示
                  </p>
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>随着吞吐轮次增加，<strong>地层能量衰减</strong>加速，注汽周期需适当延长。</li>
                    <li><strong>油汽比 (OSR)</strong> 会随轮次增加而下降，属于热采后期正常物理现象。</li>
                    <li>观察历史曲线中的<strong>锯齿状压力波</strong>，波峰高度反映了地层吞吐能力。</li>
                  </ul>
               </div>
            </div>

            <div className="glass-panel p-6 rounded-lg space-y-5 border-t-4 border-[#D7000F]">
              <h3 className="text-md font-bold text-slate-100 flex items-center space-x-2 border-b border-slate-700 pb-3">
                <Fuel className="text-[#FDC400]" size={18} />
                <span>工艺阶段技术标准</span>
              </h3>
              <div className="space-y-4 text-xs">
                <div className="p-2 rounded bg-slate-950/50 border border-slate-800">
                  <p className="text-[#FDC400] font-bold mb-1">注汽强度 (Injection Intensity)</p>
                  <p className="text-slate-400">目前推荐注汽压力：15-18 MPa。过高压力可能导致盖层损坏。</p>
                </div>
                <div className="p-2 rounded bg-slate-950/50 border border-slate-800">
                  <p className="text-[#D7000F] font-bold mb-1">产油效率 (OSR)</p>
                  <p className="text-slate-400">第一轮产油效率最高。后期需关注含水率上升带来的成本压力。</p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <section className="space-y-4 pt-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center space-x-2 text-white">
              <TrendingUpIcon className="text-[#D7000F]" />
              <span>多轮次生产动态分析图 (历史长度：100 步长)</span>
            </h3>
            <div className="flex items-center space-x-4 text-[10px] font-bold text-slate-500">
               <span className="flex items-center gap-1"><div className="w-2 h-2 bg-[#D7000F] rounded-full"></div> 温度</span>
               <span className="flex items-center gap-1"><div className="w-2 h-2 bg-[#FDC400] rounded-full"></div> 压力</span>
               <span className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> 累产</span>
            </div>
          </div>
          <Charts data={history} />
        </section>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-slate-500 text-[10px] border-t border-slate-900 mt-8">
        <p>© 2025 中国石油勘探开发研究院 | 热力采油仿真研究室</p>
        <p className="mt-1">仿真核心算法：CNPC-Thermal-Model-V4.0</p>
      </footer>
    </div>
  );
};

const TrendingUpIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
    <polyline points="17 6 23 6 23 12"></polyline>
  </svg>
);

export default App;
