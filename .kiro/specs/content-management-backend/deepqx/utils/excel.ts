import * as XLSX from 'xlsx';
import { DataPoint } from '../types';

export const parseExcelFile = (file: File): Promise<DataPoint[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("文件内容为空"));
          return;
        }

        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Parse to JSON
        const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

        if (rawData.length === 0) {
          reject(new Error("未在表格中找到数据"));
          return;
        }

        // Basic cleaning: Ensure numeric values are numbers
        const cleanedData: DataPoint[] = rawData.map(row => {
          const newRow: DataPoint = {};
          Object.keys(row).forEach(key => {
            const val = row[key];
            // Attempt to parse numbers, but keep original if it fails or looks like a date string
            const num = parseFloat(val);
            if (!isNaN(num) && typeof val !== 'boolean') {
               // If key contains "date" or "time", keep as string, else number
               const k = key.toLowerCase();
               if (k.includes('date') || k.includes('time') || k.includes('旬') || k.includes('日期') || k.includes('时间')) {
                 newRow[key] = val;
               } else {
                 newRow[key] = num;
               }
            } else {
              newRow[key] = val;
            }
          });
          return newRow;
        });

        resolve(cleanedData);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};

export const getAvailableMetrics = (data: DataPoint[]): string[] => {
  if (!data.length) return [];
  // Exclude keys that look like dates/labels
  const firstRow = data[0];
  return Object.keys(firstRow).filter(key => {
    const val = firstRow[key];
    return typeof val === 'number';
  });
};

export const guessXAxisKey = (data: DataPoint[]): string => {
  if (!data.length) return '';
  const firstRow = data[0];
  const keys = Object.keys(firstRow);
  // Look for common keywords for time/date in English and Chinese
  const timeKey = keys.find(k => /date|time|day|旬|period|日期|时间/i.test(k));
  return timeKey || keys[0];
};

// Generate a random color for charts
export const getRandomColor = () => {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

// Palette for scientific charts - adjusted slightly for visibility
export const CHART_PALETTE = [
  "#C8102E", // PetroChina Red
  "#006400", // Dark Green
  "#004B87", // Strong Blue
  "#D97706", // Amber
  "#7C3AED", // Violet
  "#BE185D", // Pink
  "#0891B2", // Cyan
  "#4B5563", // Gray
];