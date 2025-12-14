import express, { Request, Response } from 'express';
import { pool } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';
import * as XLSX from 'xlsx';
import multer from 'multer';

const router = express.Router();
const excelUpload = multer({ storage: multer.memoryStorage() });

// 获取注汽井数据
router.get('/data', requireAuth, async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM steam_injection_data ORDER BY created_at DESC LIMIT 1'
    );
    
    // MySQL2 返回 [rows, fields]
    const rows = Array.isArray(result) ? result[0] : result;
    
    if (rows && Array.isArray(rows) && rows.length > 0) {
      const data = rows[0] as any;
      try {
        const parsedData = JSON.parse(data.data_json);
        res.json({ 
          data: parsedData,
          fileName: data.file_name,
          uploadedAt: data.created_at
        });
      } catch {
        res.json({ data: null, fileName: null, uploadedAt: null });
      }
    } else {
      res.json({ data: null, fileName: null, uploadedAt: null });
    }
  } catch (error: any) {
    console.error('[Steam Injection Data] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// 上传注汽井Excel数据（仅管理员）
router.post('/upload', requireAuth, requireAdmin, excelUpload.single('file'), async (req: Request, res: Response) => {
  try {
    console.log('[Steam Injection Upload] Starting upload...');
    console.log('[Steam Injection Upload] req.file exists:', !!req.file);
    
    if (!req.file) {
      console.log('[Steam Injection Upload] No file received');
      return res.status(400).json({ error: '没有上传文件' });
    }

    if (!req.file.buffer || req.file.buffer.length === 0) {
      console.log('[Steam Injection Upload] Empty buffer');
      return res.status(400).json({ error: '文件内容为空' });
    }

    const buffer = req.file.buffer;
    const fileName = req.file.originalname || 'unknown.xlsx';
    
    console.log('[Steam Injection Upload] File received:', fileName, 'Size:', buffer.length);
    
    // 读取Excel文件
    let workbook;
    try {
      workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true, codepage: 65001 });
    } catch (xlsxErr: any) {
      console.error('[Steam Injection Upload] XLSX read error:', xlsxErr);
      return res.status(400).json({ error: '无法解析Excel文件' });
    }
    
    if (!workbook || !workbook.SheetNames || workbook.SheetNames.length === 0) {
      return res.status(400).json({ error: 'Excel文件中没有工作表' });
    }
    
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    
    if (!sheet) {
      return res.status(400).json({ error: '无法读取工作表' });
    }
    
    let jsonData: any[];
    try {
      jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as any[];
    } catch (parseErr: any) {
      console.error('[Steam Injection Upload] Parse error:', parseErr);
      return res.status(400).json({ error: '无法解析Excel数据' });
    }

    if (!jsonData || !Array.isArray(jsonData) || jsonData.length === 0) {
      return res.status(400).json({ error: 'Excel文件中没有数据' });
    }

    // 获取表头 - 安全检查
    const firstRow = jsonData[0];
    const headers = (firstRow && typeof firstRow === 'object') ? Object.keys(firstRow) : [];

    console.log('[Steam Injection Upload] File:', fileName);
    console.log('[Steam Injection Upload] Rows:', jsonData.length);
    console.log('[Steam Injection Upload] Headers:', headers);

    // 保存数据到数据库
    const dataJson = JSON.stringify({
      fileName,
      headers,
      data: jsonData
    });

    await pool.query(
      'INSERT INTO steam_injection_data (file_name, data_json) VALUES (?, ?)',
      [fileName, dataJson]
    );

    console.log('[Steam Injection Upload] Success! Imported', jsonData.length, 'rows');

    res.json({ 
      message: `成功导入 ${jsonData.length} 条数据`,
      count: jsonData.length
    });
  } catch (error: any) {
    console.error('[Steam Injection Upload] Full error:', error);
    console.error('[Steam Injection Upload] Stack:', error.stack);
    res.status(500).json({ error: error.message || '上传失败' });
  }
});

export default router;
