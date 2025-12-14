import { Dataset, DataRow } from '../types';

export const parseExcelFile = async (file: File): Promise<Dataset> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          throw new Error("文件读取失败");
        }

        // Access the global XLSX variable loaded via CDN
        const XLSX = (window as any).XLSX;
        if (!XLSX) {
          throw new Error("XLSX library not loaded");
        }

        // Use cellDates: true to get JS Date objects for date cells
        const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
        const sheetName = workbook.SheetNames[0]; // Read the first sheet
        const sheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(sheet) as DataRow[];

        if (jsonData.length === 0) {
          throw new Error("Excel文件中没有数据");
        }

        const columns = Object.keys(jsonData[0]);
        
        // Identify column types
        const numericColumns: string[] = [];
        const categoricalColumns: string[] = [];

        columns.forEach(col => {
          const firstVal = jsonData[0][col];
          if (typeof firstVal === 'number') {
            numericColumns.push(col);
          } else {
            categoricalColumns.push(col);
          }
        });

        resolve({
          fileName: file.name,
          columns,
          data: jsonData,
          numericColumns,
          categoricalColumns
        });

      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};