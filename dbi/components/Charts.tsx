import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { ComparisonResult, SummaryStats } from '../types';
import { binData } from '../utils/helpers';

interface Props {
  results: ComparisonResult[];
  summary: SummaryStats[];
}

// PetroChina Colors: Red (#E31D2B), Yellow (#FFC20E)
// Supplemented with neutrals and supporting colors
const COLORS = ['#D71920', '#F2C02D', '#2E8B57', '#FF8042', '#8884d8', '#82ca9d'];

const Charts: React.FC<Props> = ({ results, summary }) => {
  if (results.length === 0) return <div className="p-10 text-center text-gray-500">请先执行分析以查看图表</div>;

  // 1. Oil Diff Histogram
  const oilDiffs = results.map(r => r.diffOil);
  const oilBins = binData(oilDiffs, 15);

  // 2. Pie Chart (Increase vs Decrease)
  const pieData = [
    { name: '增产', value: results.filter(r => r.diffOil > 0).length },
    { name: '减产', value: results.filter(r => r.diffOil < 0).length },
    { name: '稳定', value: results.filter(r => r.diffOil === 0).length },
  ];

  // 3. Reasons (Increase)
  const increaseReasons = summary.filter(s => 
    ['转抽开', '注窜开', '检泵开', '含水下降', '其他增产'].includes(s.category)
  );

  // 4. Reasons (Decrease)
  const decreaseReasons = summary.filter(s => 
    ['转抽开(措施递减)', '含水上升', '注窜', '转注', '老井递减', '待检泵', '其他减产'].includes(s.category)
  );

  // 5. Water Diff Histogram
  const waterDiffs = results.map(r => r.diffWater);
  const waterBins = binData(waterDiffs, 15);

  // 6. Scatter
  const scatterData = results.map(r => ({ x: r.diffWater, y: r.diffOil, name: r.wellName }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-4">
      
      {/* Chart 1: Oil Diff Distribution */}
      <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
        <h3 className="text-md font-bold mb-4 text-gray-800 text-center">日产油差值分布</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={oilBins}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" label={{ value: '差值 (吨)', position: 'insideBottom', offset: -5 }} tick={{fontSize: 10}} />
              <YAxis label={{ value: '井数', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#D71920" name="井数" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Status Pie */}
      <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
        <h3 className="text-md font-bold mb-4 text-gray-800 text-center">油井产量状态分布</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 3: Increment Reasons */}
      <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
        <h3 className="text-md font-bold mb-4 text-gray-800 text-center">增产原因分析 (日产油总差值)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={increaseReasons} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="category" type="category" width={100} tick={{fontSize: 10}} />
              <Tooltip />
              <Bar dataKey="diffOil" fill="#D71920" name="增油量" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

       {/* Chart 4: Decrement Reasons */}
       <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
        <h3 className="text-md font-bold mb-4 text-gray-800 text-center">减产原因分析 (日产油总差值)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={decreaseReasons} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="category" type="category" width={120} tick={{fontSize: 10}} />
              <Tooltip />
              <Bar dataKey="diffOil" fill="#2E8B57" name="减油量" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 5: Water Diff Distribution */}
      <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
        <h3 className="text-md font-bold mb-4 text-gray-800 text-center">含水差值分布</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={waterBins}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" label={{ value: '差值 (%)', position: 'insideBottom', offset: -5 }} tick={{fontSize: 10}} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#F2C02D" name="井数" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 6: Water vs Oil Scatter */}
      <div className="bg-white p-4 rounded shadow-md border-t-2 border-red-600">
        <h3 className="text-md font-bold mb-4 text-gray-800 text-center">含水差值 vs 日产油差值</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart>
              <CartesianGrid />
              <XAxis type="number" dataKey="x" name="含水差值" unit="%" label={{ value: '含水差值', position: 'insideBottom', offset: -5 }} />
              <YAxis type="number" dataKey="y" name="油差值" unit="t" label={{ value: '油差值', angle: -90, position: 'insideLeft' }} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter name="井" data={scatterData} fill="#D71920" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default Charts;