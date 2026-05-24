import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { FracShaSensorData } from './types';

interface FracShaDashboardProps {
  data: FracShaSensorData[];
}

const FracShaDashboard: React.FC<FracShaDashboardProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow">
        <h3 className="text-sm font-semibold mb-4 text-gray-600">泵注压力与排量曲线 (Pressure & Rate)</h3>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" hide />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Line type="monotone" dataKey="pressure" stroke="#dc2626" strokeWidth={2} dot={false} name="压力 (MPa)" />
              <Line type="monotone" dataKey="flowRate" stroke="#3b82f6" strokeWidth={2} dot={false} name="排量 (m³/min)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow">
        <h3 className="text-sm font-semibold mb-4 text-gray-600">支撑剂浓度监测 (Proppant Conc.)</h3>
        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" hide />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                itemStyle={{ fontSize: '12px' }}
              />
              <Area type="stepAfter" dataKey="sandConcentration" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} name="砂浓度 (kg/m³)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default FracShaDashboard;
