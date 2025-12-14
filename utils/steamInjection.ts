import * as XLSX from 'xlsx';
import { SteamInjectionDataSet, SteamInjectionDataRow } from '../types';

export const parseSteamInjectionExcel = (file: File): Promise<SteamInjectionDataSet> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error("文件读取失败"));
          return;
        }

        const workbook = XLSX.read(data, { type: 'binary', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        const jsonData = XLSX.utils.sheet_to_json<SteamInjectionDataRow>(sheet, { defval: "" });

        if (jsonData.length === 0) {
          reject(new Error("Excel文件为空"));
          return;
        }

        const headers = Object.keys(jsonData[0]);

        const numericColumns: string[] = [];
        const categoricalColumns: string[] = [];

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

export const generateMockSteamInjectionData = (): SteamInjectionDataSet => {
  const BLOCKS = ['A区', 'B区', 'C区', 'D区', 'E区'];
  const STATUSES = ['生产', '焖井', '正注', '转注', '停产'];
  const MEASURE_TYPES = ['补孔', '酸化', '压裂', '防砂', '堵水'];
  const BOILERS = ['GL-001', 'GL-002', 'GL-003', 'GL-004', 'GL-005', 'GL-006'];

  const data = [];
  const rowCount = 200;
  const startDate = new Date('2023-01-01').getTime();

  for (let i = 0; i < rowCount; i++) {
    const randomDate = new Date(startDate + Math.random() * 365 * 24 * 60 * 60 * 1000);
    const dateStr = randomDate.toISOString().split('T')[0];
    const block = BLOCKS[Math.floor(Math.random() * BLOCKS.length)];
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    
    data.push({
      "井号": `JH-${block}-${1000 + i}`,
      "日期": dateStr,
      "累注汽量": Math.floor(Math.random() * 5000) + 1000,
      "目前状态": status,
      "区块": block,
      "措施类型": MEASURE_TYPES[Math.floor(Math.random() * MEASURE_TYPES.length)],
      "空白注汽厚度": parseFloat((Math.random() * 20 + 5).toFixed(2)),
      "锅炉编号": BOILERS[Math.floor(Math.random() * BOILERS.length)],
      "压力": parseFloat((Math.random() * 10 + 15).toFixed(1)),
      "焖井时间": Math.floor(Math.random() * 10) + 3,
      "排水期": Math.floor(Math.random() * 5) + 1,
      "措前产液": parseFloat((Math.random() * 50 + 10).toFixed(1)),
      "措前产油": parseFloat((Math.random() * 10 + 1).toFixed(1)),
    });
  }

  return {
    fileName: "系统模拟数据 (Mock Data)",
    headers: ["井号", "日期", "累注汽量", "目前状态", "区块", "措施类型", "空白注汽厚度", "锅炉编号", "压力", "焖井时间", "排水期", "措前产液", "措前产油"],
    data: data,
    numericColumns: ["累注汽量", "空白注汽厚度", "压力", "焖井时间", "排水期", "措前产液", "措前产油"],
    categoricalColumns: ["井号", "日期", "目前状态", "区块", "措施类型", "锅炉编号"]
  };
};


// 处理从后端获取的数据
export const processSteamInjectionData = (data: any[]): SteamInjectionDataSet => {
  if (!data || data.length === 0) {
    return generateMockSteamInjectionData();
  }

  const headers = Object.keys(data[0]);
  const numericColumns: string[] = [];
  const categoricalColumns: string[] = [];

  headers.forEach(header => {
    let isNumeric = true;
    let checkCount = 0;
    for (let i = 0; i < Math.min(data.length, 10); i++) {
      const val = data[i][header];
      if (val === "" || val === null || val === undefined) continue;
      checkCount++;
      if (isNaN(Number(val))) {
        isNumeric = false;
        break;
      }
    }
    if (checkCount > 0 && isNumeric) {
      numericColumns.push(header);
    } else {
      categoricalColumns.push(header);
    }
  });

  return {
    fileName: "从服务器加载",
    headers,
    data: data as SteamInjectionDataRow[],
    numericColumns,
    categoricalColumns
  };
};
