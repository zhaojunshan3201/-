
import React, { useState, useEffect } from 'react';
import { WellVisualizer } from './components/WellVisualizer';
import { WashMode, WellStats } from './types';
import { 
  Play, 
  RotateCcw, 
  Activity, 
  Droplets, 
  Thermometer, 
  Gauge, 
  Info,
  AlertTriangle,
  Zap,
  ArrowDownUp,
  LayoutDashboard
} from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<WashMode>(WashMode.IDLE);
  const [stats, setStats] = useState<WellStats>({
    pumpPressure: 0,
    flowRate: 0,
    temperature: 25,
    debrisLevel: 80,
    casingPressure: 2.1,
  });

  // Simulation logic
  useEffect(() => {
    let interval: any;
    if (mode === WashMode.POSITIVE || mode === WashMode.REVERSE) {
      interval = setInterval(() => {
        setStats(prev => {
          const cleaningRate = mode === WashMode.REVERSE ? 1.5 : 0.8;
          const nextDebris = Math.max(0, prev.debrisLevel - cleaningRate);
          
          return {
            ...prev,
            pumpPressure: mode === WashMode.POSITIVE ? 8.5 : 12.2,
            flowRate: mode === WashMode.POSITIVE ? 25 : 35,
            temperature: Math.min(85, prev.temperature + 0.5),
            debrisLevel: nextDebris,
            casingPressure: mode === WashMode.POSITIVE ? 4.5 : 10.1,
          };
        });
      }, 500);
    } else if (mode === WashMode.IDLE) {
      setStats(prev => ({
        ...prev,
        pumpPressure: 0,
        flowRate: 0,
        temperature: Math.max(25, prev.temperature - 0.2),
      }));
    } else if (mode === WashMode.PRODUCTION) {
      setStats(prev => ({
        ...prev,
        pumpPressure: 0,
        flowRate: 15,
        temperature: 45,
      }));
    }
    return () => clearInterval(interval);
  }, [mode]);

  const resetSimulation = () => {
    setMode(WashMode.IDLE);
    setStats({
      pumpPressure: 0,
      flowRate: 0,
      temperature: 25,
      debrisLevel: 80,
      casingPressure: 2.1,
    });
  };

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-200 p-6 gap-6">
      {/* Header */}
      <header className="flex justify-between items-center bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="bg-sky-500/10 p-3 rounded-xl border border-sky-500/20">
            <Activity className="text-sky-400" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-3">
              油田洗井工艺原理演示
              <span className="text-xs font-medium px-2 py-0.5 bg-slate-800 text-slate-400 rounded-full border border-slate-700 uppercase">Interactive Lab</span>
            </h1>
            <p className="text-sm text-slate-500 font-medium">Digital Simulation of Well Washing Operations & Fluid Dynamics</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setMode(WashMode.PRODUCTION)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all duration-300 ${mode === WashMode.PRODUCTION ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/40 border-amber-500' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 border'}`}
          >
            <LayoutDashboard size={18} /> 正常生产
          </button>
          <button 
            onClick={resetSimulation}
            className="px-5 py-2.5 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-2 transition-all duration-300"
          >
            <RotateCcw size={18} /> 重置实验
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden">
        {/* Visualizer Area */}
        <div className="flex-[2] relative flex flex-col gap-6">
          <div className="flex-1 min-h-0">
            <WellVisualizer mode={mode} debrisLevel={stats.debrisLevel} />
          </div>
          
          {/* Controls Bar */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button 
              onClick={() => setMode(WashMode.POSITIVE)}
              className={`group relative p-6 rounded-2xl border-2 flex flex-col items-start gap-3 transition-all duration-500 overflow-hidden ${mode === WashMode.POSITIVE ? 'bg-sky-950/40 border-sky-500 shadow-2xl shadow-sky-900/20' : 'bg-slate-900 border-slate-800 hover:border-sky-700'}`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${mode === WashMode.POSITIVE ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    <Play size={20} />
                  </div>
                  <span className="text-xl font-black">正洗模式 (Positive)</span>
                </div>
                <ArrowDownUp className={mode === WashMode.POSITIVE ? 'text-sky-400' : 'text-slate-600'} />
              </div>
              <p className="text-sm text-slate-400 font-medium text-left leading-relaxed">
                流体由<span className="text-sky-400 font-bold">油管</span>注入，从<span className="text-sky-200 font-bold">环空</span>返出。
                此方式对地层冲击小，适用于轻度结蜡或脆弱地层。
              </p>
              {mode === WashMode.POSITIVE && <div className="absolute bottom-0 left-0 h-1 bg-sky-500 animate-[shimmer_2s_infinite]" style={{width: '100%'}} />}
            </button>
            
            <button 
              onClick={() => setMode(WashMode.REVERSE)}
              className={`group relative p-6 rounded-2xl border-2 flex flex-col items-start gap-3 transition-all duration-500 overflow-hidden ${mode === WashMode.REVERSE ? 'bg-indigo-950/40 border-indigo-500 shadow-2xl shadow-indigo-900/20' : 'bg-slate-900 border-slate-800 hover:border-indigo-700'}`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${mode === WashMode.REVERSE ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'}`}>
                    <Play size={20} />
                  </div>
                  <span className="text-xl font-black">反洗模式 (Reverse)</span>
                </div>
                <ArrowDownUp className={mode === WashMode.REVERSE ? 'text-indigo-400' : 'text-slate-600'} />
              </div>
              <p className="text-sm text-slate-400 font-medium text-left leading-relaxed">
                流体由<span className="text-indigo-400 font-bold">环空</span>注入，从<span className="text-indigo-200 font-bold">油管</span>返出。
                流速极快，携带沙粒、杂质能力强，效率最高。
              </p>
              {mode === WashMode.REVERSE && <div className="absolute bottom-0 left-0 h-1 bg-indigo-500 animate-[shimmer_2s_infinite]" style={{width: '100%'}} />}
            </button>
          </div>
        </div>

        {/* Sidebar: Dashboard & Info */}
        <div className="flex-1 flex flex-col gap-6">
          {/* Real-time Dashboard */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl">
            <h2 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <Gauge size={16} className="text-sky-400" />
              实时运行监控
            </h2>
            <div className="space-y-6">
              <MetricItem label="当前泵压" value={stats.pumpPressure.toFixed(1)} unit="MPa" icon={<Activity className="text-red-400" />} />
              <MetricItem label="洗井排量" value={stats.flowRate.toFixed(1)} unit="m³/h" icon={<Droplets className="text-sky-400" />} />
              <MetricItem label="出口温度" value={stats.temperature.toFixed(1)} unit="℃" icon={<Thermometer className="text-orange-400" />} />
              <div className="pt-4">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">结蜡/沉积物浓度</span>
                  <span className="text-lg font-black text-amber-500">{stats.debrisLevel.toFixed(0)}%</span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700 p-0.5">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${stats.debrisLevel > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                    style={{width: `${stats.debrisLevel}%`}} 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Educational Content */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl flex-1 overflow-y-auto">
            <div className="flex items-center gap-2 mb-6">
              <Info className="text-sky-400" size={20} />
              <h2 className="font-black text-lg text-white">技术要点 (Tips)</h2>
            </div>
            <div className="space-y-6 text-sm">
              <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <h3 className="text-sky-400 font-black mb-2 flex items-center gap-2 uppercase tracking-tight">
                  <Zap size={14} /> 模式选择策略
                </h3>
                <p className="text-slate-400 leading-relaxed">
                  一般应先采用<span className="text-white font-bold">正洗</span>模式进行初步循环，观察压力稳定后，再切换为效率更高的<span className="text-white font-bold">反洗</span>模式，以彻底清除油管壁上的顽固结蜡。
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-200 mb-1">正洗流程 (Flow)</h4>
                    <p className="text-slate-500">地面泵组 → 井口正注阀门 → 油管内腔 → 井底大循环 → 套管环空 → 返回地面。</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <div>
                    <h4 className="font-bold text-slate-200 mb-1">反洗流程 (Flow)</h4>
                    <p className="text-slate-500">地面泵组 → 井口反注阀门 → 套管环空 → 井底大循环 → 油管内腔 → 返回地面。</p>
                  </div>
                </div>
              </div>

              {stats.debrisLevel > 60 && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex gap-3 animate-pulse">
                  <AlertTriangle className="text-amber-500 shrink-0" size={20} />
                  <p className="text-xs text-amber-200 font-medium leading-relaxed">
                    警报：当前杂质浓度过高，洗井过程中请严密监视泵压变化，防止发生“砂堵”事故。
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      {/* CSS Animations */}
      <style>{`
        @keyframes shimmer {
          0% { left: -100%; width: 0%; }
          50% { left: 0%; width: 100%; }
          100% { left: 100%; width: 0%; }
        }
      `}</style>
    </div>
  );
};

const MetricItem = ({ label, value, unit, icon }: { label: string; value: string; unit: string; icon: React.ReactNode }) => (
  <div className="flex items-center justify-between group">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-slate-700 transition-colors">
        {icon}
      </div>
      <span className="text-sm font-bold text-slate-400">{label}</span>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-black text-white font-mono">{value}</span>
      <span className="text-[10px] font-bold text-slate-600 uppercase">{unit}</span>
    </div>
  </div>
);

export default App;
