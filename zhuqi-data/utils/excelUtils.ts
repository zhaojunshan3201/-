import * as XLSX from 'xlsx';
import { DataSet, DataRow } from '../types';

export const parseExcelFile = (file: File): Promise<DataSet> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("File reading failed"));
          return;
        }

        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Convert sheet to JSON
        const jsonData = XLSX.utils.sheet_to_json<DataRow>(sheet, { defval: "" });

        if (jsonData.length === 0) {
          reject(new Error("Excel file is empty"));
          return;
        }

        // Extract headers
        const headers = Object.keys(jsonData[0]);

        // Identify column types
        const numericColumns: string[] = [];
        const categoricalColumns: string[] = [];

        // Check first 10 rows to determine type
        headers.forEach(header => {
            let isNumeric = true;
            let checkCount = 0;
            for (let i = 0; i < Math.min(jsonData.length, 10); i++) {
                const val = jsonData[i][header];
                if (val === "" || val === null || val === undefined) continue;
                checkCount++;
                if (isNaN(Number(val))) {
                    isNumeric = false;
                    break;
                }
            }
            // If column was completely empty, treat as string to be safe, otherwise follow logic
            if (checkCount > 0 && isNumeric) {
                numericColumns.push(header);
            } else {
                categoricalColumns.push(header);
            }
        });

        resolve({
          fileName: file.name,
          headers,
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
