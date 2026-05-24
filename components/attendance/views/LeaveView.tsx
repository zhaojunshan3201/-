import React, { useState, useMemo } from 'react';
import { Member, LeaveRecord, LeaveType, Holiday, WorkdayShift, DutyRecord } from '../types';
import { isRestDay, normalizeDate } from '../utils/dateUtils';
import { fetchChineseHolidays } from '../services/geminiService';
import { Calendar, Trash2, Star, Brain, User, TrendingUp, TrendingDown } from 'lucide-react';

interface LeaveViewProps {
  members: Member[];
  leaves: LeaveRecord[];
  holidays: Holiday[];
  shifts: WorkdayShift[];
  duties: DutyRecord[];
  onSave: (record: LeaveRecord) => void;
  onDelete: (id: string) => void;
  onSyncHolidays: (h: Holiday[], s: WorkdayShift[]) => void;
  readOnly?: boolean;
}

const LeaveView: React.FC<LeaveViewProps> = ({ members, leaves, holidays, shifts, duties, onSave, onDelete, onSyncHolidays, readOnly = false }) => {
  const currentSystemYear = new Date().getFullYear();
  const [viewYear, setViewYear] = useState(currentSystemYear);
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [formData, setFormData] = useState({
    memberId: '',
    date: new Date().toISOString().split('T')[0],
    type: LeaveType.FULL_DAY,
    reason: ''
  });
  const [isSyncing, setIsSyncing] = useState(false);

  const yearOptions = useMemo(() => {
    const options = [];
    for (let i = currentSystemYear - 2; i <= currentSystemYear + 2; i++) {
      options.push(i);
    }
    return options;
  }, [currentSystemYear]);

  const handleSyncHolidays = async () => {
    if (!confirm(`是否同步 ${viewYear} 年国家法定节假日及调休补班安排？`)) return;
    setIsSyncing(true);
    try {
      const result = await fetchChineseHolidays(viewYear);
      const h: Holiday[] = result.holidays.map((i: any) => ({ id: Math.random().toString(36).slice(2, 11), ...i }));
      const s: WorkdayShift[] = result.shifts.map((i: any) => ({ id: Math.random().toString(36).slice(2, 11), ...i }));
      onSyncHolidays(h, s);
      alert('智能同步成功！');
    } catch (e) {
      alert('同步失败，请检查网络或稍后再试。');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.reason) return;
    
    // 检查是否为休息日（法定节日或周末）
    const dateIsRestDay = isRestDay(formData.date, holidays, shifts);
    if (dateIsRestDay) {
      alert('⚠️ 提示：该日期为法定节假日或周末，无需请假！\n\n休息日本身就是休息时间，不需要额外申请请假。');
      return;
    }
    
    // 检查该员工当天是否有值班安排
    const hasDutyOnDate = duties.some(d => 
      d.memberId === formData.memberId && 
      normalizeDate(d.date) === formData.date
    );
    if (hasDutyOnDate) {
      const member = members.find(m => m.id === formData.memberId);
      alert(`⚠️ 冲突提醒：${member?.name || '该员工'} 在 ${formData.date} 已安排值班！\n\n值班当天不允许请假，请先调整值班安排或选择其他日期。`);
      return;
    }
    
    onSave({
      id: Math.random().toString(36).slice(2, 11),
      memberId: formData.memberId,
      date: formData.date,
      type: formData.type,
      duration: formData.type === LeaveType.ANNUAL ? 1 : (formData.type === LeaveType.FULL_DAY ? 1 : 0.5),
      reason: formData.reason
    });
    setFormData({ ...formData, reason: '' });
  };

  // 年假统计
  const annualLeaveStats = useMemo(() => {
    return members.map(m => {
      const annualLeaves = leaves.filter(l => {
        const normalizedDate = normalizeDate(l.date);
        const leaveDate = new Date(normalizedDate);
        const leaveYear = leaveDate.getFullYear();
        const isThisMember = l.memberId === m.id;
        const isAnnualType = l.type === LeaveType.ANNUAL || l.type === '年休假';
        const isThisYear = leaveYear === viewYear;
        return isThisMember && isAnnualType && isThisYear;
      });
      const used = annualLeaves.reduce((sum, l) => sum + Number(l.duration), 0);
      return { ...m, used, remaining: m.annualLeaveEntitlement - used };
    });
  }, [members, leaves, viewYear]);

  // 计算个人假期盈余（调休银行）
  const calculateLeaveBalance = useMemo(() => {
    return (memberId: string) => {
      // 休息日值班天数（存假）
      const dutyOnRestDays = duties.filter(d => 
        d.memberId === memberId && 
        new Date(normalizeDate(d.date)).getFullYear() === viewYear &&
        isRestDay(normalizeDate(d.date), holidays, shifts)
      ).length;
      
      // 非年假请假天数（消假）- 只计算工作日请假，排除法定节日和周末
      const nonAnnualLeaves = leaves.filter(l =>
        l.memberId === memberId &&
        new Date(normalizeDate(l.date)).getFullYear() === viewYear &&
        l.type !== LeaveType.ANNUAL && l.type !== '年休假' &&
        !isRestDay(normalizeDate(l.date), holidays, shifts) // 排除休息日请假
      ).reduce((sum, l) => sum + Number(l.duration), 0);
      
      return dutyOnRestDays - nonAnnualLeaves;
    };
  }, [duties, viewYear, holidays, shifts, leaves]);

  // 获取选中人员的统计数据
  const selectedMemberStats = useMemo(() => {
    if (!selectedMemberId) return null;
    const member = members.find(m => m.id === selectedMemberId);
    if (!member) return null;
    
    const annualStat = annualLeaveStats.find(s => s.id === selectedMemberId);
    const balance = calculateLeaveBalance(selectedMemberId);
    const memberLeaves = leaves.filter(l => 
      l.memberId === selectedMemberId && 
      new Date(l.date).getFullYear() === viewYear
    );
    
    return {
      member,
      annualUsed: annualStat?.used ?? 0,
      annualRemaining: annualStat?.remaining ?? member.annualLeaveEntitlement,
      balance,
      leaves: memberLeaves
    };
  }, [selectedMemberId, members, annualLeaveStats, leaves, viewYear, calculateLeaveBalance]);

  // 根据个人查询筛选显示的年假进度
  const filteredAnnualStats = useMemo(() => {
    if (readOnly && selectedMemberId) {
      return annualLeaveStats.filter(s => s.id === selectedMemberId);
    }
    return annualLeaveStats;
  }, [annualLeaveStats, selectedMemberId, readOnly]);

  // 根据个人查询筛选显示的请假流水
  const filteredLeaves = useMemo(() => {
    let filtered = leaves.filter(l => new Date(normalizeDate(l.date)).getFullYear() === viewYear);
    if (readOnly && selectedMemberId) {
      filtered = filtered.filter(l => l.memberId === selectedMemberId);
    }
    return filtered;
  }, [leaves, selectedMemberId, readOnly, viewYear]);

  const teamTotalAnnualUsed = useMemo(() => annualLeaveStats.reduce((sum, s) => sum + s.used, 0), [annualLeaveStats]);
  const teamTotalEntitlement = useMemo(() => annualLeaveStats.reduce((sum, s) => sum + s.annualLeaveEntitlement, 0), [annualLeaveStats]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{readOnly ? '请假查询' : '请假记录与年假对账'}</h2>
          <p className="text-gray-500 text-sm">
            {readOnly ? '查看' : '管理'}班组人员日常请假及 <span className="text-red-700 font-bold">{viewYear}</span> 年度法定年休假进度
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-white rounded-lg border border-gray-200 overflow-hidden">
            {yearOptions.map(y => (
              <button 
                key={y} 
                onClick={() => setViewYear(y)}
                className={`px-3 py-2 text-xs font-bold transition-all ${viewYear === y ? 'bg-gray-800 text-yellow-400' : 'text-gray-500 hover:bg-gray-100'}`}
              >
                {y}
              </button>
            ))}
          </div>
          {!readOnly && (
            <button 
              onClick={handleSyncHolidays}
              disabled={isSyncing}
              className="px-4 py-2 bg-red-700 text-white rounded-lg text-xs font-bold shadow-md hover:bg-red-800 flex items-center gap-2 disabled:opacity-50"
            >
              <Brain size={14} className={isSyncing ? 'animate-spin' : ''} />
              {isSyncing ? '同步中...' : '同步国家节假日'}
            </button>
          )}
        </div>
      </div>

      {/* 个人查询选择器 - 仅在前台模式显示 */}
      {readOnly && (
        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <User size={18} className="text-red-700" />
              <span className="font-bold text-gray-800">个人查询</span>
            </div>
            <select 
              value={selectedMemberId} 
              onChange={(e) => setSelectedMemberId(e.target.value)}
              className="flex-1 max-w-xs bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 font-medium outline-none focus:border-red-500"
            >
              <option value="">全部人员</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            {selectedMemberId && (
              <button 
                onClick={() => setSelectedMemberId('')}
                className="px-3 py-2 text-xs font-bold text-gray-500 hover:text-gray-700"
              >
                清除筛选
              </button>
            )}
          </div>
        </div>
      )}

      {/* 个人假期盈余卡片 - 仅在选择了人员时显示 */}
      {readOnly && selectedMemberStats && (
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-lg p-6 text-white shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <User size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">{selectedMemberStats.member.name}</h3>
              <p className="text-blue-200 text-sm">{selectedMemberStats.member.position} · {viewYear}年度假期盈余</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-xs text-blue-200 mb-1">年假剩余</p>
              <p className="text-2xl font-bold">{selectedMemberStats.annualRemaining} <span className="text-sm">天</span></p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-xs text-blue-200 mb-1">调休银行余额</p>
              <div className="flex items-center gap-2">
                <p className={`text-2xl font-bold ${selectedMemberStats.balance >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                  {selectedMemberStats.balance >= 0 ? '+' : ''}{selectedMemberStats.balance} <span className="text-sm">天</span>
                </p>
                {selectedMemberStats.balance >= 0 ? <TrendingUp size={20} className="text-green-300" /> : <TrendingDown size={20} className="text-red-300" />}
              </div>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <p className="text-xs text-blue-200 mb-1">盈余状态</p>
              <p className={`text-lg font-bold ${selectedMemberStats.balance >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                {selectedMemberStats.balance >= 0 ? '存假' : '欠班'}
              </p>
              <p className="text-xs text-blue-200 mt-1">
                {selectedMemberStats.balance >= 0 ? '可用于调休' : '需补班偿还'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 总览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-800 rounded-lg p-6 text-white">
          <p className="text-xs font-bold text-gray-400 uppercase mb-2">全队年假总消耗</p>
          <div className="flex items-baseline gap-2">
            <h4 className="text-4xl font-bold text-yellow-400">{teamTotalAnnualUsed}</h4>
            <span className="text-gray-400">/ {teamTotalEntitlement} 天</span>
          </div>
          <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-yellow-400 transition-all" style={{ width: `${(teamTotalAnnualUsed / Math.max(1, teamTotalEntitlement)) * 100}%` }}></div>
          </div>
        </div>

        <div className="md:col-span-2 bg-white rounded-lg p-6 border border-gray-200">
          <h4 className="text-sm font-bold text-gray-800 mb-3">年休假说明</h4>
          <p className="text-xs text-gray-500 leading-relaxed">
            1. <span className="text-gray-800 font-bold">年休假 (ANNUAL)</span> 为带薪假，系统自动排除公休日与法定节假日。<br />
            2. <span className="text-gray-800 font-bold">普通请假</span>（全天/半天）会影响个人月度出勤率及年度调休结余。<br />
            3. <span className="text-gray-800 font-bold">调休银行</span> = 休息日值班天数 - 非年假请假天数，正数为存假，负数为欠班。
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 左侧：登记表单（仅后台显示） */}
        {!readOnly && (
          <div className="lg:col-span-4">
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Calendar size={18} className="text-red-700" />
                登记请假申请
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">选择人员</label>
                  <select value={formData.memberId} onChange={(e) => setFormData({...formData, memberId: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-medium outline-none focus:border-red-500" required>
                    <option value="">请选择...</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">日期</label>
                    <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-medium outline-none text-sm" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">类型</label>
                    <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value as LeaveType})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-medium outline-none text-sm" required>
                      {Object.values(LeaveType).map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">具体事由</label>
                  <textarea value={formData.reason} onChange={(e) => setFormData({...formData, reason: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 font-medium outline-none h-20 text-sm" placeholder="如：家庭原因、病假等..." required />
                </div>
                <button type="submit" className="w-full bg-gray-800 text-white font-bold py-3 rounded-lg hover:bg-gray-900 transition-colors">提交审批</button>
              </form>
            </div>
          </div>
        )}

        <div className={readOnly ? 'lg:col-span-12 space-y-6' : 'lg:col-span-8 space-y-6'}>
          {/* 进度条 */}
          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">个人年假进度对账</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAnnualStats.map(stat => (
                <div key={stat.id}>
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-bold text-gray-800">{stat.name}</span>
                    <span className="text-xs text-gray-500">已用 {stat.used} / {stat.annualLeaveEntitlement}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all ${stat.used >= stat.annualLeaveEntitlement ? 'bg-red-500' : 'bg-blue-600'}`} 
                      style={{ width: `${Math.min(100, (stat.used / Math.max(1, stat.annualLeaveEntitlement)) * 100)}%` }}
                    ></div>
                  </div>
                  <p className={`text-xs mt-1 ${stat.remaining <= 1 ? 'text-red-500' : 'text-green-500'}`}>剩余: {stat.remaining} 天</p>
                </div>
              ))}
            </div>
          </div>

          {/* 记录流水 */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden max-h-[400px] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 sticky top-0">
              <h3 className="font-bold text-gray-800">
                {readOnly && selectedMemberId ? `${members.find(m => m.id === selectedMemberId)?.name}的请假流水` : '近期请假流水'}
              </h3>
            </div>
            <div className="divide-y divide-gray-100">
              {filteredLeaves.length === 0 ? (
                <div className="p-12 text-center text-gray-400">暂无历史记录</div>
              ) : (
                filteredLeaves.slice().reverse().map(leave => {
                  const member = members.find(m => m.id === leave.memberId);
                  const isAnnual = leave.type === LeaveType.ANNUAL;
                  return (
                    <div key={leave.id} className={`p-4 flex items-center justify-between hover:bg-gray-50 transition-all group ${isAnnual ? 'bg-blue-50/30' : ''}`}>
                      <div className="flex gap-4 items-center">
                        <div className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center font-bold ${isAnnual ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                          <span className="text-lg leading-none">{leave.duration}</span>
                          <span className="text-[8px] uppercase">天</span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-800">{member?.name}</span>
                            <span className={`text-xs px-2 py-0.5 rounded font-bold ${isAnnual ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                              {isAnnual && <Star size={10} className="inline mr-1" />}
                              {leave.type}
                            </span>
                            <span className="text-xs text-gray-400">{normalizeDate(leave.date)}</span>
                          </div>
                          <p className="text-sm text-gray-500 truncate max-w-[300px]">{leave.reason}</p>
                        </div>
                      </div>
                      {!readOnly && (
                        <button onClick={() => onDelete(leave.id)} className="w-8 h-8 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                          <Trash2 size={14} />
                        </button>
                      )}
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
