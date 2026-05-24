
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ProductionPoint } from '../types';

interface Props {
  data: ProductionPoint[];
}

const ProductionChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="bg-[#1a1a1a] p-8 rounded-sm border-t border-white/5 shadow-2xl h-[400px]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1.5 h-5 bg-[#FFD100]" />
        <h3 className="text-lg font-bold text-white uppercase tracking-widest">生产动态综合监控图 (Real-time Monitoring)</h3>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="2 2" stroke="#333" />
          <XAxis 
            dataKey="time" 
            label={{ value: '注气时长 (Day)', position: 'insideBottom', offset: -10, fill: '#666', fontSize: 10, fontWeight: 'bold' }} 
            stroke="#444"
            fontSize={11}
            tick={{ fill: '#666' }}
          />
          <YAxis 
            yAxisId="left"
            label={{ value: '产量 (m³/d)', angle: -90, position: 'insideLeft', fill: '#FFD100', fontSize: 10, fontWeight: 'bold' }} 
            stroke="#FFD100"
            fontSize={11}
            tick={{ fill: '#FFD100' }}
          />
          <YAxis 
            yAxisId="right" 
            orientation="right" 
            label={{ value: '累计 (10⁴ m³)', angle: 90, position: 'insideRight', fill: '#E60012', fontSize: 10, fontWeight: 'bold' }} 
            stroke="#E60012"
            fontSize={11}
            tick={{ fill: '#E60012' }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '0px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
            itemStyle={{ fontSize: '11px', fontWeight: 'bold' }}
            labelStyle={{ color: '#FFD100', marginBottom: '5px' }}
          />
          <Legend wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', paddingTop: '20px' }} verticalAlign="bottom" />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="oilRate" 
            name="日产油水平" 
            stroke="#FFD100" 
            strokeWidth={3}
            dot={false} 
            isAnimationActive={false}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="cumulativeOil" 
            name="阶段累产油" 
            stroke="#E60012" 
            strokeWidth={3}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ProductionChart;
