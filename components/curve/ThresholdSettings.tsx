import React from 'react';
import { MetricConfig } from '../../types';
import { Settings, Eye, EyeOff } from 'lucide-react';

interface ThresholdSettingsProps {
  metrics: MetricConfig[];
  onUpdateMetric: (key: string, updates: Partial<MetricConfig>) => void;
}

const ThresholdSettings: React.FC<ThresholdSettingsProps> = ({ metrics, onUpdateMetric }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full overflow-hidden flex flex-col">
      <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
        <Settings className="w-5 h-5 text-gray-600" />
        <h3 className="font-bold text-gray-800">指标参数配置</h3>
      </div>
      
      <div className="overflow-y-auto flex-1 p-4 space-y-4 max-h-[400px]">
        {metrics.map((metric) => (
          <div key={metric.key} className="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: metric.color }}
                />
                <span className="font-medium text-sm text-gray-700 truncate max-w-[120px]" title={metric.key}>
                  {metric.key}
                </span>
              </div>
              <button
                onClick={() => onUpdateMetric(metric.key, { enabled: !metric.enabled })}
                className="text-gray-400 hover:text-gray-600"
                title={metric.enabled ? "隐藏图表" : "显示图表"}
              >
                {metric.enabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>

            {metric.enabled && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">下限报警值</label>
                  <input
                    type="number"
                    value={metric.minThreshold ?? ''}
                    placeholder="无"
                    onChange={(e) => {
                      const val = e.target.value === '' ? undefined : parseFloat(e.target.value);
                      onUpdateMetric(metric.key, { minThreshold: val });
                    }}
                    className="w-full text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-red-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">上限报警值</label>
                  <input
                    type="number"
                    value={metric.maxThreshold ?? ''}
                    placeholder="无"
                    onChange={(e) => {
                      const val = e.target.value === '' ? undefined : parseFloat(e.target.value);
                      onUpdateMetric(metric.key, { maxThreshold: val });
                    }}
                    className="w-full text-xs border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-red-500 outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        ))}

        {metrics.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-4">暂无指标数据</p>
        )}
      </div>
    </div>
  );
};

export default ThresholdSettings;
