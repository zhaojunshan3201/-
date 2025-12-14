import express, { Request, Response } from 'express';
import { pool } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';
import * as XLSX from 'xlsx';
import multer from 'multer';

const router = express.Router();

// 文件上传配置 - 使用内存存储以便直接读取buffer
const excelUpload = multer({ storage: multer.memoryStorage() });

// 获取措施井数据（用于生成报告）
router.get('/data', requireAuth, async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM measure_tracking_data ORDER BY date DESC'
    );
    res.json({ items: rows });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 获取措施井报告（聚合数据）
router.get('/report', requireAuth, async (_req: Request, res: Response) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM measure_tracking_data ORDER BY date DESC'
    ) as any[];

    console.log(`[Measure Report] Total rows: ${rows.length}`);
    if (rows.length > 0) {
      console.log('[Measure Report] Sample row:', rows[0]);
    }

    // 处理数据生成报告
    const report = processMeasureData(rows);
    console.log('[Measure Report] Generated report:', JSON.stringify(report, null, 2));
    res.json(report);
  } catch (error: any) {
    console.error('[Measure Report] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 上传Excel数据（仅管理员）
router.post('/upload', requireAuth, requireAdmin, excelUpload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    const buffer = req.file.buffer;
    
    // 使用 UTF-8 编码读取 CSV/Excel
    const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true, codepage: 65001 });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as any[];

    if (jsonData.length === 0) {
      return res.status(400).json({ error: 'Excel文件中没有数据' });
    }

    // 输出第一行的列名用于调试
    const firstRow = jsonData[0];
    const columnNames = Object.keys(firstRow);
    console.log('[Measure Upload] Column names:', columnNames);
    console.log('[Measure Upload] First row data:', firstRow);

    // 清空旧数据
    await pool.query('DELETE FROM measure_tracking_data');

    // 插入新数据
    const insertPromises = jsonData.map((row, idx) => {
      const parseNum = (val: any) => {
        if (typeof val === 'number') return val;
        if (!val) return null;
        const str = String(val).replace(/,/g, '').replace(/\s/g, '');
        const num = parseFloat(str);
        return isNaN(num) ? null : num;
      };

      const parseDate = (val: any) => {
        if (!val) return null;
        
        // 如果是Date对象
        if (val instanceof Date && !isNaN(val.getTime())) {
          return val.toISOString().split('T')[0];
        }
        
        // 如果是数字（Excel序列号）
        if (typeof val === 'number') {
          // Excel日期从1900-01-01开始，但有一个bug（1900年不是闰年）
          const excelEpoch = new Date(1900, 0, 1);
          const date = new Date(excelEpoch.getTime() + (val - 1) * 24 * 60 * 60 * 1000);
          if (!isNaN(date.getTime())) {
            return date.toISOString().split('T')[0];
          }
        }
        
        // 如果是字符串
        const str = String(val).trim();
        if (!str) return null;
        
        // 尝试多种日期格式
        const date = new Date(str);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0];
        }
        
        // 尝试 YYYY-MM-DD 格式
        if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
          return str;
        }
        
        // 尝试 YYYY/MM/DD 格式
        if (/^\d{4}\/\d{2}\/\d{2}$/.test(str)) {
          return str.replace(/\//g, '-');
        }
        
        return null;
      };

      // 尝试找到日期列
      let dateValue = null;
      const dateColumnNames = ['生产日期', 'date', '日期', '日期', 'Date', 'DATE'];
      
      for (const colName of dateColumnNames) {
        if (row[colName]) {
          dateValue = parseDate(row[colName]);
          if (dateValue) break;
        }
      }
      
      // 如果没有找到日期，使用当前日期
      if (!dateValue) {
        const today = new Date();
        dateValue = today.toISOString().split('T')[0];
        if (idx < 3) {
          console.warn(`[Row ${idx}] No date found, using today's date: ${dateValue}`);
        }
      }

      // Use date as fallback for pump_date and sight_date if not provided
      const pumpDateValue = parseDate(row['本轮转抽日期'] || row['pumpDate']) || dateValue;
      const sightDateValue = parseDate(row['见油日期'] || row['sightDate']) || dateValue;

      return pool.query(
        `INSERT INTO measure_tracking_data (
          well_name, date, liquid, oil, mix_oil, water_content, gas,
          station, block, note, effectiveness, pump_date, sight_date,
          measure_type_current, measure_type_prev, steam_injection,
          drainage_period, oil_current, oil_prev
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          String(row['井号'] || row['wellName'] || ''),
          dateValue,
          parseNum(row['日产液'] || row['liquid']),
          parseNum(row['日产油'] || row['oil']),
          parseNum(row['日掺油'] || row['mixOil']),
          parseNum(row['含水'] || row['waterContent']),
          parseNum(row['日产气'] || row['gas']),
          String(row['计量站'] || row['station'] || ''),
          String(row['区块'] || row['block'] || ''),
          String(row['备注'] || row['note'] || ''),
          String(row['措施有效率'] || row['effectiveness'] || ''),
          pumpDateValue,
          sightDateValue,
          String(row['本轮措施类型'] || row['measureTypeCurrent'] || row['措施类型'] || ''),
          String(row['上轮措施类型'] || row['measureTypePrev'] || ''),
          parseNum(row['本轮注汽量'] || row['steamInjection'] || row['累注汽量']),
          parseNum(row['本轮排水期'] || row['drainagePeriod'] || row['排水期']),
          parseNum(row['本轮同期产油'] || row['oilCurrent'] || row['措前产油']),
          parseNum(row['上轮同期产油'] || row['oilPrev']),
        ]
      );
    });

    // 过滤掉 null（跳过的行），只执行有效的 Promise
    const validPromises = insertPromises.filter(p => p !== null);
    const skippedCount = jsonData.length - validPromises.length;
    
    console.log(`[Measure Upload] Total rows: ${jsonData.length}, Valid: ${validPromises.length}, Skipped: ${skippedCount}`);
    console.log(`[Measure Upload] insertPromises length: ${insertPromises.length}`);
    console.log(`[Measure Upload] validPromises length: ${validPromises.length}`);
    
    if (validPromises.length > 0) {
      console.log(`[Measure Upload] Starting to insert ${validPromises.length} rows...`);
      try {
        const results = await Promise.all(validPromises);
        console.log(`[Measure Upload] Successfully inserted ${results.length} rows`);
      } catch (insertError: any) {
        console.error(`[Measure Upload] Error during insertion:`, insertError);
        throw insertError;
      }
    } else {
      console.warn(`[Measure Upload] No valid promises to execute!`);
    }

    res.json({ 
      message: `成功导入 ${validPromises.length} 条数据${skippedCount > 0 ? `，跳过 ${skippedCount} 条` : ''}`,
      count: validPromises.length,
      skipped: skippedCount
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 数据处理函数
function processMeasureData(data: any[]) {
  const effectivenessMap: Record<string, number> = { A: 0, B: 0, C: 0, D: 0 };
  
  interface PumpAgg {
    count: number;
    steamSum: number;
    drainageSum: number;
    oilCurrentSum: number;
    oilPrevSum: number;
  }
  const pumpMonthMap: Record<string, PumpAgg> = {};
  const sightMonthMap: Record<string, number> = {};
  const typeStatsMap: Record<string, { currentCount: number, prevCount: number, currentOil: number, prevOil: number }> = {};

  const getMonthStr = (val: any): string | null => {
    if (!val) return null;
    let d: Date | null = null;
    
    if (val instanceof Date && !isNaN(val.getTime())) {
      d = val;
    } else if (typeof val === 'string') {
      const parsed = new Date(val);
      if (!isNaN(parsed.getTime())) {
        d = parsed;
      }
    }

    if (d) {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }
    return null;
  };

  const getNum = (val: any) => {
    if (typeof val === 'number') return Number(val);
    if (!val) return 0;
    const num = parseFloat(String(val));
    return isNaN(num) ? 0 : num;
  };

  data.forEach((row, idx) => {
    // Effectiveness
    if (row.effectiveness) {
      const val = String(row.effectiveness).trim().toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(val)) {
        effectivenessMap[val]++;
      }
    }

    // Pump Date Aggregation (based on pump_date)
    const pumpMonth = getMonthStr(row.pump_date);
    if (pumpMonth) {
      if (!pumpMonthMap[pumpMonth]) {
        pumpMonthMap[pumpMonth] = { count: 0, steamSum: 0, drainageSum: 0, oilCurrentSum: 0, oilPrevSum: 0 };
      }
      const agg = pumpMonthMap[pumpMonth];
      agg.count++;
      agg.steamSum += getNum(row.steam_injection);
      agg.drainageSum += getNum(row.drainage_period);
      agg.oilCurrentSum += getNum(row.oil_current);
      agg.oilPrevSum += getNum(row.oil_prev);
    } else if (idx < 3) {
      console.log(`[processMeasureData] Row ${idx} has no pump_date:`, row.pump_date);
    }

    // Sight Date Aggregation (based on sight_date)
    const sightMonth = getMonthStr(row.sight_date);
    if (sightMonth) {
      sightMonthMap[sightMonth] = (sightMonthMap[sightMonth] || 0) + 1;
    }

    // Measure Types
    const currentOil = getNum(row.oil_current);
    const prevOil = getNum(row.oil_prev);

    if (row.measure_type_current && String(row.measure_type_current).trim()) {
      const type = String(row.measure_type_current).trim();
      if (!typeStatsMap[type]) typeStatsMap[type] = { currentCount: 0, prevCount: 0, currentOil: 0, prevOil: 0 };
      typeStatsMap[type].currentCount++;
      typeStatsMap[type].currentOil += currentOil;
    }

    if (row.measure_type_prev && String(row.measure_type_prev).trim()) {
      const type = String(row.measure_type_prev).trim();
      if (!typeStatsMap[type]) typeStatsMap[type] = { currentCount: 0, prevCount: 0, currentOil: 0, prevOil: 0 };
      typeStatsMap[type].prevCount++;
      typeStatsMap[type].prevOil += prevOil;
    }
  });

  console.log('[processMeasureData] pumpMonthMap:', pumpMonthMap);
  console.log('[processMeasureData] sightMonthMap:', sightMonthMap);
  console.log('[processMeasureData] typeStatsMap:', typeStatsMap);

  const allMonths = Array.from(new Set([...Object.keys(pumpMonthMap), ...Object.keys(sightMonthMap)])).sort();

  const monthlyStats = allMonths.map(date => {
    const p = pumpMonthMap[date] || { count: 0, steamSum: 0, drainageSum: 0, oilCurrentSum: 0, oilPrevSum: 0 };
    const sightCount = sightMonthMap[date] || 0;

    return {
      date,
      wellCount: p.count,
      avgSteam: p.count ? parseFloat((p.steamSum / p.count).toFixed(2)) : 0,
      avgDrainage: p.count ? parseFloat((p.drainageSum / p.count).toFixed(2)) : 0,
      avgOilCurrent: p.count ? parseFloat((p.oilCurrentSum / p.count).toFixed(2)) : 0,
      avgOilPrev: p.count ? parseFloat((p.oilPrevSum / p.count).toFixed(2)) : 0,
      oilSightCount: sightCount
    };
  });

  const effectiveness = Object.entries(effectivenessMap)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  const measureTypeStats = Object.entries(typeStatsMap)
    .map(([type, stats]) => ({
      type,
      ...stats,
      currentOil: Math.round(stats.currentOil * 100) / 100,
      prevOil: Math.round(stats.prevOil * 100) / 100,
    }))
    .sort((a, b) => b.currentCount - a.currentCount);

  return {
    effectiveness,
    monthlyStats,
    measureTypeStats
  };
}

export default router;
