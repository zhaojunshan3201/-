import { Router } from 'express';
import { getDb } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import * as XLSX from 'xlsx';

const router = Router();

// Excel 文件上传配置
const excelStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const dir = path.join(__dirname, '../../uploads/excel');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, `indicator-data-${Date.now()}${path.extname(file.originalname)}`);
  }
});
const excelUpload = multer({ storage: excelStorage });

// 重点情况
router.get('/situations', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM key_situations ORDER BY date DESC');
  res.json({ items: rows });
});

router.post('/situations', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { name, category, date, publisher, status, details } = req.body;
  // 必填字段验证
  if (!name || !category || !date) {
    return res.status(400).json({ message: 'name, category, date 必填' });
  }
  await db.run(
    'INSERT INTO key_situations (name, category, date, publisher, status, details) VALUES (?,?,?,?,?,?)',
    [name, category, date, publisher, status, details]
  );
  res.json({ message: '创建成功' });
});

router.patch('/situations/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const { name, category, date, publisher, status, details } = req.body;
  const result = await db.run(
    'UPDATE key_situations SET name=?, category=?, date=?, publisher=?, status=?, details=? WHERE id=?',
    [name, category, date, publisher, status, details, id]
  );
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '更新成功' });
});

router.delete('/situations/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM key_situations WHERE id=?', [id]);
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '删除成功' });
});

// 问题井
router.get('/problem-wells', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM problem_wells ORDER BY date DESC');
  res.json({ items: rows });
});

router.post('/problem-wells', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { well_no, block, date, reason, liquid, oil, advice, predicted_gain, normal_dynagraph_url, current_dynagraph_url } = req.body;
  // 必填字段验证
  if (!well_no) {
    return res.status(400).json({ message: 'well_no 必填' });
  }
  await db.run(
    'INSERT INTO problem_wells (well_no, block, date, reason, liquid, oil, advice, predicted_gain, normal_dynagraph_url, current_dynagraph_url) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [well_no, block, date, reason, liquid, oil, advice, predicted_gain, normal_dynagraph_url, current_dynagraph_url]
  );
  res.json({ message: '创建成功' });
});

router.patch('/problem-wells/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const { well_no, block, date, reason, liquid, oil, advice, predicted_gain, normal_dynagraph_url, current_dynagraph_url } = req.body;
  const result = await db.run(
    'UPDATE problem_wells SET well_no=?, block=?, date=?, reason=?, liquid=?, oil=?, advice=?, predicted_gain=?, normal_dynagraph_url=?, current_dynagraph_url=? WHERE id=?',
    [well_no, block, date, reason, liquid, oil, advice, predicted_gain, normal_dynagraph_url, current_dynagraph_url, id]
  );
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '更新成功' });
});

router.delete('/problem-wells/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM problem_wells WHERE id=?', [id]);
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '删除成功' });
});

// 生产指标
router.get('/production/indicators', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM production_indicators ORDER BY metric_date DESC');
  res.json({ items: rows });
});

router.post('/production/indicators', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { metric_date, name, value, extra } = req.body;
  // 必填字段验证
  if (!metric_date || !name || value === undefined || value === null) {
    return res.status(400).json({ message: 'metric_date, name, value 必填' });
  }
  await db.run(
    'INSERT INTO production_indicators (metric_date, name, value, extra) VALUES (?,?,?,?)',
    [metric_date, name, value, JSON.stringify(extra || {})]
  );
  res.json({ message: '创建成功' });
});

router.patch('/production/indicators/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const { metric_date, name, value, extra } = req.body;
  const result = await db.run(
    'UPDATE production_indicators SET metric_date=?, name=?, value=?, extra=? WHERE id=?',
    [metric_date, name, value, JSON.stringify(extra || {}), id]
  );
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '更新成功' });
});

router.delete('/production/indicators/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM production_indicators WHERE id=?', [id]);
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '删除成功' });
});

// 报表
router.get('/reports', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM daily_reports ORDER BY created_at DESC');
  res.json({ items: rows });
});

router.post('/reports', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { title, month, file_url } = req.body;
  // 必填字段验证
  if (!title || !file_url) {
    return res.status(400).json({ message: 'title, file_url 必填' });
  }
  await db.run(
    'INSERT INTO daily_reports (title, month, file_url) VALUES (?,?,?)',
    [title, month, file_url]
  );
  res.json({ message: '创建成功' });
});

router.patch('/reports/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const { title, month, file_url } = req.body;
  const result = await db.run(
    'UPDATE daily_reports SET title=?, month=?, file_url=? WHERE id=?',
    [title, month, file_url, id]
  );
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '更新成功' });
});

router.delete('/reports/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM daily_reports WHERE id=?', [id]);
  if (result.changes === 0) {
    return res.status(404).json({ message: '资源不存在' });
  }
  res.json({ message: '删除成功' });
});

// ========== 生产指标曲线 Excel 数据 ==========

// 获取已上传的 Excel 数据
router.get('/production/excel-data', async (_req, res) => {
  const db = await getDb();
  try {
    const rows = await db.all(
      'SELECT config_value FROM site_config WHERE config_key = ?',
      ['indicator_excel_data']
    );
    if (rows.length > 0 && rows[0].config_value) {
      const data = JSON.parse(rows[0].config_value);
      return res.json({ data });
    }
    return res.json({ data: [] });
  } catch (error) {
    console.error('获取 Excel 数据失败:', error);
    return res.json({ data: [] });
  }
});

// 上传并解析 Excel 文件
router.post('/production/excel-upload', requireAuth, requireAdmin, excelUpload.single('file'), async (req, res) => {
  const db = await getDb();
  try {
    if (!req.file) {
      return res.status(400).json({ message: '请上传文件' });
    }

    const filePath = req.file.path;

    // 解析 Excel 文件
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const rawData: any[] = XLSX.utils.sheet_to_json(worksheet);

    if (rawData.length === 0) {
      return res.status(400).json({ message: '未在表格中找到数据' });
    }

    // 清理数据
    const cleanedData = rawData.map(row => {
      const newRow: any = {};
      Object.keys(row).forEach(key => {
        const val = row[key];
        const num = parseFloat(val);
        if (!isNaN(num) && typeof val !== 'boolean') {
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

    // 保存到数据库
    const dataJson = JSON.stringify(cleanedData);
    await db.run(
      `INSERT INTO site_config (config_key, config_value, config_type)
       VALUES (?, ?, 'json')
       ON CONFLICT(config_key) DO UPDATE SET config_value = excluded.config_value, updated_at = datetime('now','localtime')`,
      ['indicator_excel_data', dataJson]
    );

    return res.json({ message: '上传成功', data: cleanedData });
  } catch (error: any) {
    console.error('Excel 上传处理失败:', error);
    return res.status(500).json({ message: error.message || '文件处理失败' });
  }
});

export default router;
