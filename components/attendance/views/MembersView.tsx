import React, { useState } from 'react';
import { Member } from '../types';
import { Plus, Edit2, Trash2, UserPlus } from 'lucide-react';

interface MembersViewProps {
  members: Member[];
  onAdd: (m: Member) => void;
  onUpdate: (m: Member) => void;
  onRemove: (id: string) => void;
  readOnly?: boolean;
}

const MembersView: React.FC<MembersViewProps> = ({ members, onAdd, onUpdate, onRemove, readOnly = false }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ 
    name: '', 
    position: '', 
    annualLeaveEntitlement: 5, 
    isWellDutyRequired: true,
    isDutyRequired: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      onUpdate({ ...formData, id: editingId });
      setEditingId(null);
    } else {
      onAdd({ ...formData, id: Math.random().toString(36).substr(2, 9) });
      setIsAdding(false);
    }
    setFormData({ name: '', position: '', annualLeaveEntitlement: 5, isWellDutyRequired: true, isDutyRequired: true });
  };

  const startEdit = (m: Member) => {
    setEditingId(m.id);
    setFormData({ 
      name: m.name, 
      position: m.position, 
      annualLeaveEntitlement: m.annualLeaveEntitlement,
      isWellDutyRequired: m.isWellDutyRequired || false,
      isDutyRequired: m.isDutyRequired || false
    });
    setIsAdding(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">班组人员{readOnly ? '信息' : '管理'}</h2>
          <p className="text-gray-500 text-sm">{readOnly ? '查看作业班组人员名单及考核配置' : '维护作业班组名单，并指定各项考核与值班对象'}</p>
        </div>
        {!readOnly && (
          <button 
            onClick={() => { setIsAdding(true); setEditingId(null); setFormData({ name: '', position: '', annualLeaveEntitlement: 5, isWellDutyRequired: true, isDutyRequired: true }); }}
            className="px-4 py-2 bg-red-700 text-white rounded-lg font-bold shadow-md flex items-center gap-2 hover:bg-red-800 transition-colors"
          >
            <UserPlus size={18} />
            新增成员
          </button>
        )}
      </div>

      {!readOnly && (isAdding || editingId) && (
        <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Edit2 size={18} className="text-blue-500" />
            {editingId ? '编辑成员信息' : '添加新成员'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">姓名</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-medium outline-none focus:border-red-500"
                  placeholder="输入姓名"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">岗位角色</label>
                <input 
                  type="text" 
                  value={formData.position} 
                  onChange={e => setFormData({...formData, position: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-medium outline-none focus:border-red-500"
                  placeholder="如：技术员/操作工"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">年度年假额度 (天)</label>
                <input 
                  type="number" 
                  value={formData.annualLeaveEntitlement} 
                  onChange={e => setFormData({...formData, annualLeaveEntitlement: parseInt(e.target.value) || 0})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-medium outline-none focus:border-red-500"
                  min="0"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">上井任务考核人员</p>
                  <p className="text-xs text-gray-400">开启后，该成员需遵守"每周上井一次"考核</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, isWellDutyRequired: !formData.isWellDutyRequired})}
                  className={`w-12 h-6 rounded-full relative transition-all ${formData.isWellDutyRequired ? 'bg-green-500' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all shadow ${formData.isWellDutyRequired ? 'left-6' : 'left-0.5'}`}></div>
                </button>
              </div>

              <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">参与值班轮转</p>
                  <p className="text-xs text-gray-400">开启后，该成员将进入周末/节假日值班序列</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, isDutyRequired: !formData.isDutyRequired})}
                  className={`w-12 h-6 rounded-full relative transition-all ${formData.isDutyRequired ? 'bg-blue-500' : 'bg-gray-300'}`}
                >
                  <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-all shadow ${formData.isDutyRequired ? 'left-6' : 'left-0.5'}`}></div>
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" className="flex-1 bg-gray-800 text-white font-bold py-3 rounded-lg hover:bg-gray-900 transition-colors">保存信息</button>
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-6 bg-gray-100 text-gray-500 font-bold py-3 rounded-lg hover:bg-gray-200 transition-colors">取消</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {members.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <UserPlus size={32} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-600 mb-2">暂无班组成员</h3>
            <p className="text-gray-400 text-sm mb-4">
              {readOnly ? '请联系管理员在后台添加班组成员' : '点击上方"新增成员"按钮添加第一位班组成员'}
            </p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase">人员姓名</th>
                <th className="px-4 py-4 font-bold text-gray-500 text-xs uppercase">岗位</th>
                <th className="px-4 py-4 font-bold text-gray-500 text-xs uppercase text-center">专项考核</th>
                <th className="px-4 py-4 font-bold text-gray-500 text-xs uppercase text-center">值班资格</th>
                {!readOnly && <th className="px-6 py-4 font-bold text-gray-500 text-xs uppercase text-right">管理操作</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {members.map(m => (
                <tr key={m.id} className="hover:bg-gray-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 font-bold">
                        {m.name.charAt(0)}
                      </div>
                      <div className="font-bold text-gray-800">{m.name}</div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className="px-2 py-1 bg-gray-100 rounded text-xs font-bold text-gray-600">
                      {m.position}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    {m.isWellDutyRequired && (
                      <span className="px-2 py-1 bg-green-50 text-green-600 rounded text-xs font-bold border border-green-100">上井</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    {m.isDutyRequired ? (
                      <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs font-bold border border-blue-100">参与轮转</span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-400 rounded text-xs font-bold">不参与</span>
                    )}
                  </td>
                  {!readOnly && (
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => startEdit(m)} className="w-8 h-8 rounded-lg bg-gray-50 text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-all flex items-center justify-center">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => onRemove(m.id)} className="w-8 h-8 rounded-lg bg-gray-50 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-all flex items-center justify-center">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default MembersView;
