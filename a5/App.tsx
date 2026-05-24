
import React, { useState } from 'react';
import { SimulationPhase, InjectionMode } from './types';
import { PHASES } from './constants';
import SimulationVisualizer from './components/SimulationVisualizer';
import InfoSection from './components/InfoSection';
import ProductionChart from './components/ProductionChart';

const App: React.FC = () => {
  const [currentPhase, setCurrentPhase] = useState<SimulationPhase>(SimulationPhase.INJECTION);
  const [injectionMode, setInjectionMode] = useState<InjectionMode>(InjectionMode.CO_INJECTION);

  const phaseData = PHASES.find(p => p.id === currentPhase) || PHASES[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 py-4 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-xl">油</div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">注氮气辅助蒸汽吞吐原理</h1>
              <p className="text-xs text-slate-400">N2-Assisted Steam Huff & Puff Simulation</p>
            </div>
          </div>
          <nav className="hidden md:flex gap-8">
            <a href="#" className="text-sm font-medium hover:text-blue-400 transition-colors">技术文档</a>
            <a href="#" className="text-sm font-medium hover:text-blue-400 transition-colors">案例库</a>
            <a href="#" className="text-sm font-medium hover:text-blue-400 transition-colors">实时监控</a>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Visualizer & Phase Selection */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h2 className="text-2xl font-bold mb-1">交互式吞吐周期仿真</h2>
                <p className="text-slate-400 text-sm">点击下方按钮切换吞吐阶段，观察地层动态</p>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex gap-2 p-1 bg-slate-800 rounded-lg border border-slate-700 self-end">
                  {PHASES.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setCurrentPhase(p.id)}
                      className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                        currentPhase === p.id 
                          ? 'bg-blue-600 text-white shadow-md' 
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {p.id === SimulationPhase.INJECTION ? '1. 注入' : p.id === SimulationPhase.SOAKING ? '2. 焖井' : '3. 回采'}
                    </button>
                  ))}
                </div>
                
                {/* Sub-controls for Injection Mode */}
                {currentPhase === SimulationPhase.INJECTION && (
                  <div className="flex gap-2 p-1 bg-slate-900 rounded-lg border border-slate-800 self-end animate-in fade-in slide-in-from-top-2">
                    <button
                      onClick={() => setInjectionMode(InjectionMode.PRE_INJECTION)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        injectionMode === InjectionMode.PRE_INJECTION 
                          ? 'bg-amber-600/20 text-amber-400 border border-amber-500/50' 
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      氮气前置
                    </button>
                    <button
                      onClick={() => setInjectionMode(InjectionMode.CO_INJECTION)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${
                        injectionMode === InjectionMode.CO_INJECTION 
                          ? 'bg-red-600/20 text-red-400 border border-red-500/50' 
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      氮气同注
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Simulation Canvas */}
            <SimulationVisualizer phase={currentPhase} injectionMode={injectionMode} />

            {/* Production Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ProductionChart />
              <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 flex flex-col justify-center">
                <h4 className="text-lg font-bold text-slate-100 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  技术经济指标预测
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-500 uppercase">周期产油增幅</p>
                    <p className="text-2xl font-bold text-emerald-400">+25~40%</p>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-500 uppercase">油汽比提升</p>
                    <p className="text-2xl font-bold text-blue-400">0.12 ↑</p>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-500 uppercase">热损失降低</p>
                    <p className="text-2xl font-bold text-amber-400">-15%</p>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-500 uppercase">回采期延长</p>
                    <p className="text-2xl font-bold text-purple-400">+12 Days</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Explanations */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <InfoSection phaseInfo={phaseData} />
          </div>
        </div>

        {/* Technical Summary Bottom Bar */}
        <section className="mt-12 p-8 bg-gradient-to-r from-blue-900/20 to-slate-900 rounded-2xl border border-blue-500/20">
          <h2 className="text-2xl font-bold mb-6 text-center">注氮气辅助蒸汽吞吐的四大关键作用</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-500">
                 <span className="text-blue-400 font-bold">1</span>
              </div>
              <h5 className="font-bold mb-2">提高地层压力</h5>
              <p className="text-sm text-slate-400">利用氮气不凝析的特性提供弹性能量，弥补蒸汽冷凝造成的压力损失。</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-amber-600/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500">
                 <span className="text-amber-400 font-bold">2</span>
              </div>
              <h5 className="font-bold mb-2">隔热减损</h5>
              <p className="text-sm text-slate-400">在蒸汽带上方形成气层，降低蒸汽向顶盖层散热的速度，提高热利用率。</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-600/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500">
                 <span className="text-emerald-400 font-bold">3</span>
              </div>
              <h5 className="font-bold mb-2">抑制水锥/窜</h5>
              <p className="text-sm text-slate-400">氮气堆积在油层顶部，有效抑制边底水上窜或上方水层下漏。</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-purple-500">
                 <span className="text-purple-400 font-bold">4</span>
              </div>
              <h5 className="font-bold mb-2">增加溶胀降粘</h5>
              <p className="text-sm text-slate-400">部分氮气溶解在原油中，使其体积膨胀并进一步降低粘度。</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 border-t border-slate-900 py-8 mt-12 text-center text-slate-500 text-sm">
        © 2024 油田数字孪生实验室 | 专注于稠油热采仿真与优化
      </footer>
    </div>
  );
};

export default App;
