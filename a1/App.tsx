
import React, { useState } from 'react';
import SimulationCanvas from './components/SimulationCanvas';
import ChatInterface from './components/ChatInterface';
import { MECHANISMS } from './constants';
import { SimulationPhase } from './types';

const App: React.FC = () => {
  const [activePhase, setActivePhase] = useState<SimulationPhase>(SimulationPhase.INJECTION);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const phaseData = {
    [SimulationPhase.INJECTION]: {
      title: "注气期 (Injection)",
      desc: "同时或交替注入高温蒸汽与高纯度氮气。蒸汽负责加热降低粘度，氮气负责增加驱动力并进入孔隙。",
      color: "border-blue-500 text-blue-400",
      accent: "blue"
    },
    [SimulationPhase.SOAKING]: {
      title: "焖井期 (Soaking)",
      desc: "关井使蒸汽充分换热。氮气向地层顶部超覆形成绝热层，减少热量向顶板岩层的散失。",
      color: "border-amber-500 text-amber-400",
      accent: "amber"
    },
    [SimulationPhase.PRODUCTION]: {
      title: "回采期 (Production)",
      desc: "稀油在氮气膨胀力和地层压力作用下流向井筒。氮气具有助排作用，提高举升效率。",
      color: "border-emerald-500 text-emerald-400",
      accent: "emerald"
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      
      {/* Main Content Area (Now on the left) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Header Bar */}
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md z-30 shrink-0">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-slate-500">
              氮气辅助蒸汽吞吐仿真平台
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] text-slate-500 font-mono">
               <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
               NODES: ACTIVE
             </div>
             {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            )}
          </div>
        </header>

        {/* Main Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scrollbar-thin scrollbar-thumb-slate-800">
          
          {/* Top Section: Visualization & Info */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            
            {/* Visual Canvas */}
            <div className="xl:col-span-8 group relative">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
              <div className="relative">
                <SimulationCanvas phase={activePhase} />
                {/* Overlay legend for visuals */}
                <div className="absolute bottom-4 left-4 flex gap-4 bg-slate-950/80 backdrop-blur-sm p-2 rounded-lg border border-slate-800 text-[10px] text-slate-400 uppercase tracking-widest">
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#ef4444]"></span> 蒸汽</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#60a5fa]"></span> 氮气</div>
                  <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#000]"></span> 原油</div>
                </div>
              </div>
            </div>

            {/* Phase Description Card */}
            <div className="xl:col-span-4 h-full">
              <div className={`h-full flex flex-col p-8 rounded-2xl border-2 glass-panel shadow-2xl transition-all duration-500 border-${phaseData[activePhase].accent}-500/30`}>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest bg-${phaseData[activePhase].accent}-500/20 text-${phaseData[activePhase].accent}-400`}>
                    Phase {activePhase === SimulationPhase.INJECTION ? '01' : activePhase === SimulationPhase.SOAKING ? '02' : '03'}
                  </div>
                  <h3 className={`text-2xl font-black text-white`}>{phaseData[activePhase].title}</h3>
                </div>
                <p className="text-slate-300 text-base leading-relaxed mb-8 flex-1">
                  {phaseData[activePhase].desc}
                </p>
                <div className="space-y-4 pt-6 border-t border-slate-800">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">关键参数监测</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-500 mb-1">地层压力</div>
                      <div className="text-xl font-mono font-bold text-blue-400">12.5 <span className="text-xs">MPa</span></div>
                    </div>
                    <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-800">
                      <div className="text-[10px] text-slate-500 mb-1">井底温度</div>
                      <div className="text-xl font-mono font-bold text-orange-400">280 <span className="text-xs">℃</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mechanism Grid Display */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-white flex items-center gap-4">
              <span className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></span>
              核心物理化学机理分析
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {MECHANISMS.map((m, i) => (
                <div key={i} className="group glass-panel p-6 rounded-2xl border border-slate-800 hover:border-blue-500/50 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-3xl group-hover:bg-blue-500/10 transition-colors"></div>
                  <div className="text-4xl mb-4 transform group-hover:scale-110 group-hover:rotate-12 transition-transform">{m.icon}</div>
                  <h4 className="text-lg text-white font-bold mb-3">{m.title}</h4>
                  <p className="text-slate-400 text-sm leading-relaxed">{m.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Performance Table Section */}
          <section className="bg-slate-900/40 rounded-3xl border border-slate-800/60 p-8 backdrop-blur-sm">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2">对比分析: 氮气辅助效能</h2>
                  <p className="text-slate-400 text-sm">基于数模分析与现场试验对比数据</p>
                </div>
                <div className="flex gap-2">
                   <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-bold text-blue-400">
                      优化率 +34%
                   </div>
                   <div className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs font-bold text-emerald-400">
                      减碳 -12%
                   </div>
                </div>
             </div>
             <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-slate-500 border-b border-slate-800">
                  <tr>
                    <th className="pb-4 font-bold uppercase tracking-widest text-[10px]">性能指标</th>
                    <th className="pb-4 px-6 font-bold uppercase tracking-widest text-[10px]">传统蒸汽吞吐</th>
                    <th className="pb-4 px-6 font-bold uppercase tracking-widest text-[10px] text-blue-400">NASHP 氮气辅助</th>
                    <th className="pb-4 text-right font-bold uppercase tracking-widest text-[10px]">增量收益</th>
                  </tr>
                </thead>
                <tbody className="text-slate-300 divide-y divide-slate-800/40">
                  <tr className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-5 font-medium">阶段油汽比 (OSR)</td>
                    <td className="py-5 px-6">0.12</td>
                    <td className="py-5 px-6 text-blue-400 font-bold">0.18</td>
                    <td className="py-5 text-right text-emerald-500">+50%</td>
                  </tr>
                  <tr className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-5 font-medium">地层热损失率</td>
                    <td className="py-5 px-6">~55%</td>
                    <td className="py-5 px-6 text-blue-400 font-bold">~38%</td>
                    <td className="py-5 text-right text-emerald-500">-17%</td>
                  </tr>
                  <tr className="hover:bg-slate-800/20 transition-colors">
                    <td className="py-5 font-medium">最终采收率 (EUR)</td>
                    <td className="py-5 px-6">28%</td>
                    <td className="py-5 px-6 text-blue-400 font-bold">39%</td>
                    <td className="py-5 text-right text-emerald-500">+11%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </main>

        {/* Floating Mobile Toggle (Now on the right) */}
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className={`lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-blue-600 rounded-full shadow-2xl flex items-center justify-center text-white z-40 transition-transform ${isSidebarOpen ? 'scale-0' : 'scale-100'}`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>
        </button>
      </div>

      {/* Sidebar: Controls & AI Chat (Now on the right) */}
      <aside className={`
        fixed inset-y-0 right-0 z-50 w-80 lg:relative lg:translate-x-0 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
        bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl
      `}>
        {/* Sidebar Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-sm">N₂</span>
            </div>
            <h1 className="font-bold text-lg text-white">控制面板</h1>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="p-2 text-slate-500 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto flex flex-col scrollbar-hide">
          <div className="p-6 space-y-8 flex-1">
            {/* Simulation Phase Selector */}
            <section className="space-y-4">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">运行阶段切换</h3>
              <div className="grid grid-cols-1 gap-2">
                {(Object.keys(SimulationPhase) as Array<keyof typeof SimulationPhase>).map(p => (
                  <button
                    key={p}
                    onClick={() => setActivePhase(SimulationPhase[p])}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-sm ${
                      activePhase === SimulationPhase[p]
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800/80 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-semibold">{p === 'INJECTION' ? '注气阶段' : p === 'SOAKING' ? '焖井阶段' : '生产阶段'}</span>
                    {activePhase === SimulationPhase[p] && (
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(96,165,250,0.8)]"></div>
                    )}
                  </button>
                ))}
              </div>
            </section>

            {/* Chat Integration */}
            <section className="flex-1 flex flex-col min-h-[400px]">
              <div className="flex-1">
                <ChatInterface />
              </div>
            </section>
          </div>

          {/* Sidebar Footer */}
          <div className="p-6 border-t border-slate-800 bg-slate-900/50">
             <div className="text-[10px] text-slate-500 leading-relaxed uppercase tracking-wider">
               Gemini-3-Pro 实时推演引擎
             </div>
          </div>
        </div>
      </aside>

    </div>
  );
};

export default App;
