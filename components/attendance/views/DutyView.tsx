import React, { useState, useMemo, useEffect } from 'react';
import { Member, DutyRecord, DutyType, Holiday, WorkdayShift, LeaveRecord } from '../types';
import { isWeekend, formatDate, isRestDay, normalizeDate } from '../utils/dateUtils';
import { fetchChineseHolidays } from '../services/geminiService';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Brain, Wand2, Plus, Trash2, Calendar, Clock, Users, BarChart3 } from 'lucide-react';

interface DutyViewProps {
  members: Member[];
  duties: DutyRecord[];
  holidays: Holiday[];
  shifts: WorkdayShift[];
  leaves?: LeaveRecord[];
  rotationOrder: string[];
  setRotationOrder: (order: string[]) => void;
  onSave: (record: DutyRecord) => void;
  onBatchSave: (records: DutyRecord[]) => void;
  onDelete: (id: string) => void;
  onAddHoliday: (holiday: Holiday) => void;
  onDeleteHoliday: (id: string) => void;
  onAddShift: (shift: WorkdayShift) => void;
  onDeleteShift: (id: string) => void;
  onSyncHolidays: (h: Holiday[], s: WorkdayShift[]) => void;
  readOnly?: boolean;
}

const DutyView: React.FC<DutyViewProps> = ({ 
  members, duties, holidays, shifts, leaves = [], rotationOrder, setRotationOrder, 
  onSave, onBatchSave, onDelete, onAddHoliday, onDeleteHoliday, onAddShift, onDeleteShift, onSyncHolidays,
  readOnly = false
}) => {
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [note, setNote] = useState('');
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [isSyncing, setIsSyncing] = useState(false);

  // 自定义假日和调休状态
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState(formatDate(new Date()));
  const [newShiftName, setNewShiftName] = useState('调休补班');
  const [newShiftDate, setNewShiftDate] = useState(formatDate(new Date()));

  const dutyMembers = useMemo(() => members.filter(m => m.isDutyRequired), [members]);
  const matchedHoliday = useMemo(() => holidays.find(h => normalizeDate(h.date) === selectedDate), [selectedDate, holidays]);
  const matchedShift = useMemo(() => shifts.find(s => normalizeDate(s.date) === selectedDate), [selectedDate, shifts]);
  // 获取选中日期的所有值班记录（支持多人）
  const existingDuties = useMemo(() => duties.filter(d => normalizeDate(d.date) === selectedDate), [selectedDate, duties]);
  const autoDutyType = useMemo(() => matchedHoliday ? DutyType.HOLIDAY : DutyType.WEEKEND, [matchedHoliday]);

  const nextInRotation = useMemo(() => {
    if (dutyMembers.length === 0 || rotationOrder.length === 0) return null;
    const pastDuties = duties.filter(d => normalizeDate(d.date) < selectedDate).sort((a, b) => normalizeDate(b.date).localeCompare(normalizeDate(a.date)));
    if (pastDuties.length === 0) return dutyMembers.find(m => m.id === rotationOrder[0]) || dutyMembers[0];
    const lastDuty = pastDuties[0];
    const lastIndex = rotationOrder.indexOf(lastDuty.memberId);
    const nextIndex = (lastIndex === -1) ? 0 : (lastIndex + 1) % rotationOrder.length;
    return dutyMembers.find(m => m.id === rotationOrder[nextIndex]) || dutyMembers[0];
  }, [dutyMembers, duties, rotationOrder, selectedDate]);

  useEffect(() => {
    // 只在日期变化时重置选择状态
    const dutiesForDate = duties.filter(d => normalizeDate(d.date) === selectedDate);
    if (dutiesForDate.length > 0) {
      setSelectedMemberIds(dutiesForDate.map(d => d.memberId));
      setNote(dutiesForDate[0].note || '');
    } else {
      setSelectedMemberIds(nextInRotation ? [nextInRotation.id] : []);
      setNote(matchedHoliday?.name || '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]); // 只依赖selectedDate，不依赖duties

  // 切换成员选择
  const toggleMemberSelection = (memberId: string) => {
    setSelectedMemberIds(prev => {
      if (prev.includes(memberId)) {
        return prev.filter(id => id !== memberId);
      } else if (prev.length < 2) {
        return [...prev, memberId];
      }
      return prev;
    });
  };

  // 添加自定义假日
  const handleAddHoliday = () => {
    if (!newHolidayDate) return;
    onAddHoliday({ 
      id: Math.random().toString(36).substring(2, 11), 
      date: newHolidayDate, 
      name: newHolidayName || '法定节假日' 
    });
    setNewHolidayName('');
  };

  // 添加调休补班
  const handleAddShift = () => {
    if (!newShiftDate) return;
    onAddShift({ 
      id: Math.random().toString(36).substring(2, 11), 
      date: newShiftDate, 
      name: newShiftName || '调休补班' 
    });
    setNewShiftName('调休补班');
  };

  // 保存值班（支持多人，也支持清空）
  const handleSaveDuty = async () => {
    // 删除该日期原有的值班记录（等待所有删除完成）
    for (const d of existingDuties) {
      await onDelete(d.id);
    }
    
    // 如果选择了人员，为每个选中的成员创建值班记录
    if (selectedMemberIds.length > 0) {
      for (let index = 0; index < selectedMemberIds.length; index++) {
        const memberId = selectedMemberIds[index];
        await onSave({
          id: Math.random().toString(36).substring(2, 9),
          memberId,
          date: selectedDate,
          type: autoDutyType,
          note: index === 0 ? note : ''
        });
      }
    }
    // 如果没有选择人员，只删除不添加（清空值班）
    // 注意：不重置isUserModified，保持用户的选择状态
  };

  const handleAutoFill = () => {
    if (dutyMembers.length === 0 || rotationOrder.length === 0) return;
    if (!confirm('是否基于当前"值班轮转序列"自动填充本月值班？')) return;
    const currentYear = calendarDate.getFullYear();
    const currentMonth = calendarDate.getMonth();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const newDuties: DutyRecord[] = [];
    const firstDayStr = formatDate(new Date(currentYear, currentMonth, 1));
    const pastDuties = duties.filter(d => normalizeDate(d.date) < firstDayStr).sort((a, b) => normalizeDate(b.date).localeCompare(normalizeDate(a.date)));
    let lastMemberId = pastDuties.length > 0 ? pastDuties[0].memberId : null;
    let currentIndex = lastMemberId ? rotationOrder.indexOf(lastMemberId) : -1;
    currentIndex = (currentIndex + 1) % rotationOrder.length;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDate(new Date(currentYear, currentMonth, day));
      if (isRestDay(dateStr, holidays, shifts) && !duties.some(d => normalizeDate(d.date) === dateStr)) {
        const mid = rotationOrder[currentIndex];
        const h = holidays.find(i => normalizeDate(i.date) === dateStr);
        newDuties.push({
          id: Math.random().toString(36).substring(2, 9),
          memberId: mid,
          date: dateStr,
          type: h ? DutyType.HOLIDAY : DutyType.WEEKEND,
          note: h?.name || '自动排班'
        });
        currentIndex = (currentIndex + 1) % rotationOrder.length;
      } else if (duties.some(d => normalizeDate(d.date) === dateStr)) {
        const existing = duties.find(d => normalizeDate(d.date) === dateStr)!;
        const eIdx = rotationOrder.indexOf(existing.memberId);
        if (eIdx !== -1) currentIndex = (eIdx + 1) % rotationOrder.length;
      }
    }
    if (newDuties.length > 0) onBatchSave(newDuties);
  };

  const moveRotation = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...rotationOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    const [movedItem] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, movedItem);
    setRotationOrder(newOrder);
  };

  const sortedMembersByRotation = useMemo(() => {
    return rotationOrder.map(id => dutyMembers.find(m => m.id === id)).filter((m): m is Member => !!m);
  }, [rotationOrder, dutyMembers]);

  const calendarGrid = useMemo(() => {
    const days = [];
    const totalDays = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 0).getDate();
    const firstDayOffset = (new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1).getDay() + 6) % 7;
    for (let i = 0; i < firstDayOffset; i++) days.push(null);
    for (let i = 1; i <= totalDays; i++) days.push(formatDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth(), i)));
    return days;
  }, [calendarDate]);

  const handleSyncHolidays = async () => {
    const year = calendarDate.getFullYear();
    if (!confirm(`是否同步 ${year} 年国家法定节假日？`)) return;
    setIsSyncing(true);
    try {
      const result = await fetchChineseHolidays(year);
      onSyncHolidays(
        result.holidays.map((i: any) => ({ id: Math.random().toString(36).substring(2, 9), ...i })),
        result.shifts.map((i: any) => ({ id: Math.random().toString(36).substring(2, 9), ...i }))
      );
      alert('同步成功！');
    } catch (e) { alert('同步失败。'); } finally { setIsSyncing(false); }
  };

  // 本月值班统计
  const monthlyDutyStats = useMemo(() => {
    const currentYear = calendarDate.getFullYear();
    const currentMonth = calendarDate.getMonth();
    const monthDuties = duties.filter(d => {
      const date = new Date(d.date);
      return date.getFullYear() === currentYear && date.getMonth() === currentMonth;
    });
    const stats: { [key: string]: number } = {};
    monthDuties.forEach(d => {
      stats[d.memberId] = (stats[d.memberId] || 0) + 1;
    });
    return dutyMembers.map(m => ({
      member: m,
      count: stats[m.id] || 0
    })).sort((a, b) => b.count - a.count);
  }, [duties, calendarDate, dutyMembers]);

  return (
    <div className="space-y-4">
      {/* 标题和操作按钮 */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{readOnly ? '值班安排查询' : '排班与轮转管理'}</h2>
          <p className="text-gray-500 text-xs">{readOnly ? '查看值班日历和本月值班人员情况' : '支持一天安排1-2人值班，每人每天最多值一班'}</p>
        </div>
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={handleAutoFill} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-bold shadow-md hover:bg-green-700 flex items-center gap-1">
              <Wand2 size={12} />一键排满本月
            </button>
            <button onClick={handleSyncHolidays} disabled={isSyncing} className="px-3 py-1.5 bg-gray-800 text-yellow-400 rounded-lg text-xs font-bold shadow-md hover:bg-gray-900 flex items-center gap-1">
              <Brain size={12} className={isSyncing ? 'animate-spin' : ''} />智能同步假期
            </button>
          </div>
        )}
      </div>

      {/* 主要内容区域 */}
      <div className={`grid grid-cols-1 ${readOnly ? 'lg:grid-cols-8' : 'lg:grid-cols-12'} gap-4`}>
        {/* 左侧：日历 - 优化显示 */}
        <div className={readOnly ? 'lg:col-span-5' : 'lg:col-span-5'}>
          <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
            <div className="px-4 py-3 bg-gradient-to-r from-red-700 to-red-600 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 hover:bg-white/30 transition-all">
                  <ChevronLeft size={18} className="text-white" />
                </button>
                <h3 className="text-lg font-bold text-white">{calendarDate.getFullYear()}年 {calendarDate.getMonth() + 1}月</h3>
                <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/20 hover:bg-white/30 transition-all">
                  <ChevronRight size={18} className="text-white" />
                </button>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="px-2 py-1 bg-red-500 text-white rounded font-bold">休 法定假日</span>
                <span className="px-2 py-1 bg-blue-500 text-white rounded font-bold">班 调休补班</span>
              </div>
            </div>
            
            <div className="p-3">
              <div className="grid grid-cols-7 mb-2">
                {['一', '二', '三', '四', '五', '六', '日'].map((day, idx) => (
                  <div key={day} className={`text-center text-sm font-bold py-2 ${idx >= 5 ? 'text-red-600' : 'text-gray-500'}`}>{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {calendarGrid.map((dateStr, idx) => {
                  if (!dateStr) return <div key={`empty-${idx}`} className="aspect-square bg-gray-50 rounded-lg"></div>;
                  const isToday = dateStr === formatDate(new Date());
                  const isSelected = dateStr === selectedDate;
                  const weekend = (idx % 7) >= 5; 
                  const holiday = holidays.find(h => normalizeDate(h.date) === dateStr);
                  const shift = shifts.find(s => normalizeDate(s.date) === dateStr);
                  const dayDuties = duties.filter(d => normalizeDate(d.date) === dateStr);
                  const dutyMemberNames = dayDuties.map(d => members.find(m => m.id === d.memberId)?.name).filter(Boolean);
                  // 获取当天请假记录
                  const dayLeaves = leaves.filter(l => normalizeDate(l.date) === dateStr);
                  const leaveInfos = dayLeaves.map(l => {
                    const member = members.find(m => m.id === l.memberId);
                    return { name: member?.name || '未知', type: l.type, duration: l.duration };
                  });

                  return (
                    <div 
                      key={dateStr} 
                      onClick={() => setSelectedDate(dateStr)} 
                      className={`relative min-h-[70px] rounded-lg border-2 transition-all cursor-pointer flex flex-col p-1.5 ${
                        isSelected 
                          ? 'border-red-600 bg-red-50 shadow-lg ring-2 ring-red-200' 
                          : isToday 
                          ? 'border-blue-400 bg-blue-50' 
                          : holiday 
                          ? 'border-red-200 bg-red-50/50' 
                          : shift 
                          ? 'border-blue-200 bg-blue-50/50' 
                          : 'border-gray-100 hover:border-gray-300 bg-white hover:shadow-md'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <span className={`text-base font-bold ${
                          isToday ? 'text-blue-600' : holiday ? 'text-red-600' : shift ? 'text-blue-600' : weekend ? 'text-orange-500' : 'text-gray-700'
                        }`}>{parseInt(dateStr.split('-')[2])}</span>
                        <div className="flex gap-0.5">
                          {holiday && <span className="text-[10px] font-bold text-white bg-red-500 px-1.5 py-0.5 rounded">休</span>}
                          {shift && !holiday && <span className="text-[10px] font-bold text-white bg-blue-500 px-1.5 py-0.5 rounded">班</span>}
                        </div>
                      </div>
                      {/* 假日/补班名称 */}
                      {(holiday || shift) && (
                        <div className={`text-[10px] font-medium mt-0.5 truncate ${holiday ? 'text-red-600' : 'text-blue-600'}`}>
                          {holiday?.name || shift?.name}
                        </div>
                      )}
                      {/* 请假人员显示 - 年假蓝色，其他假期橙色 */}
                      {leaveInfos.length > 0 && (
                        <div className="space-y-0.5 mt-0.5">
                          {leaveInfos.map((info, i) => {
                            const isAnnual = info.type === '年休假';
                            return (
                              <div 
                                key={`leave-${i}`}
                                className={`px-1 py-0.5 rounded text-[9px] font-bold text-white truncate ${
                                  isAnnual 
                                    ? 'bg-gradient-to-r from-blue-600 to-blue-500' 
                                    : 'bg-gradient-to-r from-orange-500 to-yellow-500'
                                }`}
                                title={`${info.name} - ${info.type} (${info.duration}天)`}
                              >
                                {isAnnual ? '🌴' : '🏖️'} {info.name} {isAnnual ? '年假' : info.type}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      {/* 值班人员显示 */}
                      <div className="mt-auto space-y-0.5">
                        {dutyMemberNames.map((name, i) => (
                          <div 
                            key={i}
                            className={`px-1.5 py-1 rounded text-xs font-bold text-white truncate ${
                              dayDuties[i]?.type === DutyType.HOLIDAY ? 'bg-gradient-to-r from-red-600 to-red-500' : 'bg-gradient-to-r from-gray-700 to-gray-600'
                            }`}
                          >
                            👤 {name}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* 中间：指派值班人员 - 仅后台显示 */}
        {!readOnly && (
          <div className="lg:col-span-3">
            <div className="bg-gray-800 p-4 rounded-xl text-white shadow-lg h-full">
              <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                <Users size={16} className="text-yellow-400" />
                指派值班人员（最多2人）
              </h3>
              <div className="space-y-3">
                <div className="bg-white/10 p-3 rounded-lg">
                  <p className="font-bold text-lg">{selectedDate}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {matchedHoliday ? <span className="text-xs font-bold text-red-400 bg-red-400/20 px-2 py-1 rounded">{matchedHoliday.name}</span> : 
                     matchedShift ? <span className="text-xs font-bold text-blue-400 bg-blue-400/20 px-2 py-1 rounded">{matchedShift.name}</span> :
                     isWeekend(selectedDate) ? <span className="text-xs font-bold text-orange-400 bg-orange-400/20 px-2 py-1 rounded">普通周末</span> : 
                     <span className="text-xs font-bold text-gray-400 bg-gray-400/20 px-2 py-1 rounded">标准工作日</span>}
                  </div>
                </div>
                
                {/* 成员多选列表 */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">选择值班人员（点击选择，最多2人）</label>
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {dutyMembers.map(m => {
                      const isSelected = selectedMemberIds.includes(m.id);
                      const isRecommended = nextInRotation?.id === m.id;
                      return (
                        <div 
                          key={m.id}
                          onClick={() => toggleMemberSelection(m.id)}
                          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                            isSelected 
                              ? 'bg-red-600 text-white' 
                              : 'bg-white/10 hover:bg-white/20 text-gray-200'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${
                              isSelected ? 'bg-white text-red-600' : 'bg-white/20 text-white'
                            }`}>
                              {isSelected ? '✓' : m.name.charAt(0)}
                            </div>
                            <span className="font-bold text-sm">{m.name}</span>
                          </div>
                          {isRecommended && !isSelected && (
                            <span className="text-[10px] bg-yellow-400 text-gray-800 px-1.5 py-0.5 rounded font-bold">推荐</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <input 
                  type="text" 
                  value={note} 
                  onChange={(e) => setNote(e.target.value)} 
                  placeholder="备注..." 
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 outline-none text-sm font-medium" 
                />
                <button 
                  onClick={handleSaveDuty}
                  disabled={selectedMemberIds.length === 0 && existingDuties.length === 0}
                  className={`w-full font-bold py-2.5 rounded-lg transition-all text-sm ${
                    selectedMemberIds.length === 0 && existingDuties.length === 0
                      ? 'bg-gray-600 cursor-not-allowed' 
                      : selectedMemberIds.length === 0 && existingDuties.length > 0
                      ? 'bg-orange-600 hover:bg-orange-700'
                      : existingDuties.length > 0 
                      ? 'bg-blue-600 hover:bg-blue-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  {selectedMemberIds.length === 0 && existingDuties.length > 0 
                    ? '清空值班' 
                    : existingDuties.length > 0 
                    ? `更新值班 (${selectedMemberIds.length}人)` 
                    : `确认值班 (${selectedMemberIds.length}人)`}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 右侧：轮转序列（后台）或本月值班统计（前台） */}
        <div className={readOnly ? 'lg:col-span-3' : 'lg:col-span-4'}>
          {readOnly ? (
            // 前台：本月值班统计
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-lg h-full">
              <h3 className="font-bold text-gray-800 mb-3 text-base flex items-center gap-2">
                <BarChart3 size={18} className="text-red-600" />
                本月值班统计
              </h3>
              <div className="space-y-2">
                {monthlyDutyStats.map(({ member, count }, index) => (
                  <div key={member.id} className={`flex items-center justify-between p-3 rounded-lg ${
                    index === 0 && count > 0 ? 'bg-gradient-to-r from-red-50 to-orange-50 border border-red-200' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                        index === 0 && count > 0 ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {member.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-bold text-gray-800">{member.name}</span>
                        <p className="text-xs text-gray-500">{member.position}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-2xl font-bold ${count > 0 ? 'text-red-600' : 'text-gray-400'}`}>{count}</span>
                      <span className="text-xs text-gray-400">次</span>
                    </div>
                  </div>
                ))}
                {monthlyDutyStats.length === 0 && <p className="text-center text-gray-400 py-8 text-sm">本月暂无值班记录</p>}
              </div>
            </div>
          ) : (
            // 后台：轮转序列
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-lg h-full">
              <h3 className="font-bold text-gray-800 mb-3 text-base">指定轮转序列</h3>
              <div className="space-y-1.5 max-h-64 overflow-y-auto">
                {sortedMembersByRotation.map((member, index) => (
                  <div key={member.id} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-red-600 text-white flex items-center justify-center text-xs font-bold">{index + 1}</span>
                      <span className="font-bold text-gray-700 text-sm">{member.name}</span>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => moveRotation(index, 'up')} className="w-7 h-7 rounded bg-white border border-gray-200 text-gray-400 hover:text-gray-700 transition-all flex items-center justify-center disabled:opacity-30" disabled={index === 0}>
                        <ChevronUp size={14} />
                      </button>
                      <button onClick={() => moveRotation(index, 'down')} className="w-7 h-7 rounded bg-white border border-gray-200 text-gray-400 hover:text-gray-700 transition-all flex items-center justify-center disabled:opacity-30" disabled={index === sortedMembersByRotation.length - 1}>
                        <ChevronDown size={14} />
                      </button>
                    </div>
                  </div>
                ))}
                {sortedMembersByRotation.length === 0 && <p className="text-center text-gray-400 py-4 text-sm">未指定值班人员</p>}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 底部：假日和调休管理 - 仅后台显示 */}
      {!readOnly && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 自定义假日管理 */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-lg">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-base">
            <Calendar size={18} className="text-red-600" />
            自定义法定假日
          </h3>
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newHolidayName}
                onChange={(e) => setNewHolidayName(e.target.value)}
                placeholder="假日名称（如：元旦）"
                className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
              <input
                type="date"
                value={newHolidayDate}
                onChange={(e) => setNewHolidayDate(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-500"
              />
              <button
                onClick={handleAddHoliday}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-bold"
              >
                <Plus size={18} />
              </button>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1.5">
              {holidays.map(h => (
                <div key={h.id} className="flex items-center justify-between p-2.5 bg-red-50 rounded-lg border border-red-100">
                  <div className="flex items-center gap-3">
                    <span className="text-red-600 font-bold text-sm">{normalizeDate(h.date)}</span>
                    <span className="text-gray-700 font-medium">{h.name}</span>
                  </div>
                  <button
                    onClick={() => onDeleteHoliday(h.id)}
                    className="w-7 h-7 rounded-lg bg-white text-red-400 hover:text-red-600 hover:bg-red-100 flex items-center justify-center transition-all border border-red-200"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {holidays.length === 0 && <p className="text-center text-gray-400 py-4 text-sm">暂无自定义假日</p>}
            </div>
          </div>
        </div>

        {/* 调休补班管理 */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-lg">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-base">
            <Clock size={18} className="text-blue-600" />
            调休补班日
          </h3>
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newShiftName}
                onChange={(e) => setNewShiftName(e.target.value)}
                placeholder="补班说明"
                className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <input
                type="date"
                value={newShiftDate}
                onChange={(e) => setNewShiftDate(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              <button
                onClick={handleAddShift}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-bold"
              >
                <Plus size={18} />
              </button>
            </div>
            <div className="max-h-32 overflow-y-auto space-y-1.5">
              {shifts.map(s => (
                <div key={s.id} className="flex items-center justify-between p-2.5 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="flex items-center gap-3">
                    <span className="text-blue-600 font-bold text-sm">{normalizeDate(s.date)}</span>
                    <span className="text-gray-700 font-medium">{s.name}</span>
                  </div>
                  <button
                    onClick={() => onDeleteShift(s.id)}
                    className="w-7 h-7 rounded-lg bg-white text-blue-400 hover:text-blue-600 hover:bg-blue-100 flex items-center justify-center transition-all border border-blue-200"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              {shifts.length === 0 && <p className="text-center text-gray-400 py-4 text-sm">暂无调休补班</p>}
            </div>
          </div>
        </div>
        </div>
      )}
    </div>
  );
};

export default DutyView;
