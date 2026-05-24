
import React, { useState, useMemo } from 'react';
import { Member, LeaveRecord, LeaveType, Holiday, WorkdayShift } from '../types';
import { isRestDay } from '../utils/dateUtils';
import { fetchChineseHolidays } from '../services/geminiService';

interface LeaveViewProps {
  members: Member[];
  leaves: LeaveRecord[];
  holidays: Holiday[];
  shifts: WorkdayShift[];
  onSave: (record: LeaveRecord) => void;
  onDelete: (id: string) => void;
  onSyncHolidays: (h: Holiday[], s: WorkdayShift[]) => void;
}

const LeaveView: React.FC<LeaveViewProps> = ({ members, leaves, holidays, shifts, onSave, onDelete, onSyncHolidays }) => {
  const currentSystemYear = new Date().getFullYear();
  const [viewYear, setViewYear] = useState(currentSystemYear);
  const [formData, setFormData] = useState({
    memberId: '',
    date: new Date().toISOString().split('T')[0],
    type: LeaveType.FULL_DAY,
    reason: ''
  });
  const [isSyncing, setIsSyncing] = useState(false);

  // 动态生成年份选项，前后5年
  const yearOptions = useMemo(() => {
    const options = [];
    for (let i = currentSystemYear - 5; i <= currentSystemYear + 5; i++) {
      options.push(i);
    }
    return options;
  }, [currentSystemYear]);

  const handleSyncHolidays = async () => {
    if (!confirm(`是否调用 DeepSeek 引擎同步 ${viewYear} 年国家法定节假日及调休补班安排？\n这将确保请假核算排除正确的休息日。`)) return;
    
    setIsSyncing(true);
    try {
      const result = await fetchChineseHolidays(viewYear);
      const h: Holiday[] = result.holidays.map((i: any) => ({ id: Math.random().toString(36).substr(2, 9), ...i }));
      const s: WorkdayShift[] = result.shifts.map((i: any) => ({ id: Math.random().toString(36).substr(2, 9), ...i }));
      onSyncHolidays(h, s);
      alert('DeepSeek 智能同步成功！');
    } catch (e) {
      alert('同步失败，请检查网络或 DeepSeek API 额度。');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.reason) return;

    if (formData.type === LeaveType.ANNUAL && isRestDay(formData.date, holidays, shifts)) {
      alert('年休假只在工作日计入，周末或法定节假日不占用年假额度。请选择普通假或更换日期。');
      return;
    }

    onSave({
      id: Math.random().toString(36).substr(2, 9),
      memberId: formData.memberId,
      date: formData.date,
      type: formData.type,
      duration: formData.type === LeaveType.ANNUAL ? 1 : (formData.type === LeaveType.FULL_DAY ? 1 : 0.5),
      reason: formData.reason
    });

    setFormData({ ...formData, reason: '' });
  };

  const annualLeaveStats = useMemo(() => {
    return members.map(m => {
      const used = leaves
        .filter(l => l.memberId === m.id && l.type === LeaveType.ANNUAL && new Date(l.date).getFullYear() === viewYear)
        .reduce((sum, l) => sum + l.duration, 0);
      return {
        ...m,
        used,
        remaining: m.annualLeaveEntitlement - used
      };
    });
  }, [members, leaves, viewYear]);

  const teamTotalAnnualUsed = useMemo(() => {
    return annualLeaveStats.reduce((sum, s) => sum + s.used, 0);
  }, [annualLeaveStats]);

  const teamTotalEntitlement = useMemo(() => {
    return annualLeaveStats.reduce((sum, s) => sum + s.annualLeaveEntitlement, 0);
  }, [annualLeaveStats]);

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">请假记录与年假对账</h2>
          <p className="text-slate-500 text-sm font-medium mt-1">管理班组人员日常请假及 <span className="text-[#E60012] font-black">{viewYear}</span> 年度法定年休假进度</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
            {yearOptions.slice(yearOptions.indexOf(currentSystemYear) - 1, yearOptions.indexOf(currentSystemYear) + 3).map(y => (
              <button 
                key={y} 
                onClick={() => setViewYear(y)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${viewYear === y ? 'bg-slate-900 text-[#FDCF00]' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {y}
              </button>
            ))}
          </div>
          <button 
            onClick={handleSyncHolidays}
            disabled={isSyncing}
            className="px-5 py-3 bg-[#E60012] text-white rounded-2xl text-[11px] font-black shadow-lg shadow-red-500/10 hover:bg-red-700 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <i className={`fas ${isSyncing ? 'fa-sync fa-spin' : 'fa-brain'}`}></i>
            {isSyncing ? '同步中...' : '同步国家节假日'}
          </button>
        </div>
      </div>

      {/* 顶部总览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden shadow-xl">
           <div className="absolute top-0 right-0 p-8 opacity-10"><i className="fas fa-calendar-check text-7xl"></i></div>
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">全队年假总消耗</p>
           <div className="flex items-baseline gap-2">
             <h4 className="text-5xl font-black text-[#FDCF00]">{teamTotalAnnualUsed}</h4>
             <span className="text-slate-400 font-bold">/ {teamTotalEntitlement} 天</span>
           </div>
           <div className="mt-6 h-2 bg-white/10 rounded-full overflow-hidden border border-white/5">
             <div className="h-full bg-[#FDCF00] transition-all duration-1000" style={{ width: `${(teamTotalAnnualUsed / Math.max(1, teamTotalEntitlement)) * 100}%` }}></div>
           </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-[32px] p-8 border border-slate-200/60 shadow-sm flex flex-col justify-center">
           <h4 className="text-sm font-black text-slate-800 mb-4 flex items-center gap-2">
             <i className="fas fa-info-circle text-blue-500"></i>
             年休假说明
           </h4>
           <p className="text-xs text-slate-500 leading-relaxed font-medium">
             1. <span className="text-slate-900 font-bold">年休假 (ANNUAL)</span> 为带薪假，系统自动在核算时排除公休日与法定节假日，不计入日常存假/扣假银行。
             <br />
             2. <span className="text-slate-900 font-bold">普通请假</span>（全天/半天）会影响个人月度出勤率及年度调休结余。
             <br />
             3. 两个半天请假将自动汇总为 1 天。请确保在记录时选择正确的请假类型。
           </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
            <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
              <i className="fas fa-pen-nib text-[#E60012]"></i>
              登记请假申请
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">选择人员</label>
                <select value={formData.memberId} onChange={(e) => setFormData({...formData, memberId: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none focus:border-[#E60012] transition-colors" required>
                  <option value="">请选择...</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">日期</label>
                  <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none text-xs" required />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">类型</label>
                  <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value as LeaveType})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none text-xs" required>
                    {Object.values(LeaveType).map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">具体事由</label>
                <textarea value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-bold outline-none h-24 text-sm" placeholder="如：家庭原因、病假、探亲等..." required />
              </div>
              <button type="submit" className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-black/10 flex items-center justify-center gap-3">
                <i className="fas fa-check-circle"></i>
                提交审批
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          {/* 进度条展示 */}
          <div className="bg-white p-8 rounded-[40px] border border-slate-200/60 shadow-sm">
            <h3 className="text-lg font-black text-slate-800 mb-8 flex items-center justify-between">
              <span className="flex items-center gap-3"><i className="fas fa-chart-line text-blue-500"></i> 个人年假进度对账</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">YEAR: {viewYear}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
              {annualLeaveStats.map(stat => (
                <div key={stat.id} className="group">
                  <div className="flex justify-between items-end mb-3">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xs">{stat.name.charAt(0)}</div>
                       <span className="font-black text-slate-800">{stat.name}</span>
                    </div>
                    <span className="text-xs font-black text-slate-400">已用 <span className="text-slate-900">{stat.used}</span> / {stat.annualLeaveEntitlement}</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/40">
                    <div 
                      className={`h-full transition-all duration-1000 ${stat.used >= stat.annualLeaveEntitlement ? 'bg-rose-500' : 'bg-blue-600 shadow-lg shadow-blue-500/20'}`} 
                      style={{ width: `${Math.min(100, (stat.used / Math.max(1, stat.annualLeaveEntitlement)) * 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between mt-2">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">进度: {((stat.used / Math.max(1, stat.annualLeaveEntitlement)) * 100).toFixed(0)}%</p>
                    <p className={`text-[10px] font-black ${stat.remaining <= 1 ? 'text-rose-500' : 'text-emerald-500'}`}>剩余: {stat.remaining} 天</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 记录流水 */}
          <div className="bg-white rounded-[40px] border border-slate-200/60 shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-black text-slate-800 tracking-tight flex items-center gap-3">
                <i className="fas fa-stream text-slate-400"></i>
                近期请假流水
              </h3>
              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-600"></div>
                  <span className="text-[9px] font-black text-slate-400 uppercase">年休假</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                  <span className="text-[9px] font-black text-slate-400 uppercase">普通假</span>
                </div>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-100">
              {leaves.length === 0 ? (
                <div className="p-24 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-200">
                    <i className="fas fa-folder-open text-3xl"></i>
                  </div>
                  <p className="text-slate-300 italic font-medium">暂无历史记录</p>
                </div>
              ) : (
                leaves.slice().reverse().map(leave => {
                  const member = members.find(m => m.id === leave.memberId);
                  const isAnnual = leave.type === LeaveType.ANNUAL;
                  return (
                    <div key={leave.id} className={`p-6 flex items-center justify-between hover:bg-slate-50/80 transition-all group relative ${isAnnual ? 'bg-blue-50/30' : ''}`}>
                      {isAnnual && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-blue-600"></div>}
                      <div className="flex gap-6 items-center">
                        <div className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center font-black transition-all ${isAnnual ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-100 text-slate-500'}`}>
                          <span className="text-lg leading-none">{leave.duration}</span>
                          <span className="text-[8px] uppercase tracking-tighter">DAYS</span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <span className="font-black text-slate-900 text-lg tracking-tight">{member?.name}</span>
                            <span className={`text-[9px] px-2.5 py-1 rounded-lg font-black uppercase tracking-widest ${isAnnual ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                              {isAnnual ? <i className="fas fa-star mr-1"></i> : null}
                              {leave.type}
                            </span>
                            <span className="text-[10px] font-bold text-slate-300">|</span>
                            <span className="text-[10px] font-black text-slate-400"><i className="far fa-calendar-alt mr-1"></i>{leave.date}</span>
                          </div>
                          <p className="text-sm text-slate-500 font-medium line-clamp-1">{leave.reason}</p>
                        </div>
                      </div>
                      <button onClick={() => onDelete(leave.id)} className="w-10 h-10 rounded-2xl bg-white text-slate-200 hover:text-red-500 hover:bg-red-50 border border-slate-100 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center shadow-sm">
                        <i className="fas fa-trash-alt text-xs"></i>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveView;
