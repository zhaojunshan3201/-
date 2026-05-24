
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Flame, Activity, ShieldCheck, Gauge, Thermometer, Database } from 'lucide-react';
import ReservoirAnimation from './components/ReservoirAnimation';
import TemperatureProfile from './components/TemperatureProfile';
import ControlPanel from './components/ControlPanel';
import ZoneCard from './components/ZoneCard';
import ProductionChart from './components/ProductionChart';
import { ZONES, INITIAL_PRODUCTION_DATA } from './constants';
import { SimulationState, ProductionPoint } from './types';

const App: React.FC = () => {
  const [state, setState] = useState<SimulationState>({
    progress: 0,
    isRunning: false,
    speed: 1,
    temperature: 30,
    oilRecovery: 0,
    airInjectionRate: 5000,
    thermalDiffusivity: 1.0,
  });

  const [productionData, setProductionData] = useState<ProductionPoint[]>(INITIAL_PRODUCTION_DATA);
  const [activeZoneIndex, setActiveZoneIndex] = useState(0);
  const [displayPressure, setDisplayPressure] = useState(12.55);
  const [displayPeakTemp, setDisplayPeakTemp] = useState(400);

  const timerRef = useRef<number | null>(null);

  const updateSimulation = useCallback(() => {
    setState(prev => {
      if (!prev.isRunning) return prev;
      
      const newProgress = Math.min(100, prev.progress + (0.1 * prev.speed));
      
      let newOilRate = 10;
      if (newProgress > 20 && newProgress < 85) {
        newOilRate = 10 + (newProgress - 20) * 1.5;
      } else if (newProgress >= 85) {
        newOilRate = Math.max(5, 107.5 - (newProgress - 85) * 15);
      }

      const zoneIdx = Math.floor((newProgress / 100) * ZONES.length);
      if (zoneIdx !== activeZoneIndex) {
        setActiveZoneIndex(Math.min(zoneIdx, ZONES.length - 1));
      }

      if (Math.floor(newProgress * 10) % 5 === 0) {
         setProductionData(history => {
            const last = history[history.length - 1];
            const newTime = last.time + 1;
            const newCumulative = last.cumulativeOil + (newOilRate / 10);
            return [...history, { time: newTime, oilRate: newOilRate, cumulativeOil: newCumulative, temperature: 400 + newProgress * 3 }].slice(-50);
         });
      }

      // Update header dynamic values
      // Pressure slightly fluctuates and increases with progress
      const basePressure = 12.5 + (newProgress / 100) * 1.8;
      const noise = (Math.random() - 0.5) * 0.05;
      setDisplayPressure(parseFloat((basePressure + noise).toFixed(2)));
      
      // Peak Temp matches core combustion temperature
      setDisplayPeakTemp(Math.round(400 + newProgress * 3));

      return {
        ...prev,
        progress: newProgress,
        isRunning: newProgress < 100,
      };
    });
  }, [state.speed, activeZoneIndex]);

  useEffect(() => {
    if (state.isRunning) {
      timerRef.current = window.setInterval(updateSimulation, 50);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state.isRunning, updateSimulation]);

  const handleToggle = () => setState(s => ({ ...s, isRunning: !s.isRunning }));
  const handleReset = () => {
    setState({
      progress: 0,
      isRunning: false,
      speed: 1,
      temperature: 30,
      oilRecovery: 0,
      airInjectionRate: 5000,
      thermalDiffusivity: 1.0,
    });
    setProductionData(INITIAL_PRODUCTION_DATA);
    setActiveZoneIndex(0);
    setDisplayPressure(12.55);
    setDisplayPeakTemp(400);
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-slate-100 flex flex-col font-sans">
      {/* CNPC Standard Header */}
      <header className="border-b-4 border-[#FFD100] bg-[#E60012] shadow-2xl z-50">
        <div className="max-w-screen-2xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="relative w-12 h-12 flex items-center justify-center bg-white rounded-full border-2 border-[#FFD100]">
              <div className="w-10 h-10 bg-[#E60012] clip-path-petal flex items-center justify-center rounded-full">
                <Flame className="text-white" size={24} />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-white">火驱油藏物理仿真平台</h1>
              <p className="text-[11px] text-white/80 font-bold uppercase tracking-[0.2em]">CNPC FireFlooding Simulation v2.5</p>
            </div>
          </div>
          
          <div className="hidden lg:flex items-center gap-10">
            <div className="flex flex-col items-end border-r border-white/20 pr-6">
              <div className="flex items-center gap-1.5 text-white/70">
                <Gauge size={14} />
                <span className="text-[10px] font-bold uppercase">注气压力 (MPa)</span>
              </div>
              <span className="text-lg font-mono text-white min-w-[70px] text-right">
                {state.isRunning ? displayPressure.toFixed(2) : (state.progress > 0 ? displayPressure.toFixed(2) : '12.55')}
              </span>
            </div>
            <div className="flex flex-col items-end border-r border-white/20 pr-6">
              <div className="flex items-center gap-1.5 text-white/70">
                <Thermometer size={14} />
                <span className="text-[10px] font-bold uppercase">前缘最高温</span>
              </div>
              <span className="text-lg font-mono text-white min-w-[70px] text-right">
                {state.isRunning ? `${displayPeakTemp}.0` : (state.progress > 0 ? `${displayPeakTemp}.0` : '400.0')}
              </span>
            </div>
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1.5 text-white/70">
                <ShieldCheck size={14} />
                <span className="text-[10px] font-bold uppercase">工况安全等级</span>
              </div>
              <span className="text-lg font-bold text-[#FFD100]">甲级安全</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-screen-2xl mx-auto w-full p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-9 space-y-8">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-2xl font-bold flex items-center gap-3 text-white">
              <Database size={24} className="text-[#E60012]" />
              储层多相流动态模拟
            </h2>
            <div className="flex items-center gap-3 bg-[#1a1a1a] border border-[#333] px-4 py-2 rounded shadow-inner text-xs font-bold text-[#FFD100]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E60012] animate-ping" />
              实时高性能计算引擎在线
            </div>
          </div>

          <div className="space-y-6">
            <ReservoirAnimation progress={state.progress} thermalDiffusivity={state.thermalDiffusivity} />
            <TemperatureProfile progress={state.progress} thermalDiffusivity={state.thermalDiffusivity} />
          </div>

          <ProductionChart data={productionData} />

          <section className="space-y-6 pt-6 border-t border-white/10">
            <div className="flex items-center gap-3 text-white mb-2">
              <div className="w-1.5 h-6 bg-[#E60012]" />
              <h3 className="text-base font-bold uppercase tracking-widest">地层物理化学分区技术解析</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {ZONES.map((zone, idx) => (
                <ZoneCard 
                  key={zone.id} 
                  zone={zone} 
                  isActive={idx === activeZoneIndex && state.progress > 0} 
                />
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-3 space-y-8">
          <ControlPanel 
            state={state} 
            onToggle={handleToggle} 
            onReset={handleReset} 
            onSetSpeed={(s) => setState(prev => ({ ...prev, speed: s }))}
            onSetDiffusivity={(d) => setState(prev => ({ ...prev, thermalDiffusivity: d }))}
          />

          <div className="bg-[#1a1a1a] p-8 rounded-sm border-t-4 border-[#E60012] shadow-2xl space-y-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-bold text-white text-lg">生产关键指标 (KPI)</h3>
              <Activity size={20} className="text-[#E60012]" />
            </div>

            <div className="space-y-8">
              <div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">当前累计采油量</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-black font-mono text-[#FFD100]">{(productionData[productionData.length-1].cumulativeOil).toFixed(2)}</span>
                  <span className="text-xs text-gray-400 font-bold">10⁴ m³</span>
                </div>
              </div>

              <div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">注采比 (I/P Ratio)</p>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold font-mono text-white">1.24</span>
                  <span className="text-xs text-gray-400 font-bold">m³/m³</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-end mb-3">
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">预测采收率 (Recovery)</p>
                  <span className="text-2xl font-bold font-mono text-[#E60012]">45.8%</span>
                </div>
                <div className="h-3 w-full bg-[#333] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#E60012] to-[#FFD100] transition-all duration-1000" 
                    style={{ width: '45.8%' }} 
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-black/30 border-l-2 border-[#FFD100]">
              <p className="text-[11px] text-gray-400 leading-relaxed font-medium">
                当前燃烧状态评价：<span className="text-green-400">稳定</span>。前缘波及效率符合预期，建议维持注气强度。
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 px-10 border-t border-white/10 bg-[#0a0a0a] text-[11px] text-gray-500 flex justify-between items-center font-bold uppercase tracking-widest">
        <div className="flex items-center gap-4">
          <span className="bg-[#E60012] text-white px-2 py-0.5 rounded">CNPC</span>
          <span>火驱数字仿真平台 v2.5.0</span>
        </div>
        <div className="flex gap-8 items-center">
          <span className="hover:text-white cursor-pointer transition-colors">技术文档</span>
          <span className="hover:text-white cursor-pointer transition-colors">安全规程</span>
          <span className="text-gray-700">|</span>
          <span>© 2025 中国石油天然气股份有限公司</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
