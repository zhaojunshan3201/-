import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { WaterFloodProductionData } from './types';

interface DashboardProps {
  data: WaterFloodProductionData[];
}

const WaterFloodDashboard: React.FC<DashboardProps> = ({ data }) => {
  const current = data[data.length - 1];
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-lg border border-blue-200 shadow-sm">
          <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider font-bold">产油速度</p>
          <p className="text-2xl font-bold text-blue-600">{current?.oilRate.toFixed(1)} <span className="text-xs font-normal">m³/d</span></p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-green-200 shadow-sm">
          <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider font-bold">综合含水</p>
          <p className="text-2xl font-bold text-green-600">{current?.waterCut.toFixed(1)} <span className="text-xs font-normal">%</span></p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-sky-200 shadow-sm">
          <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider font-bold">注水强度</p>
          <p className="text-2xl font-bold text-sky-600">{current?.injectionRate.toFixed(1)} <span className="text-xs font-normal">m³/d</span></p>
        </div>
        <div className="bg-white p-4 rounded-lg border border-amber-200 shadow-sm">
          <p className="text-gray-500 text-xs mb-1 uppercase tracking-wider font-bold">地层压力</p>
          <p className="text-2xl font-bold text-amber-600">{current?.reservoirPressure.toFixed(2)} <span className="text-xs font-normal">MPa</span></p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm h-[280px]">
        <h3 className="text-sm font-bold mb-4 text-gray-800">产油/产水动态曲线</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorOilWf" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="time" stroke="#9ca3af" fontSize={10} />
            <YAxis stroke="#9ca3af" fontSize={10} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} />
            <Area type="monotone" dataKey="oilRate" name="日产油" stroke="#3b82f6" fillOpacity={1} fill="url(#colorOilWf)" strokeWidth={2} />
            <Area type="monotone" dataKey="waterRate" name="日产水" stroke="#10b981" fillOpacity={0} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm h-[220px]">
        <h3 className="text-sm font-bold mb-4 text-gray-800">压力平衡监测</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="time" stroke="#9ca3af" fontSize={10} />
            <YAxis stroke="#9ca3af" fontSize={10} domain={['dataMin - 1', 'dataMax + 1']} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              itemStyle={{ fontSize: '12px' }}
            />
            <Line type="step" dataKey="reservoirPressure" name="地层压力" stroke="#f59e0b" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WaterFloodDashboard;
