
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { ProductionData } from '../types';

interface DashboardProps {
  data: ProductionData[];
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const current = data[data.length - 1];
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel p-4 rounded-xl border border-blue-500/20">
          <p className="text-slate-400 text-xs mb-1 uppercase tracking-wider">产油速度 (Oil Rate)</p>
          <p className="text-2xl font-bold text-blue-400">{current?.oilRate.toFixed(1)} <span className="text-xs font-normal">m³/d</span></p>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-emerald-500/20">
          <p className="text-slate-400 text-xs mb-1 uppercase tracking-wider">综合含水 (Water Cut)</p>
          <p className="text-2xl font-bold text-emerald-400">{current?.waterCut.toFixed(1)} <span className="text-xs font-normal">%</span></p>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-sky-500/20">
          <p className="text-slate-400 text-xs mb-1 uppercase tracking-wider">注水强度 (Inj. Rate)</p>
          <p className="text-2xl font-bold text-sky-400">{current?.injectionRate.toFixed(1)} <span className="text-xs font-normal">m³/d</span></p>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-amber-500/20">
          <p className="text-slate-400 text-xs mb-1 uppercase tracking-wider">地层压力 (Pressure)</p>
          <p className="text-2xl font-bold text-amber-400">{current?.reservoirPressure.toFixed(2)} <span className="text-xs font-normal">MPa</span></p>
        </div>
      </div>

      <div className="glass-panel p-4 rounded-xl h-[280px]">
        <h3 className="text-sm font-semibold mb-4 text-slate-300">产油/产水动态曲线 (Production Trends)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorOil" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis dataKey="time" stroke="#64748b" fontSize={10} tick={{fill: '#64748b'}} />
            <YAxis stroke="#64748b" fontSize={10} tick={{fill: '#64748b'}} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
            <Area type="monotone" dataKey="oilRate" name="日产油" stroke="#3b82f6" fillOpacity={1} fill="url(#colorOil)" strokeWidth={2} />
            <Area type="monotone" dataKey="waterRate" name="日产水" stroke="#10b981" fillOpacity={0} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-panel p-4 rounded-xl h-[220px]">
        <h3 className="text-sm font-semibold mb-4 text-slate-300">压力平衡监测 (Pressure Monitoring)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
            <YAxis stroke="#64748b" fontSize={10} domain={['dataMin - 1', 'dataMax + 1']} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
            />
            <Line type="step" dataKey="reservoirPressure" name="地层压力" stroke="#f59e0b" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Dashboard;
