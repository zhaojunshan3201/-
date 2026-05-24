
import React, { useState, useEffect } from 'react';
import PetroVisualizer from './components/PetroVisualizer';
import { SimulationStep } from './types';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<SimulationStep>(SimulationStep.INITIAL);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const steps = [
    { id: SimulationStep.INITIAL, label: "初始地层", icon: "mountain", desc: "原始储层状态，原油粘度极高，几乎不具备流动性。" },
    { id: SimulationStep.DRILLING, label: "钻井完井", icon: "arrow-down", desc: "构建水平井网，增加泄油面积，为后续热力采油打下物理基础。" },
    { id: SimulationStep.FRACTURING, label: "水力压裂", icon: "burst", desc: "利用超高压流体破开坚硬岩层，制造人工裂缝通道。" },
    { id: SimulationStep.STEAM_INJECTION, label: "注汽作业", icon: "fire", desc: "注入300℃以上的高温蒸汽，通过热传导降低原油粘度。" },
    { id: SimulationStep.SOAKING, label: "焖井阶段", icon: "hourglass-half", desc: "关井待热量充分扩散，实现地层整体均匀升温。" },
    { id: SimulationStep.PRODUCTION, label: "排采生产", icon: "faucet-drip", desc: "原油受热变稀后，在压力差驱动下汇聚并被采出。" }
  ];

  useEffect(() => {
    let timer: number;
    if (isPlaying) {
      timer = window.setInterval(() => {
        setCurrentStep((prev) => {
          const currentIndex = steps.findIndex(s => s.id === prev);
          const nextIndex = (currentIndex + 1) % steps.length;
          return steps[nextIndex].id;
        });
      }, 6000); 
    }
    return () => clearInterval(timer);
  }, [isPlaying, steps]);

  const currentStepData = steps.find(s => s.id === currentStep);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-sky-500/30">
      {/* Navbar */}
      <header className="px-8 py-5 border-b border-slate-800 bg-slate-900/40 backdrop-blur-xl flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="bg-gradient-to-br from-sky-500 to-blue-600 p-2.5 rounded-xl shadow-lg shadow-sky-500/20">
            <i className="fas fa-microchip text-white text-xl"></i>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight uppercase">PetroSim <span className="text-sky-500">v2.5</span></h1>
            <p className="text-[10px] text-slate-500 font-bold tracking-[0.2em] uppercase">Digital Twin Oilfield Simulator</p>
          </div>
        </div>
        
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className={`group flex items-center gap-3 px-6 py-2.5 rounded-full transition-all border ${
            isPlaying 
              ? 'bg-amber-500/5 text-amber-500 border-amber-500/20 hover:bg-amber-500/10' 
              : 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/10'
          }`}
        >
          <i className={`fas fa-${isPlaying ? 'pause' : 'play'} text-xs group-hover:scale-110 transition-transform`}></i>
          <span className="text-xs font-black uppercase tracking-widest">{isPlaying ? '暂停模拟' : '继续播放'}</span>
        </button>
      </header>

      {/* Content */}
      <main className="flex-1 p-8 overflow-x-hidden">
        <div className="max-w-5xl mx-auto space-y-8">
          
          {/* Simulation Viewport */}
          <section className="relative aspect-video w-full rounded-3xl overflow-hidden shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] border border-slate-800 bg-slate-900 group">
            <PetroVisualizer step={currentStep} />
            
            {/* Status HUD */}
            <div className="absolute top-8 left-8 bg-slate-950/60 backdrop-blur-xl p-5 rounded-2xl border border-slate-700/30 shadow-2xl">
                <div className="flex items-center gap-3 mb-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-ping"></span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Telemetry</span>
                </div>
                <h2 className="text-2xl font-black text-white">{currentStepData?.label}</h2>
            </div>

            {/* Step Progress Line */}
            <div className="absolute bottom-0 left-0 w-full h-1.5 bg-slate-800/50">
               <div 
                 className="h-full bg-sky-500 transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(14,165,233,0.8)]"
                 style={{ width: `${((steps.findIndex(s => s.id === currentStep) + 1) / steps.length) * 100}%` }}
               ></div>
            </div>
          </section>

          {/* Controller Tabs */}
          <nav className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {steps.map((step, idx) => (
              <button
                key={step.id}
                onClick={() => {
                  setCurrentStep(step.id);
                  setIsPlaying(false); 
                }}
                className={`group p-4 rounded-2xl border flex flex-col items-center gap-3 transition-all duration-500 relative overflow-hidden ${
                  currentStep === step.id 
                    ? 'bg-slate-800 border-sky-500 text-white shadow-xl translate-y-[-4px]' 
                    : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:border-slate-600 hover:bg-slate-800/80'
                }`}
              >
                {currentStep === step.id && (
                  <div className="absolute top-0 left-0 w-full h-1 bg-sky-500"></div>
                )}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                   currentStep === step.id ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-600 group-hover:bg-slate-700'
                }`}>
                  <i className={`fas fa-${step.icon}`}></i>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] opacity-40 font-bold mb-0.5">STEP {idx + 1}</span>
                  <span className="text-[11px] font-black uppercase tracking-wider">{step.label}</span>
                </div>
              </button>
            ))}
          </nav>

          {/* Technical Analysis */}
          <article className="bg-slate-900/40 backdrop-blur-sm p-10 rounded-3xl border border-slate-800/50 shadow-inner grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-4">
              <div className="inline-block px-3 py-1 rounded-md bg-sky-500/10 text-sky-500 text-[10px] font-black uppercase tracking-widest border border-sky-500/20">
                Technical Briefing
              </div>
              <h3 className="text-3xl font-black">{currentStepData?.label} 工艺解析</h3>
              <p className="text-slate-400 text-lg leading-relaxed max-w-2xl">
                {currentStepData?.desc} 针对<strong>稠油粘度大、常规注水难</strong>的问题，我们采用热力辅助采油技术。通过压裂构建的高渗通道，蒸汽可以迅速穿透油层，实现深部降粘。
              </p>
            </div>
            
            <div className="space-y-4">
              <div className="p-6 rounded-2xl bg-slate-950/50 border border-slate-800 flex justify-between items-center group hover:border-sky-500/50 transition-colors">
                <div>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Pressure / 施工压力</p>
                  <p className="text-xl font-mono font-bold text-sky-400">72.4 MPa</p>
                </div>
                <i className="fas fa-gauge-high text-slate-700 group-hover:text-sky-500 transition-colors"></i>
              </div>
              <div className="p-6 rounded-2xl bg-slate-950/50 border border-slate-800 flex justify-between items-center group hover:border-amber-500/50 transition-colors">
                <div>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Temperature / 地层温度</p>
                  <p className="text-xl font-mono font-bold text-amber-500">320 °C</p>
                </div>
                <i className="fas fa-temperature-three-quarters text-slate-700 group-hover:text-amber-500 transition-colors"></i>
              </div>
              <div className="p-6 rounded-2xl bg-slate-950/50 border border-slate-800 flex justify-between items-center group hover:border-emerald-500/50 transition-colors">
                <div>
                  <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Efficiency / 采收率增幅</p>
                  <p className="text-xl font-mono font-bold text-emerald-500">+18.5%</p>
                </div>
                <i className="fas fa-chart-line text-slate-700 group-hover:text-emerald-500 transition-colors"></i>
              </div>
            </div>
          </article>

        </div>
      </main>

      <footer className="py-8 text-center border-t border-slate-900 bg-slate-950/50">
        <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.3em]">
          Simulation Data Verified by PetroSim Core Engine • 2024
        </p>
      </footer>
    </div>
  );
};

export default App;
