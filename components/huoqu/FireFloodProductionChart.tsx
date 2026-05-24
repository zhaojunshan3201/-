import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ProductionPoint } from './types';

interface Props {
  data: ProductionPoint[];
}

const FireFloodProductionChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm h-[320px]">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-5 bg-red-700" />
        <h3 className="text-base font-bold text-gray-800">生产动态监控图</h3>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="time" 
            label={{ value: '注气时长 (Day)', position: 'insideBottom', offset: -10, fill: '#6b7280', fontSize: 10, fontWeight: 'bold' }} 
            stroke="#d1d5db"
            fontSize={11}
            tick={{ fill: '#6b7280' }}
          />
          <YAxis 
            yAxisId="left"
            label={{ value: '产量 (m³/d)', angle: -90, position: 'insideLeft', fill: '#b91c1c', fontSize: 10, fontWeight: 'bold' }} 
            stroke="#b91c1c"
            fontSize={11}
            tick={{ fill: '#b91c1c' }}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            label={{ value: '累计 (10⁴ m³)', angle: 90, position: 'insideRight', fill: '#ca8a04', fontSize: 10, fontWeight: 'bold' }} 
            stroke="#ca8a04"
            fontSize={11}
            tick={{ fill: '#ca8a04' }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
            labelStyle={{ color: '#374151', marginBottom: '5px' }}
          />
          <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '10px' }} verticalAlign="bottom" />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="oilRate" 
            name="日产油水平" 
            stroke="#b91c1c" 
            strokeWidth={2}
            dot={false} 
            isAnimationActive={false}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="cumulativeOil" 
            name="阶段累产油" 
            stroke="#ca8a04" 
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default FireFloodProductionChart;
