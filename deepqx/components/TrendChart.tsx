import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { DataPoint, MetricConfig } from '../types';

export type ChartType = 'line' | 'mixed' | 'stacked_area';

interface TrendChartProps {
  data: DataPoint[];
  metrics: MetricConfig[]; // Now accepts an array of metrics
  xAxisKey: string;
  title?: string;
  chartType?: ChartType;
  onToggleMetric?: (key: string) => void;
}

// Custom Dot Component to render Alert Indicators
const CustomizedDot = (props: any) => {
  const { cx, cy, value, min, max, stroke } = props;
  
  if (value === null || value === undefined) return null;
  
  const isHigh = max !== undefined && value > max;
  const isLow = min !== undefined && value < min;
  
  if (!isHigh && !isLow) return null; // No dot for normal values

  return (
    <g>
      {/* Outer pulsing ring */}
      <circle cx={cx} cy={cy} r={8} fill={isHigh ? "#ef4444" : "#f59e0b"} fillOpacity="0.3">
        <animate attributeName="r" from="6" to="12" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
      </circle>
      {/* Solid inner dot */}
      <circle cx={cx} cy={cy} r={4} fill={isHigh ? "#ef4444" : "#f59e0b"} stroke="white" strokeWidth={1} />
    </g>
  );
};

const TrendChart: React.FC<TrendChartProps> = ({ 
  data, 
  metrics, 
  xAxisKey, 
  title, 
  chartType = 'line',
  onToggleMetric
}) => {
  if (metrics.length === 0) return null;

  // Helper to determine if a metric should be rendered as a Bar
  const isBarMetric = (key: string) => {
    return key.includes('开井数') || key.includes('总占产井次');
  };

  // Helper to determine if a metric should be on the Secondary (Right) Axis
  const isSecondaryAxisMetric = (key: string) => {
    return isBarMetric(key) || key.includes('掺油');
  };

  const hasSecondaryAxis = metrics.some(m => isSecondaryAxisMetric(m.key));

  const handleLegendClick = (e: any) => {
    if (onToggleMetric && e && e.dataKey) {
        onToggleMetric(e.dataKey);
    }
  };

  const handleShapeClick = (key: string) => {
    if (onToggleMetric) {
        onToggleMetric(key);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
      <div className="flex flex-col mb-4 px-2">
        <div className="flex items-center justify-between mb-2">
            {title && (
                <h3 className="font-bold text-lg text-[#C8102E] border-l-4 border-[#FFC90E] pl-2">
                {title}
                </h3>
            )}
            <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-1 rounded-full border border-gray-100">
                💡 红色/橙色闪烁点表示数据超限
            </span>
        </div>
        
        {/* Metric Summary Tags */}
        <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            {metrics.filter(m => m.enabled).map(m => (
                <div key={m.key} className="flex flex-col">
                     <span className="font-medium flex items-center gap-1" style={{ color: m.color }}>
                        {m.key}
                     </span>
                     <div className="flex gap-2 pl-2 text-[10px]">
                        {m.minThreshold !== undefined && <span className="text-orange-600 bg-orange-50 px-1 rounded">下限: {m.minThreshold}</span>}
                        {m.maxThreshold !== undefined && <span className="text-red-600 bg-red-50 px-1 rounded">上限: {m.maxThreshold}</span>}
                     </div>
                </div>
            ))}
        </div>
      </div>
      
      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            
            <XAxis 
              dataKey={xAxisKey} 
              tick={{ fontSize: 12, fill: '#6b7280' }} 
              axisLine={{ stroke: '#e5e7eb' }}
            />
            
            {/* Primary Y Axis (Left) */}
            <YAxis 
              yAxisId="left"
              tick={{ fontSize: 12, fill: '#6b7280' }} 
              axisLine={{ stroke: '#e5e7eb' }}
              domain={['auto', 'auto']}
            />

            {/* Secondary Y Axis (Right) */}
            {hasSecondaryAxis && (
                <YAxis 
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 12, fill: '#6b7280' }} 
                    axisLine={{ stroke: '#e5e7eb' }}
                    domain={['auto', 'auto']}
                />
            )}

            <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            />
            
            <Legend 
                wrapperStyle={{ paddingTop: '10px', cursor: 'pointer' }}
                onClick={handleLegendClick}
                formatter={(value, entry: any) => {
                    const isHidden = metrics.find(m => m.key === value)?.enabled === false;
                    return <span style={{ color: isHidden ? '#9ca3af' : '#374151', textDecoration: isHidden ? 'line-through' : 'none' }}>{value}</span>;
                }}
            />
            
            {metrics.map((metric) => {
                const isBar = chartType === 'mixed' && isBarMetric(metric.key);
                const axisId = isSecondaryAxisMetric(metric.key) && hasSecondaryAxis ? "right" : "left";
                const isHidden = !metric.enabled;

                if (chartType === 'stacked_area') {
                    return (
                        <Area
                            key={metric.key}
                            type="monotone"
                            dataKey={metric.key}
                            name={metric.key}
                            fill={metric.color}
                            stroke={metric.color}
                            stackId="1"
                            yAxisId="left"
                            fillOpacity={isHidden ? 0 : 0.6}
                            strokeOpacity={isHidden ? 0 : 1}
                            hide={isHidden}
                            onClick={() => handleShapeClick(metric.key)}
                            cursor="pointer"
                        />
                    );
                }

                if (isBar) {
                    return (
                        <Bar
                            key={metric.key}
                            dataKey={metric.key}
                            name={metric.key}
                            fill={metric.color}
                            barSize={20}
                            yAxisId={axisId}
                            hide={isHidden}
                            onClick={() => handleShapeClick(metric.key)}
                            cursor="pointer"
                        />
                    );
                }

                // Default to Line
                return (
                    <Line
                        key={metric.key}
                        type="monotone"
                        dataKey={metric.key}
                        name={metric.key}
                        stroke={metric.color}
                        strokeWidth={2}
                        activeDot={{ r: 6, onClick: () => handleShapeClick(metric.key), style: { cursor: 'pointer' } }}
                        // Enable custom dot for alerts
                        dot={<CustomizedDot min={metric.minThreshold} max={metric.maxThreshold} />}
                        yAxisId={axisId}
                        hide={isHidden}
                        onClick={() => handleShapeClick(metric.key)}
                        cursor="pointer"
                    />
                );
            })}

            {/* Threshold Lines */}
            {metrics.filter(m => m.enabled).map((metric) => {
                 const axisId = isSecondaryAxisMetric(metric.key) && hasSecondaryAxis ? "right" : "left";
                 
                 return (
                    <React.Fragment key={`lines-${metric.key}`}>
                        {metric.maxThreshold !== undefined && (
                        <ReferenceLine 
                            y={metric.maxThreshold} 
                            yAxisId={axisId}
                            label={{ 
                                value: '上限', 
                                position: 'insideTopRight', 
                                fill: '#ef4444', 
                                fontSize: 10,
                                fontWeight: 'bold'
                            }} 
                            stroke="#ef4444" 
                            strokeDasharray="3 3" 
                            opacity={0.5}
                        />
                        )}
                        {metric.minThreshold !== undefined && (
                        <ReferenceLine 
                            y={metric.minThreshold} 
                            yAxisId={axisId}
                            label={{ 
                                value: '下限', 
                                position: 'insideBottomRight', 
                                fill: '#f59e0b', 
                                fontSize: 10,
                                fontWeight: 'bold' 
                            }} 
                            stroke="#f59e0b" 
                            strokeDasharray="3 3" 
                            opacity={0.5}
                        />
                        )}
                    </React.Fragment>
                 )
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrendChart;