
import React, { useState } from 'react';
import { Member } from '../types';

interface MembersViewProps {
  members: Member[];
  onAdd: (m: Member) => void;
  onUpdate: (m: Member) => void;
  onRemove: (id: string) => void;
}

const MembersView: React.FC<MembersViewProps> = ({ members, onAdd, onUpdate, onRemove }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ 
    name: '', 
    position: '', 
    annualLeaveEntitlement: 5, 
    isWellDutyRequired: true,
    isDutyRequired: true // 默认开启值班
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
    <div className="space-y-10 animate-fadeIn">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">班组人员管理</h2>
          <p className="text-slate-500 font-medium">维护作业班组名单，并指定各项考核与值班对象</p>
        </div>
        <button 
          onClick={() => { setIsAdding(true); setEditingId(null); setFormData({ name: '', position: '', annualLeaveEntitlement: 5, isWellDutyRequired: true, isDutyRequired: true }); }}
          className="px-6 py-3 bg-[#E60012] text-white rounded-2xl font-black shadow-xl shadow-red-500/20 flex items-center gap-2"
        >
          <i className="fas fa-plus"></i>
          新增成员
        </button>
      </div>

      {(isAdding || editingId) && (
        <div className="bg-white p-8 rounded-[36px] border border-slate-200 shadow-lg animate-fadeIn">
          <h3 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
            <i className="fas fa-user-pen text-blue-500"></i>
            {editingId ? '编辑成员信息' : '添加新成员'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">姓名</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none"
                  placeholder="输入姓名"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">岗位角色</label>
                <input 
                  type="text" 
                  value={formData.position} 
                  onChange={e => setFormData({...formData, position: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none"
                  placeholder="如：技术员/操作工"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">年度年假额度 (天)</label>
                <input 
                  type="number" 
                  value={formData.annualLeaveEntitlement} 
                  onChange={e => setFormData({...formData, annualLeaveEntitlement: parseInt(e.target.value) || 0})}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none"
                  min="0"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex-1">
                  <p className="text-sm font-black text-slate-800">上井任务考核人员</p>
                  <p className="text-[10px] text-slate-400 font-bold">开启后，该成员需遵守“每周上井一次”考核</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, isWellDutyRequired: !formData.isWellDutyRequired})}
                  className={`w-14 h-8 rounded-full relative transition-all ${formData.isWellDutyRequired ? 'bg-emerald-500' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${formData.isWellDutyRequired ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>

              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div className="flex-1">
                  <p className="text-sm font-black text-slate-800">参与值班轮转</p>
                  <p className="text-[10px] text-slate-400 font-bold">开启后，该成员将进入周末/节假日值班序列</p>
                </div>
                <button 
                  type="button"
                  onClick={() => setFormData({...formData, isDutyRequired: !formData.isDutyRequired})}
                  className={`w-14 h-8 rounded-full relative transition-all ${formData.isDutyRequired ? 'bg-blue-500' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all shadow-md ${formData.isDutyRequired ? 'left-7' : 'left-1'}`}></div>
                </button>
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" className="flex-1 bg-slate-900 text-white font-black py-4 rounded-2xl shadow-lg">保存信息</button>
              <button type="button" onClick={() => { setIsAdding(false); setEditingId(null); }} className="px-6 bg-slate-100 text-slate-500 font-bold py-4 rounded-2xl">取消</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[40px] border border-slate-200/60 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-8 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest">人员姓名</th>
              <th className="px-6 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest">岗位</th>
              <th className="px-6 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center">专项考核</th>
              <th className="px-6 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-center">值班资格</th>
              <th className="px-8 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest text-right">管理操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {members.map(m => (
              <tr key={m.id} className="hover:bg-slate-50 transition-all group">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 font-black text-xl">
                      {m.name.charAt(0)}
                    </div>
                    <div className="font-black text-slate-900 text-lg">{m.name}</div>
                  </div>
                </td>
                <td className="px-6 py-6">
                  <span className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-black text-slate-600 uppercase tracking-tighter">
                    {m.position}
                  </span>
                </td>
                <td className="px-6 py-6 text-center">
                  {m.isWellDutyRequired && (
                    <span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded text-[9px] font-black uppercase border border-emerald-100">上井</span>
                  )}
                </td>
                <td className="px-6 py-6 text-center">
                  {m.isDutyRequired ? (
                    <span className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-blue-100">参与轮转</span>
                  ) : (
                    <span className="px-3 py-1.5 bg-slate-100 text-slate-400 rounded-lg text-[10px] font-black uppercase tracking-widest">不参与</span>
                  )}
                </td>
                <td className="px-8 py-6 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => startEdit(m)} className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-all flex items-center justify-center">
                      <i className="fas fa-edit text-xs"></i>
                    </button>
                    <button onClick={() => onRemove(m.id)} className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-all flex items-center justify-center">
                      <i className="fas fa-trash-alt text-xs"></i>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MembersView;
