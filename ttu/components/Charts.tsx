
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface Props {
  data: any[];
}

const Charts: React.FC<Props> = ({ data }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[320px]">
      {/* 1. 温度曲线 */}
      <div className="glass-panel p-5 rounded-lg border-b-2 border-[#D7000F]/30 bg-slate-950/20">
        <h4 className="text-[10px] font-black text-slate-500 mb-4 uppercase tracking-[0.2em] flex items-center space-x-2">
          <div className="w-2 h-2 bg-[#D7000F] rounded-full shadow-[0_0_8px_#D7000F]"></div>
          <span>储层温度 (°C)</span>
        </h4>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis stroke="#475569" fontSize={9} domain={[20, 350]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#020617', border: '1px solid #D7000F', borderRadius: '4px' }}
              itemStyle={{ color: '#D7000F', fontSize: '11px' }}
              labelStyle={{ display: 'none' }}
            />
            <Line type="monotone" dataKey="temperature" stroke="#D7000F" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 2. 压力曲线 (新增，用于观察多轮次锯齿波) */}
      <div className="glass-panel p-5 rounded-lg border-b-2 border-[#FDC400]/30 bg-slate-950/20">
        <h4 className="text-[10px] font-black text-slate-500 mb-4 uppercase tracking-[0.2em] flex items-center space-x-2">
          <div className="w-2 h-2 bg-[#FDC400] rounded-full shadow-[0_0_8px_#FDC400]"></div>
          <span>地层压力强度 (MPa)</span>
        </h4>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis stroke="#475569" fontSize={9} domain={[0, 20]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#020617', border: '1px solid #FDC400', borderRadius: '4px' }}
              itemStyle={{ color: '#FDC400', fontSize: '11px' }}
              labelStyle={{ display: 'none' }}
            />
            <Line type="step" dataKey="pressure" stroke="#FDC400" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* 3. 累产曲线 */}
      <div className="glass-panel p-5 rounded-lg border-b-2 border-blue-500/30 bg-slate-950/20">
        <h4 className="text-[10px] font-black text-slate-500 mb-4 uppercase tracking-[0.2em] flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_#3b82f6]"></div>
          <span>累积产油量 (m³)</span>
        </h4>
        <ResponsiveContainer width="100%" height="80%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorOil" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis stroke="#475569" fontSize={9} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#020617', border: '1px solid #3b82f6', borderRadius: '4px' }}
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
