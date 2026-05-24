
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { SensorData } from '../types';

interface DashboardProps {
  data: SensorData[];
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
        <h3 className="text-sm font-semibold mb-4 text-slate-400">泵注压力与排量曲线 (Pressure & Rate)</h3>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" hide />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Line type="monotone" dataKey="pressure" stroke="#ef4444" strokeWidth={2} dot={false} name="压力 (MPa)" />
              <Line type="monotone" dataKey="flowRate" stroke="#3b82f6" strokeWidth={2} dot={false} name="排量 (m³/min)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
        <h3 className="text-sm font-semibold mb-4 text-slate-400">支撑剂浓度监测 (Proppant Conc.)</h3>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" hide />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Area type="stepAfter" dataKey="sandConcentration" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.3} name="砂浓度 (kg/m³)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
