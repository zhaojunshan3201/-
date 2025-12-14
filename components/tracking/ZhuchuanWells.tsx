import React, { useState, useEffect } from 'react';
import { AlertCircle, TrendingDown, TrendingUp, Calendar, MapPin, Droplet } from 'lucide-react';
import { api } from '../../api';

interface ZhuchuanWell {
  id: number;
  wellNo: string;
  block: string;
  status: 'active' | 'monitoring' | 'resolved';
  startDate: string;
  waterContent: number;
  oilProduction: number;
  liquidProduction: number;
  severity: 'high' | 'medium' | 'low';
  notes: string;
  lastUpdate: string;
}

const ZhuchuanWells: React.FC = () => {
  const [wells, setWells] = useState<ZhuchuanWell[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'monitoring' | 'resolved'>('all');
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'high' | 'medium' | 'low'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWells();
  }, []);

  const loadWells = async () => {
    try {
      const res = await api.getZhuchuanWells();
      const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        // 处理 DATE 类型 (YYYY-MM-DD) 和 ISO 格式 (YYYY-MM-DDTHH:mm:ss)
        if (dateStr.includes('T')) {
          return dateStr.split('T')[0];
        }
        return dateStr;
      };
      const mapped = res.items.map((w: any) => ({
        id: w.id,
        wellNo: w.well_no,
        block: w.block,
        status: w.status,
        startDate: formatDate(w.start_date),
        waterContent: w.water_content,
        oilProduction: w.oil_production,
        liquidProduction: w.liquid_production,
        severity: w.severity,
        notes: w.notes || '',
        lastUpdate: w.last_update ? new Date(w.last_update).toLocaleString('zh-CN') : '',
      }));
      setWells(mapped);
    } catch (err) {
      console.error('加载注窜井数据失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredWells = wells.filter(well => {
    const statusMatch = filterStatus === 'all' || well.status === filterStatus;
    const severityMatch = filterSeverity === 'all' || well.severity === filterSeverity;
    return statusMatch && severityMatch;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      active: { bg: 'bg-red-50', text: 'text-red-700', label: '活跃' },
      monitoring: { bg: 'bg-yellow-50', text: 'text-yellow-700', label: '监测中' },
      resolved: { bg: 'bg-green-50', text: 'text-green-700', label: '已解决' },
    };
    const config = statusConfig[status] || statusConfig.monitoring;
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const getSeverityIcon = (severity: string) => {
    if (severity === 'high') return <AlertCircle className="text-red-600" size={18} />;
    if (severity === 'medium') return <AlertCircle className="text-yellow-600" size={18} />;
    return <AlertCircle className="text-blue-600" size={18} />;
  };

  const getSeverityLabel = (severity: string) => {
    const labels: Record<string, string> = {
      high: '严重',
      medium: '中等',
      low: '轻微',
    };
    return labels[severity] || '未知';
  };

  const stats = {
    total: wells.length,
    active: wells.filter(w => w.status === 'active').length,
    monitoring: wells.filter(w => w.status === 'monitoring').length,
    resolved: wells.filter(w => w.status === 'resolved').length,
    highSeverity: wells.filter(w => w.severity === 'high').length,
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded shadow border-l-4 border-red-600">
          <p className="text-xs text-gray-500 font-bold mb-1">总计</p>
          <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
        </div>
        <div className="bg-white p-4 rounded shadow border-l-4 border-red-500">
          <p className="text-xs text-gray-500 font-bold mb-1">活跃</p>
          <p className="text-2xl font-bold text-red-600">{stats.active}</p>
        </div>
        <div className="bg-white p-4 rounded shadow border-l-4 border-yellow-500">
          <p className="text-xs text-gray-500 font-bold mb-1">监测中</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.monitoring}</p>
        </div>
        <div className="bg-white p-4 rounded shadow border-l-4 border-green-500">
          <p className="text-xs text-gray-500 font-bold mb-1">已解决</p>
          <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
        </div>
        <div className="bg-white p-4 rounded shadow border-l-4 border-orange-600">
          <p className="text-xs text-gray-500 font-bold mb-1">严重</p>
          <p className="text-2xl font-bold text-orange-600">{stats.highSeverity}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded shadow border-t-4 border-red-600">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-600 mb-2">状态筛选</label>
            <div className="flex gap-2 flex-wrap">
              {['all', 'active', 'monitoring', 'resolved'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status as any)}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                    filterStatus === status
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {status === 'all' ? '全部' : status === 'active' ? '活跃' : status === 'monitoring' ? '监测中' : '已解决'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-600 mb-2">严重程度</label>
            <div className="flex gap-2 flex-wrap">
              {['all', 'high', 'medium', 'low'].map(severity => (
                <button
                  key={severity}
                  onClick={() => setFilterSeverity(severity as any)}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                    filterSeverity === severity
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {severity === 'all' ? '全部' : severity === 'high' ? '严重' : severity === 'medium' ? '中等' : '轻微'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Wells Table */}
      <div className="bg-white rounded shadow-md overflow-hidden border border-gray-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-700">
            <thead className="bg-orange-50 border-b-2 border-orange-600 text-orange-900">
              <tr>
                <th className="p-3 font-bold">序号</th>
                <th className="p-3 font-bold">井号</th>
                <th className="p-3 font-bold">区块</th>
                <th className="p-3 font-bold">状态</th>
                <th className="p-3 font-bold">严重程度</th>
                <th className="p-3 font-bold">发现日期</th>
                <th className="p-3 font-bold text-center">含水率(%)</th>
                <th className="p-3 font-bold text-center">日产油(t)</th>
                <th className="p-3 font-bold text-center">日产液(t)</th>
                <th className="p-3 font-bold">备注</th>
                <th className="p-3 font-bold">最后更新</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredWells.map((well, index) => (
                <tr key={well.id} className="hover:bg-orange-50/30 transition-colors">
                  <td className="p-3 text-center text-gray-500">{index + 1}</td>
                  <td className="p-3 font-bold text-gray-800">{well.wellNo}</td>
                  <td className="p-3">{well.block}</td>
                  <td className="p-3">{getStatusBadge(well.status)}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded text-xs ${well.severity === 'high' ? 'bg-red-100 text-red-700' : well.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                      {getSeverityLabel(well.severity)}
                    </span>
                  </td>
                  <td className="p-3">{well.startDate}</td>
                  <td className="p-3 text-center">
                    <span className={`font-bold ${well.waterContent > 80 ? 'text-red-600' : well.waterContent > 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {well.waterContent}%
                    </span>
                  </td>
                  <td className="p-3 text-center font-medium">{well.oilProduction}</td>
                  <td className="p-3 text-center font-medium">{well.liquidProduction}</td>
                  <td className="p-3 text-xs text-gray-600 max-w-[150px] truncate">{well.notes}</td>
                  <td className="p-3 text-xs text-gray-500">{well.lastUpdate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredWells.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
            <p>没有符合条件的注窜井</p>
          </div>
        )}
      </div>

      {/* Summary Info */}
      <div className="bg-orange-50 border border-orange-200 rounded p-4">
        <div className="flex gap-2 items-start">
          <AlertCircle className="text-orange-600 flex-shrink-0 mt-0.5" size={20} />
          <div className="text-sm text-orange-800">
            <p className="font-bold mb-1">注窜井管理说明</p>
            <ul className="text-xs space-y-1 list-disc list-inside">
              <li>活跃：新发现或正在处理的注窜井，需要重点关注</li>
              <li>监测中：已采取措施，需要持续监测效果</li>
              <li>已解决：注窜问题已得到控制，生产恢复正常</li>
              <li>严重程度根据含水率变化速度和油产量下降幅度判断</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ZhuchuanWells;
