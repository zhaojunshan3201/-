
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Play, 
  Square, 
  Settings2, 
  Zap, 
  Info, 
  TrendingUp,
  Activity,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  RefreshCw,
  Box,
  Layers,
  Terminal
} from 'lucide-react';
import WellSchematic from './components/WellSchematic';
import DynamometerCard from './components/DynamometerCard';
import { StrokePhase, SimulationState, DynamometerDataPoint } from './types';

const App: React.FC = () => {
  const initialState: SimulationState = {
    isRunning: false,
    phase: StrokePhase.IDLE,
    position: 0,
    speed: 1, 
    strokeLength: 4.5,
    isTaggingEnabled: false,
    lastTagTime: null,
    efficiency: 100, // 重置为完美状态
    scalingLevel: 0, // 重置为无垢状态
  };

  const [state, setState] = useState<SimulationState>(initialState);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshStep, setRefreshStep] = useState('');
  const [dynoData, setDynoData] = useState<DynamometerDataPoint[]>([]);
  const [isTaggingTriggered, setIsTaggingTriggered] = useState(false);

  const requestRef = useRef<number | undefined>(undefined);
  const startTimeRef = useRef<number | undefined>(undefined);

  const generateDynoData = useCallback(() => {
    const points: DynamometerDataPoint[] = [];
    const eff = state.efficiency / 100;
    
    // 模拟示功图生成
    for (let i = 0; i <= 50; i++) {
      const displacement = i * 2;
      let load = 75 * eff + (Math.random() * 1.5); 
      if (i < 5) load = 40 + i * 7; 
      points.push({ displacement, load });
    }
    
    for (let i = 50; i >= 0; i--) {
      const displacement = i * 2;
      let load = 30 * eff + (Math.random() * 1.5);
      
      if (state.isTaggingEnabled && i === 0) {
        load = 120; // 碰撞载荷尖峰
      } else if (i > 45) {
        load = 60 - (50 - i) * 6; 
      }
      
      points.push({ displacement, load });
    }
    setDynoData(points);
  }, [state.isTaggingEnabled, state.efficiency]);

  useEffect(() => {
    generateDynoData();
  }, [generateDynoData]);

  // 模拟生产变化逻辑
  useEffect(() => {
    if (!state.isRunning || isRefreshing) return;

    const interval = setInterval(() => {
      setState(prev => {
        if (prev.isTaggingEnabled) {
          // 碰泵清理效果：结垢下降，泵效上升
          return {
            ...prev,
            scalingLevel: Math.max(0, prev.scalingLevel - 2.5),
            efficiency: Math.min(100, prev.efficiency + 0.5)
          };
        } else {
          // 常规生产：结垢缓慢增加，泵效下降
          return {
            ...prev,
            scalingLevel: Math.min(100, prev.scalingLevel + 0.2),
            efficiency: Math.max(50, prev.efficiency - 0.08)
          };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [state.isRunning, state.isTaggingEnabled, isRefreshing]);

  const animate = useCallback((time: number) => {
    if (!startTimeRef.current) startTimeRef.current = time;
    const elapsed = time - startTimeRef.current;
    
    const cycleDuration = 4000 / state.speed;
    const progress = (elapsed % cycleDuration) / cycleDuration;
    
    let currentPhase: StrokePhase;
    let normalizedPos: number;

    if (progress < 0.5) {
      currentPhase = StrokePhase.UPSTROKE;
      normalizedPos = progress * 2;
    } else {
      currentPhase = StrokePhase.DOWNSTROKE;
      normalizedPos = (progress - 0.5) * 2;
    }

    const isAtBottom = currentPhase === StrokePhase.DOWNSTROKE && normalizedPos > 0.97;
    if (state.isTaggingEnabled && isAtBottom && !isTaggingTriggered) {
      setIsTaggingTriggered(true);
      setTimeout(() => setIsTaggingTriggered(false), 150);
    }

    setState(prev => ({
      ...prev,
      phase: currentPhase,
      position: normalizedPos
    }));

    requestRef.current = requestAnimationFrame(animate);
  }, [state.speed, state.isTaggingEnabled, isTaggingTriggered]);

  useEffect(() => {
    if (state.isRunning && !isRefreshing) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [state.isRunning, animate, isRefreshing]);

  const toggleSimulation = () => {
    setState(prev => ({ 
      ...prev, 
      isRunning: !prev.isRunning,
      phase: !prev.isRunning ? StrokePhase.UPSTROKE : StrokePhase.IDLE
    }));
  };

  const handleSystemReset = () => {
    setIsRefreshing(true);
    setRefreshStep('正在清空内存缓冲区...');
    
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    startTimeRef.current = undefined;
    
    const steps = [
      '正在重置机械平衡点...',
      '正在校准示功图传感器...',
      '正在恢复地层压力模型...',
      '系统初始化完成'
    ];

    steps.forEach((step, index) => {
      setTimeout(() => {
        setRefreshStep(step);
        if (index === steps.length - 1) {
          setTimeout(() => {
            setState(initialState);
            setIsTaggingTriggered(false);
            setIsRefreshing(false);
          }, 400);
        }
      }, (index + 1) * 350);
    });
  };

  const hardReload = () => {
    window.location.reload();
  };

  const getCurrentLoad = () => {
    const idx = state.phase === StrokePhase.UPSTROKE 
      ? Math.floor(state.position * 50) 
      : 100 - Math.floor(state.position * 50);
    return dynoData[idx]?.load || 0;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 relative overflow-hidden selection:bg-blue-500/30">
      {/* 增强型重置扫描遮罩 */}
      {isRefreshing && (
        <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_#3b82f6_0%,_transparent_70%)] animate-pulse"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/50 shadow-[0_0_15px_#3b82f6] animate-[scan_1.5s_linear_infinite]"></div>
          
          <div className="relative mb-10 scale-125">
            <Loader2 size={64} className="text-blue-500 animate-spin" />
            <Terminal size={24} className="text-blue-200 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
          
          <div className="text-center">
            <div className="text-blue-400 font-black tracking-[0.4em] uppercase text-sm mb-4 animate-pulse">
              SYSTEM INITIALIZING
            </div>
            <div className="text-slate-500 text-[10px] font-mono h-4">
              {refreshStep}
            </div>
          </div>

          <style>{`
            @keyframes scan {
              0% { top: 0; opacity: 0; }
              50% { opacity: 1; }
              100% { top: 100%; opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {/* Header */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center mb-8 gap-4 border-b border-slate-800 pb-6 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-800 rounded-2xl shadow-xl shadow-blue-500/20 ring-1 ring-white/10">
            <Activity size={32} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-slate-500">
              抽油泵碰泵原理演示系统
            </h1>
            <p className="text-slate-500 text-xs font-bold flex items-center gap-2 uppercase tracking-widest mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]"></span>
              Core Simulation Engine v3.0
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={hardReload}
            title="浏览器强制刷新"
            className="p-2.5 bg-slate-900/80 hover:bg-slate-800 text-slate-500 rounded-xl border border-slate-800 transition-all hover:text-white hover:scale-105 active:scale-95"
          >
            <RefreshCw size={18} />
          </button>

          <button 
            onClick={handleSystemReset}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-400 rounded-xl border border-slate-800 transition-all hover:text-white hover:border-slate-600 disabled:opacity-50 group"
          >
            <RotateCcw size={18} className={`transition-transform duration-500 group-hover:rotate-[-180deg] ${isRefreshing ? "animate-spin" : ""}`} />
            <span className="text-xs font-black uppercase tracking-widest">重置系统</span>
          </button>
          
          <button 
            onClick={toggleSimulation}
            disabled={isRefreshing}
            className={`flex items-center gap-3 px-8 py-2.5 rounded-xl font-black transition-all shadow-2xl hover:scale-[1.02] active:scale-95 ${
              state.isRunning 
                ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30' 
                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20 ring-2 ring-blue-400/20'
            } disabled:opacity-50`}
          >
            {state.isRunning ? <Square size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            {state.isRunning ? '停止仿真' : '开始运行'}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        {/* Left Stats */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-slate-800 shadow-2xl relative group overflow-hidden">
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/10 blur-[50px] rounded-full group-hover:bg-blue-500/20 transition-all"></div>
            <h3 className="text-slate-500 text-[10px] font-black uppercase mb-6 tracking-widest flex items-center gap-2">
              <TrendingUp size={14} className="text-blue-500" /> 生产实时指标
            </h3>
            
            <div className="space-y-6">
              <StatDisplay label="当前有效泵效" value={`${state.efficiency.toFixed(1)}%`} color={state.efficiency > 90 ? "text-emerald-400" : state.efficiency > 70 ? "text-amber-400" : "text-red-400"} />
              <StatDisplay label="积垢监测水平" value={`${state.scalingLevel.toFixed(1)}%`} color={state.scalingLevel > 50 ? "text-red-400" : "text-slate-300"} />
              
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] text-slate-500 font-black uppercase tracking-tighter">
                  <span>实时冲程位置</span>
                  <span className="text-blue-400 font-mono">
                    {state.phase === StrokePhase.UPSTROKE ? 'UPSTROKE ↑' : state.phase === StrokePhase.DOWNSTROKE ? 'DOWNSTROKE ↓' : 'STANDBY'}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden p-[2px]">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${state.phase === StrokePhase.UPSTROKE ? 'bg-blue-500 shadow-[0_0_10px_#3b82f6]' : 'bg-orange-500 shadow-[0_0_10px_#f97316]'}`}
                    style={{ width: `${state.position * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
            <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
              <Settings2 size={14} className="text-indigo-500" /> 设备控制中枢
            </h3>
            
            <div className="space-y-5">
              <div className="flex flex-col gap-3">
                <div className="flex justify-between text-[11px] font-bold text-slate-400">
                  <span>冲次调节 (SPM)</span>
                  <span className="font-mono text-blue-400">{state.speed.toFixed(1)} min⁻¹</span>
                </div>
                <input 
                  type="range" min="0.2" max="3" step="0.1" value={state.speed}
                  onChange={(e) => setState(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
                  className="w-full accent-blue-600 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer hover:accent-blue-400 transition-all"
                />
              </div>

              <div 
                onClick={() => setState(prev => ({ ...prev, isTaggingEnabled: !prev.isTaggingEnabled }))}
                className={`group cursor-pointer p-5 rounded-2xl border transition-all duration-500 relative overflow-hidden ${
                  state.isTaggingEnabled 
                    ? 'bg-amber-500/10 border-amber-500/50 shadow-[0_0_40px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/20' 
                    : 'bg-slate-800/50 border-slate-700 hover:border-slate-500'
                }`}
              >
                {state.isTaggingEnabled && <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent animate-[pulse_2s_infinite]"></div>}
                <div className="flex items-center justify-between mb-4 relative z-10">
                  <div className={`p-2.5 rounded-xl transition-all ${state.isTaggingEnabled ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/40 rotate-12' : 'bg-slate-700 text-slate-500'}`}>
                    <Zap size={22} fill={state.isTaggingEnabled ? "currentColor" : "none"} />
                  </div>
                  <div className={`h-2.5 w-2.5 rounded-full ${state.isTaggingEnabled ? 'bg-amber-500 animate-ping' : 'bg-slate-600'}`}></div>
                </div>
                <h4 className={`text-sm font-black tracking-tight ${state.isTaggingEnabled ? 'text-amber-500' : 'text-slate-200'}`}>
                  {state.isTaggingEnabled ? '碰泵工艺执行中' : '标准生产模式'}
                </h4>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed font-medium uppercase tracking-tighter">
                  {state.isTaggingEnabled ? '正在利用物理撞击动能清理结垢...' : '系统目前运行于平稳排量模式'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Center Schematic */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <WellSchematic 
            position={state.position} 
            phase={state.phase} 
            isTagging={isTaggingTriggered}
            isTaggingMode={state.isTaggingEnabled}
            scalingLevel={state.scalingLevel}
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800 shadow-xl group hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-3 mb-4">
                   <div className="p-2.5 bg-blue-500/10 rounded-xl text-blue-400">
                      <Box size={20} />
                   </div>
                   <h4 className="text-xs font-black text-slate-200 uppercase tracking-widest">常规周期</h4>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500 group-hover:text-slate-400">
                   在常规运行期间，流体中的矿物质会逐渐附着在泵筒内壁。由于缺乏机械干扰，结垢会不断增厚，最终阻塞阀门通道，大幅降低举升效率。
                </p>
             </div>
             
             <div className="bg-slate-900/60 p-6 rounded-3xl border border-slate-800 shadow-xl group hover:border-amber-500/30 transition-all">
                <div className="flex items-center gap-3 mb-4">
                   <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400">
                      <Layers size={20} />
                   </div>
                   <h4 className="text-xs font-black text-slate-200 uppercase tracking-widest">碰泵效应</h4>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500 group-hover:text-slate-400">
                   通过调整防冲距，使活塞在下冲程极限位置与固定阀座产生受控碰撞。这种机械震动能有效震松硬质结垢，使其随油流排出，实现泵内自清洗。
                </p>
             </div>
          </div>
        </div>

        {/* Right Chart & Analysis */}
        <div className="lg:col-span-3 space-y-6">
          <DynamometerCard 
            data={dynoData} 
            currentDisplacement={state.phase === StrokePhase.UPSTROKE ? state.position * 100 : (1 - state.position) * 100}
            currentLoad={getCurrentLoad()}
            isTaggingMode={state.isTaggingEnabled}
          />

          <div className="bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-2xl">
             <h3 className="text-slate-500 text-[10px] font-black uppercase mb-5 tracking-widest flex items-center gap-2">
               <Info size={14} className="text-blue-500" /> 工业工艺分析
             </h3>
             <ul className="space-y-5">
                <li className="flex gap-4 group">
                  <div className="w-1.5 h-6 rounded-full bg-blue-500/50 group-hover:bg-blue-500 transition-colors shrink-0" />
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    <span className="text-white font-black block mb-1 uppercase">面积功损耗:</span>
                    示功图围成区域的缩小直观反映了泵效的流失。结垢增加了摩擦功耗，减小了有效载荷范围。
                  </p>
                </li>
                <li className="flex gap-4 group">
                  <div className="w-1.5 h-6 rounded-full bg-amber-500/50 group-hover:bg-amber-500 transition-colors shrink-0" />
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    <span className="text-white font-black block mb-1 uppercase">动能转换:</span>
                    碰泵瞬间，动能集中释放。在示功图左下角出现的“振荡”是结垢被震碎的物理表现，也是泵效回升的起点。
                  </p>
                </li>
             </ul>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <ModeInfoCard 
                icon={<ShieldAlert className="text-red-500" size={18} />} 
                title="风险预警" 
                desc="结垢导致摩阻升高"
             />
             <ModeInfoCard 
                icon={<ShieldCheck className="text-emerald-500" size={18} />} 
                title="工艺建议" 
                desc="定期碰泵维护效率"
             />
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-slate-600 uppercase tracking-[0.2em] font-black">
        <div className="flex items-center gap-2">
          <span>© 2024 OILTECH SIMULATION LAB</span>
          <span className="w-1 h-1 rounded-full bg-slate-700"></span>
          <span className="text-slate-700">STABLE BUILD 4410</span>
        </div>
        <div className="flex gap-8 font-mono">
          <span className="text-blue-900/80">LATENCY: 1.2MS</span>
          <span className="text-emerald-900/80">SYNC: ACTIVE</span>
        </div>
      </footer>
    </div>
  );
};

const StatDisplay = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div className="group">
    <div className="text-[10px] text-slate-600 mb-1.5 font-black uppercase tracking-widest transition-colors group-hover:text-slate-400">{label}</div>
    <div className={`text-3xl font-black font-mono tracking-tighter transition-all group-hover:scale-105 origin-left ${color}`}>{value}</div>
  </div>
);

const ModeInfoCard = ({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) => (
  <div className="bg-slate-900/40 p-5 rounded-3xl border border-slate-800 hover:border-slate-600 transition-all hover:-translate-y-1 shadow-lg">
    <div className="mb-4">{icon}</div>
    <div className="text-[11px] font-black text-slate-300 mb-2 uppercase tracking-tight">{title}</div>
    <div className="text-[10px] text-slate-500 leading-snug font-medium">{desc}</div>
  </div>
);

export default App;
