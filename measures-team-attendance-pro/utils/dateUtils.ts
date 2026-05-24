
import { Holiday, WorkdayShift } from '../types';

/**
 * 获取本地日期字符串 (YYYY-MM-DD)
 * 避免 toISOString 导致的 UTC 时区偏移问题
 */
export const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const getWeekendDaysInMonth = (year: number, month: number): number => {
  let count = 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) { // 0 is Sunday, 6 is Saturday
      count++;
    }
  }
  return count;
};

// 获取本月节假日天数（仅限不在周末的法定假，避免双重计算）
export const getHolidaysInMonth = (year: number, month: number, holidays: Holiday[]): number => {
  return (holidays || []).filter(h => {
    const d = new Date(h.date);
    return d.getFullYear() === year && d.getMonth() === month && !isWeekend(h.date);
  }).length;
};

// 获取本月调休补班天数
export const getShiftsInMonth = (year: number, month: number, shifts: WorkdayShift[]): number => {
  return (shifts || []).filter(s => {
    const d = new Date(s.date);
    return d.getFullYear() === year && d.getMonth() === month;
  }).length;
};

export const isWeekend = (dateStr: string): boolean => {
  const date = new Date(dateStr);
  const day = date.getDay();
  return day === 0 || day === 6;
};

export const isStatutoryHoliday = (dateStr: string, holidays: Holiday[]): boolean => {
  return (holidays || []).some(h => h.date === dateStr);
};

export const isWorkdayShift = (dateStr: string, shifts: WorkdayShift[]): boolean => {
  return (shifts || []).some(s => s.date === dateStr);
};

// 判断是否为真正的休息日：(是周末 且 不是补班) 或 是法定节假日
export const isRestDay = (dateStr: string, holidays: Holiday[], shifts: WorkdayShift[]): boolean => {
  const weekend = isWeekend(dateStr);
  const shifted = isWorkdayShift(dateStr, shifts);
  const holiday = isStatutoryHoliday(dateStr, holidays);
  
  return (weekend && !shifted) || holiday;
};

export const getWeekOfMonth = (dateStr: string): number => {
  const d = new Date(dateStr);
  const firstDayOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
  const day = firstDayOfMonth.getDay();
  // 以周一为一周的开始
  const firstDayWeekday = day === 0 ? 7 : day; 
  const offset = firstDayWeekday - 1;
  return Math.ceil((d.getDate() + offset) / 7);
};

export const getTotalWeeksInMonth = (year: number, month: number): number => {
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const dateStr = formatDate(lastDayOfMonth);
  return getWeekOfMonth(dateStr);
};
