import React from 'react';
import { ReservoirState, SimulationPhase } from './types';
import { Thermometer, Gauge, Droplets, TrendingUp, RotateCw, BarChart3 } from 'lucide-react';

interface Props {
  state: ReservoirState;
  phase: SimulationPhase;
}

const StatsPanel: React.FC<Props> = ({ state, phase }) => {
  const getPhaseInfo = () => {
    switch (phase) {
      case SimulationPhase.INJECTION: return { text: '注汽工况：热能高压输入，地层能量回升中', color: 'border-[#D7000F]' };
      case SimulationPhase.SOAKING: return { text: '焖井工况：热量传导扩散，优化粘度场分布', color: 'border-[#FDC400]' };
      case SimulationPhase.PRODUCTION: return { text: '采油工况：地层能量释放，热采油稳产中', color: 'border-green-600' };
      default: return { text: '待机状态：请确认注汽设备连接正常', color: 'border-slate-700' };
    }
  };

  const info = getPhaseInfo();

  return (
    <div className="space-y-4">
      <div className={`p-4 bg-slate-900/80 backdrop-blur rounded-lg border-l-4 ${info.color} shadow-lg transition-all`}>
        <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
           <BarChart3 size={12} />
           <span>Runtime Status</span>
        </div>
        <p className="text-lg font-bold text-white tracking-tight">{info.text}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard 
          icon={<Thermometer className="text-[#D7000F]" size={18} />} 
          label="井底实时温度" 
          value={`${state.temperature.toFixed(1)}`}
          unit="°C"
        />
        <StatCard 
          icon={<Gauge className="text-[#FDC400]" size={18} />} 
          label="当前平均地层压力" 
          value={`${state.pressure.toFixed(2)}`}
          unit="MPa"
        />
        <StatCard 
          icon={<Droplets className="text-blue-400" size={18} />} 
          label="等效稠油粘度" 
          value={`${state.oilViscosity.toLocaleString()}`}
          unit="mPa·s"
        />
        <StatCard 
          icon={<TrendingUp className="text-green-500" size={18} />} 
          label="瞬时产油速度" 
          value={`${state.productionRate.toFixed(1)}`}
          unit="m³/d"
        />
        <StatCard 
          icon={<TrendingUp className="text-emerald-400" size={18} />} 
          label="累计采油总量" 
          value={`${state.cumulativeOil.toFixed(1)}`}
          unit="m³"
        />
        <StatCard 
          icon={<RotateCw className="text-purple-400" size={18} />} 
          label="已执行吞吐轮次" 
          value={`${state.cycleCount}`}
          unit="Cycle"
        />
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode, label: string, value: string, unit: string }> = ({ icon, label, value, unit }) => (
  <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg flex items-center space-x-4 transition-all hover:border-[#FDC400]/40 group shadow-inner">
    <div className="bg-slate-900 p-2.5 rounded group-hover:bg-slate-800 transition-colors">{icon}</div>
    <div className="flex flex-col">
      <p className="text-[10px] text-slate-500 uppercase font-black tracking-tighter mb-0.5">{label}</p>
      <div className="flex items-baseline space-x-1">
        <p className="text-xl font-mono font-bold text-white leading-none">{value}</p>
        <span className="text-[10px] text-slate-400 font-bold">{unit}</span>
      </div>
    </div>
  </div>
);

export default StatsPanel;
