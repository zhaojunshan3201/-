import { Holiday, WorkdayShift } from '../types';

export const formatDate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// 将日期字符串标准化为 YYYY-MM-DD 格式
export const normalizeDate = (dateStr: string): string => {
  if (!dateStr) return '';
  // 处理 ISO 格式 (2026-01-01T00:00:00.000Z)
  if (dateStr.includes('T')) {
    return dateStr.split('T')[0];
  }
  return dateStr;
};

export const getWeekendDaysInMonth = (year: number, month: number): number => {
  let count = 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      count++;
    }
  }
  return count;
};

export const getHolidaysInMonth = (year: number, month: number, holidays: Holiday[]): number => {
  return (holidays || []).filter(h => {
    const d = new Date(h.date);
    return d.getFullYear() === year && d.getMonth() === month && !isWeekend(normalizeDate(h.date));
  }).length;
};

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
  const normalizedInput = normalizeDate(dateStr);
  return (holidays || []).some(h => normalizeDate(h.date) === normalizedInput);
};

export const isWorkdayShift = (dateStr: string, shifts: WorkdayShift[]): boolean => {
  const normalizedInput = normalizeDate(dateStr);
  return (shifts || []).some(s => normalizeDate(s.date) === normalizedInput);
};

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
  const firstDayWeekday = day === 0 ? 7 : day; 
  const offset = firstDayWeekday - 1;
  return Math.ceil((d.getDate() + offset) / 7);
};

export const getTotalWeeksInMonth = (year: number, month: number): number => {
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const dateStr = formatDate(lastDayOfMonth);
  return getWeekOfMonth(dateStr);
};
