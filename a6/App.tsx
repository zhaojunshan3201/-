
import React, { useState, useEffect } from 'react';
import SimulationCanvas from './components/SimulationCanvas';
import Dashboard from './components/Dashboard';
import { SimulationStage, SensorData } from './types';
import { STAGES_CONFIG } from './constants';
import { Play, RotateCcw, Info, Settings, ShieldCheck, Waves, Pause } from 'lucide-react';

const App: React.FC = () => {
  const [currentStage, setCurrentStage] = useState<SimulationStage>(SimulationStage.INITIAL);
  const [sensorData, setSensorData] = useState<SensorData[]>([]);
  const [timer, setTimer] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  // 自动演进逻辑：根据计时器自动切换阶段
  useEffect(() => {
    if (!isRunning) return;

    // 定义每个阶段的触发时间点（单位：500ms 步长）
    if (timer === 0) {
      setCurrentStage(SimulationStage.INITIAL);
    } else if (timer === 10) { // 5秒后进入压裂
      setCurrentStage(SimulationStage.FRACTURING);
    } else if (timer === 40) { // 再过15秒进入支撑剂充填
      setCurrentStage(SimulationStage.PROPPING);
    } else if (timer === 80) { // 再过20秒进入排液生产
      setCurrentStage(SimulationStage.PRODUCTION);
    }
  }, [timer, isRunning]);

  // 数据模拟逻辑
  useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
        
        setSensorData(prev => {
          const newData = [...prev];
          let pressure = 20;
          let flowRate = 0;
          let sandConc = 0;

          // 根据当前阶段模拟传感器数值
          if (currentStage === SimulationStage.FRACTURING) {
            pressure = 45 + Math.random() * 5;
            flowRate = 3.5 + Math.random() * 0.5;
          } else if (currentStage === SimulationStage.PROPPING) {
            pressure = 40 + Math.random() * 2;
            flowRate = 3.0;
            sandConc = Math.min(600, 200 + (timer - 40) * 10); // 随时间增加砂浓度
          } else if (currentStage === SimulationStage.PRODUCTION) {
            pressure = 15 + Math.random() * 2;
            flowRate = 1.2 + Math.random() * 0.2;
            sandConc = 0;
          } else {
            pressure = 10 + Math.random() * 2;
          }

          newData.push({
            time: timer,
            pressure,
            flowRate,
            sandConcentration: sandConc
          });

          return newData.slice(-60); // 保留最近60个数据点（约30秒数据）
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isRunning, currentStage, timer]);

  const resetSimulation = () => {
    setCurrentStage(SimulationStage.INITIAL);
    setSensorData([]);
    setTimer(0);
    setIsRunning(false);
  };

  const toggleSimulation = () => {
    setIsRunning(!isRunning);
  };

  const handleManualStageChange = (stage: SimulationStage) => {
    setCurrentStage(stage);
    // 手动切换时，调整计时器到对应阶段的起始点，以维持自动演示的一致性
    if (stage === SimulationStage.INITIAL) setTimer(0);
    if (stage === SimulationStage.FRACTURING) setTimer(10);
    if (stage === SimulationStage.PROPPING) setTimer(40);
    if (stage === SimulationStage.PRODUCTION) setTimer(80);
    if (!isRunning) setIsRunning(true);
  };

  return (
    <div className="max-w-[1400px] mx-auto p-4 md:p-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            油田压裂防沙技术原理演示系统
          </h1>
          <p className="text-slate-400 mt-1 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            自动化演示模式已就绪
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={toggleSimulation}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 ${
              isRunning ? 'bg-amber-500 hover:bg-amber-400 text-slate-900' : 'bg-green-600 hover:bg-green-500 text-white'
            }`}
          >
            {isRunning ? (
              <><Pause className="w-5 h-5" /> 暂停演示</>
            ) : (
              <><Play className="w-5 h-5" /> 启动自动演示</>
            )}
          </button>
          <button 
            onClick={resetSimulation}
            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 font-bold transition-all active:scale-95"
          >
            重置系统 <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8">
        {/* Main Simulation Area */}
        <div className="space-y-6">
          {/* Stage Progress Bar (Visual Indicator) */}
          <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div 
              className="absolute top-0 left-0 h-full bg-blue-500 transition-all duration-500"
              style={{ width: `${Math.min(100, (timer / 100) * 100)}%` }}
            ></div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            <div className="xl:col-span-3 space-y-6">
              {/* Stage Selector Tabs */}
              <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700 backdrop-blur-sm">
                {Object.values(SimulationStage).map((s) => (
                  <button
                    key={s}
                    onClick={() => handleManualStageChange(s)}
                    className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all ${
                      currentStage === s ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {STAGES_CONFIG[s].title}
                  </button>
                ))}
              </div>

              <SimulationCanvas stage={currentStage} />
            </div>

            {/* Stage Info Card */}
            <div className="xl:col-span-1 space-y-4">
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl h-full flex flex-col">
                <div className={`p-4 rounded-xl inline-block w-fit mb-4 ${STAGES_CONFIG[currentStage].color} bg-slate-900/50`}>
                  {currentStage === SimulationStage.INITIAL && <Settings className="w-8 h-8" />}
                  {currentStage === SimulationStage.FRACTURING && <Waves className="w-8 h-8" />}
                  {currentStage === SimulationStage.PROPPING && <Info className="w-8 h-8" />}
                  {currentStage === SimulationStage.PRODUCTION && <ShieldCheck className="w-8 h-8" />}
                </div>
                <h3 className={`text-2xl font-bold mb-3 ${STAGES_CONFIG[currentStage].color}`}>
                  {STAGES_CONFIG[currentStage].title}
                </h3>
                <p className="text-slate-300 leading-relaxed text-sm flex-grow">
                  {STAGES_CONFIG[currentStage].description}
                </p>
                
                <div className="mt-6 pt-6 border-t border-slate-700">
                   <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-4">技术核心点</h4>
                   <div className="space-y-3">
                     <div className="flex items-center gap-3 text-xs text-slate-200">
                       <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                       <span>裂缝几何形状控制</span>
                     </div>
                     <div className="flex items-center gap-3 text-xs text-slate-200">
                       <div className="w-1.5 h-1.5 rounded-full bg-amber-400"></div>
                       <span>支撑剂有效导流能力</span>
                     </div>
                     <div className="flex items-center gap-3 text-xs text-slate-200">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                       <span>长期产砂风险监控</span>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </div>

          <Dashboard data={sensorData} />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1">演示系统状态: <span className="text-green-500 font-bold">运行中</span></span>
          <span className="flex items-center gap-1">地层压力: <span className="text-slate-300 font-bold">24.5 MPa</span></span>
          <span className="flex items-center gap-1">井筒深度: <span className="text-slate-300 font-bold">3,500 m</span></span>
        </div>
        <div className="text-slate-600">
          © 2025 石油采收率国家重点实验室 - 压裂防沙模拟演示平台
        </div>
      </footer>
    </div>
  );
};

export default App;
