import React, { useEffect, useState } from 'react';
import { MOCK_SITUATIONS } from '../constants';
import { Filter, Search } from 'lucide-react';
import { api } from '../api';
import { KeySituation } from '../types';

const KeySituations: React.FC = () => {
  const [items, setItems] = useState<KeySituation[]>(MOCK_SITUATIONS);

  useEffect(() => {
    api
      .situations()
      .then((res) => {
        const mapped = res.items.map((i: any) => ({
          id: i.id,
          name: i.name,
          category: i.category,
          date: i.date,
          publisher: i.publisher,
          status: i.status,
          details: i.details,
        })) as KeySituation[];
        setItems(mapped);
      })
      .catch(() => setItems(MOCK_SITUATIONS));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="bg-white border-l-4 border-red-700 pl-4 py-2 shadow-sm rounded-r-sm">
           <h2 className="text-xl font-bold text-red-800">重点情况督办</h2>
           <p className="text-xs text-gray-500">Key Situation Supervision</p>
        </div>
        
        <div className="flex gap-2">
           <div className="relative">
             <input type="text" placeholder="搜索情况..." className="pl-9 pr-4 py-2 border border-gray-300 rounded-sm focus:outline-none focus:border-red-700 text-sm" />
             <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
           </div>
           <button className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-sm text-sm text-gray-700 hover:bg-gray-50">
              <Filter size={16} /> 筛选
           </button>
        </div>
      </div>

      <div className="bg-white rounded-sm shadow-md border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-red-800 text-white text-sm">
              <th className="p-4 font-medium border-r border-red-700">序号</th>
              <th className="p-4 font-medium border-r border-red-700 w-1/4">事项名称</th>
              <th className="p-4 font-medium border-r border-red-700">业务类别</th>
              <th className="p-4 font-medium border-r border-red-700">发布日期</th>
              <th className="p-4 font-medium border-r border-red-700">责任部门</th>
              <th className="p-4 font-medium border-r border-red-700">执行状态</th>
              <th className="p-4 font-medium">详情摘要</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {items.map((item, index) => (
              <tr key={item.id} className="even:bg-gray-50 hover:bg-yellow-50 transition-colors border-b border-gray-100">
                <td className="p-4 text-center text-gray-500">{index + 1}</td>
                <td className="p-4 font-bold text-gray-800">{item.name}</td>
                <td className="p-4">
                   <span className="px-2 py-1 bg-white border border-gray-200 rounded text-xs text-gray-600 shadow-sm">
                     {item.category}
                   </span>
                </td>
                <td className="p-4 font-mono text-gray-600">{item.date}</td>
                <td className="p-4 text-gray-800">{item.publisher}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border
                    ${item.status === '进行时' ? 'bg-blue-50 text-blue-700 border-blue-200' : 
                      item.status === '完成' ? 'bg-green-50 text-green-700 border-green-200' : 
                      'bg-red-50 text-red-700 border-red-200'}`}>
                    {item.status}
                  </span>
                </td>
                <td className="p-4 text-gray-500 max-w-xs truncate">{item.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center text-sm text-gray-600">
           <span>显示 1 到 {MOCK_SITUATIONS.length} 条，共 {MOCK_SITUATIONS.length} 条</span>
           <div className="flex gap-1">
              <button className="px-3 py-1 border rounded bg-white hover:bg-gray-100 disabled:opacity-50">上一页</button>
              <button className="px-3 py-1 border rounded bg-red-700 text-white">1</button>
              <button className="px-3 py-1 border rounded bg-white hover:bg-gray-100 disabled:opacity-50">下一页</button>
           </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-sm">
           <h4 className="font-bold text-blue-800 mb-2">说明：进行时</h4>
           <p className="text-blue-600 opacity-80">任务正在按计划执行中，请定期更新进度。</p>
        </div>
        <div className="bg-green-50 border border-green-200 p-4 rounded-sm">
           <h4 className="font-bold text-green-800 mb-2">说明：完成</h4>
           <p className="text-green-600 opacity-80">任务已闭环，资料已归档。</p>
        </div>
        <div className="bg-red-50 border border-red-200 p-4 rounded-sm">
           <h4 className="font-bold text-red-800 mb-2">说明：未完成/滞后</h4>
           <p className="text-red-600 opacity-80">任务超期或暂停，需提交情况说明。</p>
        </div>
      </div>
    </div>
  );
};

export default KeySituations;
