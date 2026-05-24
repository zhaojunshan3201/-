import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface Props {
  data: any[];
}

const Charts: React.FC<Props> = ({ data }) => {
  return (
    <div className="space-y-4">
      {/* 1. 温度曲线 */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 h-[180px]">
        <h4 className="text-xs font-bold text-gray-600 mb-3 flex items-center space-x-2">
          <div className="w-2 h-2 bg-red-600 rounded-full"></div>
          <span>储层温度 (°C)</span>
        </h4>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis stroke="#9ca3af" fontSize={10} domain={[20, 350]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #dc2626', borderRadius: '4px' }}
              itemStyle={{ color: '#dc2626', fontSize: '11px' }}
              labelStyle={{ display: 'none' }}
            />
            <Line type="monotone" dataKey="temperature" stroke="#dc2626" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 2. 压力曲线 */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 h-[180px]">
        <h4 className="text-xs font-bold text-gray-600 mb-3 flex items-center space-x-2">
          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
          <span>地层压力强度 (MPa)</span>
        </h4>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis stroke="#9ca3af" fontSize={10} domain={[0, 20]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #eab308', borderRadius: '4px' }}
              itemStyle={{ color: '#ca8a04', fontSize: '11px' }}
              labelStyle={{ display: 'none' }}
            />
            <Line type="step" dataKey="pressure" stroke="#eab308" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 3. 累产曲线 */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 h-[180px]">
        <h4 className="text-xs font-bold text-gray-600 mb-3 flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
          <span>累积产油量 (m³)</span>
        </h4>
        <ResponsiveContainer width="100%" height="80%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorOil" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis stroke="#9ca3af" fontSize={10} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #3b82f6', borderRadius: '4px' }}
              itemStyle={{ color: '#3b82f6', fontSize: '11px' }}
              labelStyle={{ display: 'none' }}
            />
            <Area type="monotone" dataKey="cumulativeOil" stroke="#3b82f6" fillOpacity={1} fill="url(#colorOil)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Charts;
