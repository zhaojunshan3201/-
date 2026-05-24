
import React, { useState, useEffect, useCallback, useRef } from 'react';
import SimulationCanvas from './components/SimulationCanvas';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [injectionActive, setInjectionActive] = useState(false);
  const [stats, setStats] = useState({ viscosity: 100, production: 0, microbes: 0 });
  const [history, setHistory] = useState<Array<{ time: number; viscosity: number; production: number }>>([]);
  const [time, setTime] = useState(0);
  
  const statsRef = useRef(stats);
  useEffect(() => {
    statsRef.current = stats;
  }, [stats]);

  const handleStateUpdate = useCallback((viscosity: number, production: number, microbes: number) => {
    setStats({ viscosity, production, microbes });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prev => {
        const nextTime = prev + 1;
        setHistory(h => [
          ...h.slice(-29), 
          { 
            time: nextTime, 
            viscosity: statsRef.current.viscosity, 
            production: statsRef.current.production 
          }
        ]);
        return nextTime;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []); 

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 text-slate-100 bg-slate-900 min-h-screen">
      {/* Header */}
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400 mb-2">
            油田微生物降粘助排原理演示
        </h1>
        <p className="text-slate-400 max-w-2xl mx-auto">
            通过模拟微生物在油藏中的生长、繁殖及代谢过程，展示生物表面活性剂的产生及其对重质原油的降粘、乳化和助排作用。
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Left/Center Column: Simulation & Stats */}
        <div className="lg:col-span-3 space-y-8">
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 flex gap-4">
               <div className="text-right">
                  <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">平均粘度</div>
                  <div className={`text-2xl font-mono ${stats.viscosity < 50 ? 'text-emerald-400' : 'text-slate-200'}`}>
                    {stats.viscosity.toFixed(1)} <span className="text-xs">mPa·s</span>
                  </div>
               </div>
               <div className="text-right">
                  <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">实时产能</div>
                  <div className="text-2xl font-mono text-amber-400">
                    {stats.production.toFixed(1)} <span className="text-xs">rel/s</span>
                  </div>
               </div>
            </div>

            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20"><path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859C13.487 12.311 14 11.218 14 10a4 4 0 00-8 0c0 1.218.513 2.311 1.523 3.141.269.213.462.519.477.859h4z"></path></svg>
                油藏微观动态模拟
            </h2>

            <SimulationCanvas 
                injectionActive={injectionActive} 
                onStateUpdate={handleStateUpdate} 
            />

            <div className="mt-6 flex flex-wrap gap-4 items-center justify-between">
              <div className="flex gap-4">
                <button 
                    onClick={() => setInjectionActive(!injectionActive)}
                    className={`px-8 py-3 rounded-full font-bold transition-all transform active:scale-95 shadow-lg flex items-center gap-2 ${
                    injectionActive 
                        ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' 
                        : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20'
                    }`}
                >
                  {injectionActive ? (
                    <>
                      <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                      停止注入
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                      开启初始注入
                    </>
                  )}
                </button>
                <button 
                  onClick={() => {
                    window.location.reload();
                  }}
                  className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-full font-bold transition-all"
                >
                  重置环境
                </button>
              </div>

              <div className="flex items-center gap-6">
                 <div className="text-center">
                    <div className="text-xs text-slate-500">活跃菌群数</div>
                    <div className="text-lg font-bold text-emerald-400">{stats.microbes}</div>
                 </div>
              </div>
            </div>
          </div>

          {/* Principle Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 hover:border-blue-500 transition-colors">
              <h4 className="font-bold text-blue-400 mb-2">1. 自主生长繁殖</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                模拟真实的二分裂(Binary Fission)过程。微生物在接触原油养分时体积增大，并在达到阈值后分裂成两个独立的个体。
              </p>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 hover:border-emerald-500 transition-colors">
              <h4 className="font-bold text-emerald-400 mb-2">2. 生化降粘机理</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                生长中的菌体会向环境释放生物表面活性剂。这种表面活性剂能打破大分子油滴的结构，将其转化为易流动的乳化油。
              </p>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 hover:border-amber-500 transition-colors">
              <h4 className="font-bold text-amber-400 mb-2">3. 界面剥离效应</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                通过降低油水界面张力，原本吸附在孔隙壁面的油膜被有效剥离。在菌群密集的区域，采收效率呈现显著的非线性增长。
              </p>
            </div>
          </div>

          <Dashboard history={history} />
        </div>

        {/* Sidebar: Knowledge Hub */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-900/50 to-slate-800 p-6 rounded-xl border border-indigo-500/30 shadow-lg">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-indigo-300">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                MEOR 核心动态
            </h3>
            <ul className="text-sm text-slate-300 space-y-4">
                <li className="flex gap-3">
                    <span className="text-indigo-400 font-bold mt-1">•</span>
                    <span><b>生长动力学</b>：观察绿色粒子的尺寸变化。靠近黑色原油的菌体生长速度更快，繁殖频率更高。</span>
                </li>
                <li className="flex gap-3">
                    <span className="text-indigo-400 font-bold mt-1">•</span>
                    <span><b>二分裂机制</b>：当单个菌体尺寸达到最大时，它会自动分裂成两个小的菌体，实现种群自扩增。</span>
                </li>
                <li className="flex gap-3">
                    <span className="text-indigo-400 font-bold mt-1">•</span>
                    <span><b>产物扩散</b>：成熟的菌体会释放更多蓝色表面活性剂，这些产物随流体运移并持续作用。</span>
                </li>
                <li className="flex gap-3">
                    <span className="text-indigo-400 font-bold mt-1">•</span>
                    <span><b>协同效应</b>：多点注入和自主增殖可使微生物在油藏中形成优势菌群，产生规模化降粘效果。</span>
                </li>
            </ul>
          </div>

          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 text-slate-400 text-xs">
            <h4 className="font-bold text-slate-200 mb-2">模拟引擎参数</h4>
            <p>增殖模型: 指数增长 (二分裂)</p>
            <p>养分敏感度: 高 (原油邻域加速)</p>
            <p>种群上限: 150 单元</p>
            <p>生命周期管理: 动态能量守恒</p>
          </div>
        </div>
      </div>

      <footer className="mt-20 pt-8 border-t border-slate-800 text-center text-slate-600 text-sm">
        <p>© 2024 油田智慧开发技术演示系统 - 微生物采油技术研究所</p>
      </footer>
    </div>
  );
};

export default App;
