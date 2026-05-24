import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface Props {
  stats: { viscosity: number; production: number; microbes: number };
  history: Array<{ time: number; viscosity: number; production: number }>;
}

const MeorDashboard: React.FC<Props> = ({ stats, history }) => {
  return (
    <div className="space-y-4">
      {/* 实时指标 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <h3 className="text-xs font-black text-gray-500 uppercase mb-3">实时监测指标</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-[10px] text-gray-500">原油粘度</div>
            <div className={`text-lg font-black ${stats.viscosity < 50 ? 'text-green-600' : 'text-gray-700'}`}>
              {stats.viscosity.toFixed(1)} <span className="text-xs text-gray-500">mPa·s</span>
            </div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-[10px] text-gray-500">产油速率</div>
            <div className="text-lg font-black text-amber-600">
              {stats.production.toFixed(1)} <span className="text-xs text-gray-500">rel/s</span>
            </div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="text-[10px] text-gray-500">活跃菌群</div>
            <div className="text-lg font-black text-green-600">
              {stats.microbes} <span className="text-xs text-gray-500">单元</span>
            </div>
          </div>
        </div>
      </div>

      {/* 粘度变化图 */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 shadow">
        <h3 className="text-xs font-black text-gray-500 uppercase mb-3">粘度变化趋势</h3>
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="time" stroke="#9ca3af" fontSize={10} />
              <YAxis stroke="#9ca3af" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px', fontSize: '11px' }}
                itemStyle={{ color: '#3b82f6' }}
              />
              <Line type="monotone" dataKey="viscosity" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default MeorDashboard;
