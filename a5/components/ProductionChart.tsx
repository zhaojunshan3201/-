
import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PRODUCTION_DATA } from '../constants';

const ProductionChart: React.FC = () => {
  // State to manage visibility of data series
  const [visibleSeries, setVisibleSeries] = useState({
    assisted: true,
    steamOnly: true,
  });

  const handleLegendClick = (o: any) => {
    const { dataKey } = o;
    setVisibleSeries(prev => ({
      ...prev,
      [dataKey]: !prev[dataKey as keyof typeof visibleSeries],
    }));
  };

  // Custom Tooltip component for better visual integration
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 border border-slate-700 p-3 rounded-lg shadow-xl backdrop-blur-md">
          <p className="text-slate-400 text-xs mb-2 font-bold uppercase tracking-wider">第 {label} 天</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center gap-3 py-1">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-slate-300 text-sm flex-grow">{entry.name}:</span>
              <span className="text-white text-sm font-bold">{entry.value} t/d</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 h-[300px] flex flex-col">
      <div className="flex justify-between items-center mb-4 px-2">
        <h4 className="text-sm font-medium text-slate-400">周期产油量对比 (单位: t/d)</h4>
        <span className="text-[10px] text-slate-500 bg-slate-900/50 px-2 py-0.5 rounded border border-slate-700">
          点击图例切换视图
        </span>
      </div>
      <div className="flex-grow">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={PRODUCTION_DATA} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis 
              dataKey="day" 
              stroke="#94a3b8" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              label={{ value: '天数 (Days)', position: 'insideBottomRight', offset: -5, fill: '#64748b', fontSize: 10 }}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(value) => `${value}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              verticalAlign="top" 
              align="right"
              height={36}
              onClick={handleLegendClick}
              wrapperStyle={{ cursor: 'pointer', paddingBottom: '10px' }}
              formatter={(value, entry: any) => {
                const isHidden = !visibleSeries[entry.dataKey as keyof typeof visibleSeries];
                return (
                  <span className={`text-xs select-none transition-opacity duration-300 ${isHidden ? 'opacity-30' : 'opacity-100 font-bold'}`}>
                    {value}
                  </span>
                );
              }}
            />
            <Line 
              type="monotone" 
              dataKey="assisted" 
              name="注氮气辅助" 
              stroke="#10b981" 
              strokeWidth={3} 
              dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#0f172a' }} 
              activeDot={{ r: 7, strokeWidth: 0 }}
              hide={!visibleSeries.assisted}
              animationDuration={1000}
            />
            <Line 
              type="monotone" 
              dataKey="steamOnly" 
              name="常规蒸汽" 
              stroke="#ef4444" 
              strokeDasharray="5 5" 
              strokeWidth={2} 
              dot={{ r: 3, fill: '#ef4444', strokeWidth: 2, stroke: '#0f172a' }}
              activeDot={{ r: 5, strokeWidth: 0 }}
              hide={!visibleSeries.steamOnly}
              animationDuration={1000}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ProductionChart;
