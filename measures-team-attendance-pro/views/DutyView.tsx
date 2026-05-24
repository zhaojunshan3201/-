
import React, { useState, useMemo, useEffect } from 'react';
import { Member, DutyRecord, DutyType, Holiday, WorkdayShift } from '../types';
import { isWeekend, formatDate, isWorkdayShift, isRestDay } from '../utils/dateUtils';
import { fetchChineseHolidays } from '../services/geminiService';

interface DutyViewProps {
  members: Member[];
  duties: DutyRecord[];
  holidays: Holiday[];
  shifts: WorkdayShift[];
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
}

const DutyView: React.FC<DutyViewProps> = ({ 
  members, duties, holidays, shifts, rotationOrder, setRotationOrder, 
  onSave, onBatchSave, onDelete, onAddHoliday, onDeleteHoliday, onAddShift, onDeleteShift, onSyncHolidays
}) => {
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const [note, setNote] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [isSyncing, setIsSyncing] = useState(false);

  // 关键：仅过滤出被指定为“参与值班轮转”的成员
  const dutyMembers = useMemo(() => members.filter(m => m.isDutyRequired), [members]);

  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState(formatDate(new Date()));
  const [newShiftName, setNewShiftName] = useState('调休补班');
  const [newShiftDate, setNewShiftDate] = useState(formatDate(new Date()));

  const matchedHoliday = useMemo(() => holidays.find(h => h.date === selectedDate), [selectedDate, holidays]);
  const matchedShift = useMemo(() => shifts.find(s => s.date === selectedDate), [selectedDate, shifts]);
  const existingDuty = useMemo(() => duties.find(d => d.date === selectedDate), [selectedDate, duties]);
  const autoDutyType = useMemo(() => matchedHoliday ? DutyType.HOLIDAY : DutyType.WEEKEND, [matchedHoliday]);

  // --- 核心动态轮转逻辑：基于 rotationOrder 计算 ---
  const nextInRotation = useMemo(() => {
    if (dutyMembers.length === 0 || rotationOrder.length === 0) return null;
    const pastDuties = duties
      .filter(d => d.date < selectedDate)
      .sort((a, b) => b.date.localeCompare(a.date));

    if (pastDuties.length === 0) {
      return dutyMembers.find(m => m.id === rotationOrder[0]) || dutyMembers[0];
    }

    const lastDuty = pastDuties[0];
    const lastIndex = rotationOrder.indexOf(lastDuty.memberId);
    const nextIndex = (lastIndex === -1) ? 0 : (lastIndex + 1) % rotationOrder.length;
    return dutyMembers.find(m => m.id === rotationOrder[nextIndex]) || dutyMembers[0];
  }, [dutyMembers, duties, rotationOrder, selectedDate]);

  useEffect(() => {
    if (existingDuty) {
      setSelectedMemberId(existingDuty.memberId);
      setNote(existingDuty.note || '');
    } else {
      setSelectedMemberId(nextInRotation?.id || '');
      setNote(matchedHoliday?.name || '');
    }
  }, [selectedDate, existingDuty, nextInRotation, matchedHoliday]);

  const handleAddShift = () => {
    if (!newShiftDate) return;
    onAddShift({ id: Math.random().toString(36).substring(2, 11), date: newShiftDate, name: newShiftName || '调休补班' });
  };

  const handleAddHoliday = () => {
    if (!newHolidayDate) return;
    onAddHoliday({ id: Math.random().toString(36).substring(2, 11), date: newHolidayDate, name: newHolidayName || '法定节假日' });
  };

  const handleAutoFill = () => {
    if (dutyMembers.length === 0 || rotationOrder.length === 0) return;
    if (!confirm('是否基于当前指定的“值班轮转序列”自动填充本月值班？')) return;

    const currentYear = calendarDate.getFullYear();
    const currentMonth = calendarDate.getMonth();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const newDuties: DutyRecord[] = [];

    const firstDayStr = formatDate(new Date(currentYear, currentMonth, 1));
    const pastDuties = duties.filter(d => d.date < firstDayStr).sort((a, b) => b.date.localeCompare(a.date));
    let lastMemberId = pastDuties.length > 0 ? pastDuties[0].memberId : null;
    let currentIndex = lastMemberId ? rotationOrder.indexOf(lastMemberId) : -1;
    currentIndex = (currentIndex + 1) % rotationOrder.length;

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDate(new Date(currentYear, currentMonth, day));
      if (isRestDay(dateStr, holidays, shifts) && !duties.some(d => d.date === dateStr)) {
        const mid = rotationOrder[currentIndex];
        const h = holidays.find(i => i.date === dateStr);
        newDuties.push({
          id: Math.random().toString(36).substr(2, 9),
          memberId: mid,
          date: dateStr,
          type: h ? DutyType.HOLIDAY : DutyType.WEEKEND,
          note: h?.name || '自动排班'
        });
        currentIndex = (currentIndex + 1) % rotationOrder.length;
      } else if (duties.some(d => d.date === dateStr)) {
        const existing = duties.find(d => d.date === dateStr)!;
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

  // 关键：仅基于 rotationOrder 渲染参与值班的成员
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
        result.holidays.map((i: any) => ({ id: Math.random().toString(36).substr(2, 9), ...i })),
        result.shifts.map((i: any) => ({ id: Math.random().toString(36).substr(2, 9), ...i }))
      );
      alert('同步成功！');
    } catch (e) { alert('同步失败。'); } finally { setIsSyncing(false); }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <span className="w-1.5 h-8 bg-[#E60012] rounded-full"></span>
            排班与轮转管理
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">仅对指定参与轮转的人员进行排班推荐。</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
           <button onClick={handleAutoFill} className="px-5 py-2.5 bg-emerald-600 text-white rounded-2xl text-[11px] font-black shadow-lg hover:bg-emerald-700 flex items-center gap-2">
             <i className="fas fa-magic"></i>一键排满本月
           </button>
           <button onClick={handleSyncHolidays} disabled={isSyncing} className="px-5 py-2.5 bg-slate-900 text-[#FDCF00] rounded-2xl text-[11px] font-black shadow-lg hover:bg-slate-800 flex items-center gap-2">
             <i className={`fas ${isSyncing ? 'fa-sync fa-spin' : 'fa-brain'}`}></i>智能同步假期
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-8 py-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1))} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 shadow-sm"><i className="fas fa-chevron-left text-slate-400"></i></button>
                <h3 className="text-xl font-black text-slate-800">{calendarDate.getFullYear()}年 {calendarDate.getMonth() + 1}月</h3>
                <button onClick={() => setCalendarDate(new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1))} className="w-10 h-10 flex items-center justify-center rounded-xl bg-white border border-slate-200 shadow-sm"><i className="fas fa-chevron-right text-slate-400"></i></button>
              </div>
            </div>
            
            <div className="p-6 md:p-8">
              <div className="grid grid-cols-7 mb-6">
                {['一', '二', '三', '四', '五', '六', '日'].map((day, idx) => (
                  <div key={day} className={`text-center text-[10px] font-black uppercase tracking-widest ${idx >= 5 ? 'text-[#E60012]' : 'text-slate-400'}`}>{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-3">
                {calendarGrid.map((dateStr, idx) => {
                  if (!dateStr) return <div key={`empty-${idx}`} className="aspect-square bg-slate-50/30 rounded-2xl"></div>;
                  const isToday = dateStr === formatDate(new Date());
                  const isSelected = dateStr === selectedDate;
                  const weekend = (idx % 7) >= 5; 
                  const holiday = holidays.find(h => h.date === dateStr);
                  const duty = duties.find(d => d.date === dateStr);
                  const dutyMember = duty ? members.find(m => m.id === duty.memberId) : null;

                  return (
                    <div key={dateStr} onClick={() => setSelectedDate(dateStr)} className={`relative aspect-square rounded-[24px] border-2 transition-all cursor-pointer flex flex-col p-3 group ${isSelected ? 'border-[#E60012] bg-[#E60012]/5' : 'border-slate-50 hover:border-slate-200 bg-white'}`}>
                      <div className="flex justify-between items-start">
                        <span className={`text-base font-black ${isToday ? 'text-[#E60012]' : holiday ? 'text-[#E60012]' : weekend ? 'text-orange-500' : 'text-slate-800'}`}>{parseInt(dateStr.split('-')[2])}</span>
                        {holiday && <span className="text-[7px] font-black text-[#E60012] bg-red-50 px-1.5 py-0.5 rounded-full">休</span>}
                      </div>
                      <div className="mt-auto">
                        {dutyMember && (
                          <div className={`px-2 py-1 rounded-lg ${duty.type === DutyType.HOLIDAY ? 'bg-[#E60012]' : 'bg-slate-800'} shadow-sm`}>
                            <p className="text-[8px] font-black text-white truncate">{dutyMember.name}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="bg-slate-900 p-8 rounded-[40px] text-white shadow-2xl">
            <h3 className="text-xl font-black mb-8 flex items-center gap-4">
              <div className="w-10 h-10 bg-[#E60012] rounded-xl flex items-center justify-center text-[#FDCF00] shadow-xl"><i className="fas fa-pen-nib text-sm"></i></div>
              指派值班人员
            </h3>
            <div className="space-y-6">
              <div className="bg-white/5 p-6 rounded-[28px] border border-white/10">
                <p className="font-black text-xl mb-1">{selectedDate}</p>
                {matchedHoliday ? <span className="text-[8px] font-black text-[#E60012] bg-white px-2 py-1 rounded-md">法定节假日</span> : 
                 matchedShift ? <span className="text-[8px] font-black text-blue-400 bg-blue-400/10 px-2 py-1 rounded-md">补班工作日</span> : 
                 isWeekend(selectedDate) ? <span className="text-[8px] font-black text-orange-400 bg-orange-400/10 px-2 py-1 rounded-md">普通周末</span> : 
                 <span className="text-[8px] font-black text-slate-500 bg-slate-500/10 px-2 py-1 rounded-md">标准工作日</span>}
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">执行人员</label>
                  <select value={selectedMemberId} onChange={(e) => setSelectedMemberId(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 outline-none font-black text-white text-sm">
                    {dutyMembers.map(m => (
                      <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                        {m.name} {nextInRotation?.id === m.id ? ' (智能推荐)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="备注..." className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 outline-none text-sm font-bold" />
              </div>
              <button onClick={() => onSave({ id: existingDuty?.id || Math.random().toString(36).substr(2, 9), memberId: selectedMemberId, date: selectedDate, type: autoDutyType, note })} className={`w-full font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-3 ${existingDuty ? 'bg-blue-600' : 'bg-[#E60012]'}`}>
                <span>{existingDuty ? '更新记录' : '确认值班'}</span>
              </button>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm">
             <h3 className="font-black text-slate-800 flex items-center gap-3 mb-8"><i className="fas fa-layer-group text-slate-400"></i>指定轮转序列</h3>
             <div className="space-y-3">
                {sortedMembersByRotation.map((member, index) => (
                  <div key={member.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group hover:bg-slate-100 transition-all">
                    <div className="flex items-center gap-4">
                       <span className="w-6 h-6 rounded-lg bg-slate-200 text-slate-500 flex items-center justify-center text-[10px] font-black">{index + 1}</span>
                       <span className="font-black text-slate-700">{member.name}</span>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => moveRotation(index, 'up')} className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-slate-900 transition-all flex items-center justify-center disabled:opacity-20" disabled={index === 0}><i className="fas fa-chevron-up text-[10px]"></i></button>
                      <button onClick={() => moveRotation(index, 'down')} className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-slate-900 transition-all flex items-center justify-center disabled:opacity-20" disabled={index === sortedMembersByRotation.length - 1}><i className="fas fa-chevron-down text-[10px]"></i></button>
                    </div>
                  </div>
                ))}
                {sortedMembersByRotation.length === 0 && <p className="text-center text-slate-400 py-8 italic">未指定值班人员</p>}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DutyView;
