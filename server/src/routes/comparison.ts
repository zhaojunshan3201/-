import { Router, Request, Response } from 'express';
import { pool } from '../db';
import multer from 'multer';
import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

const uploadDir = path.join(process.cwd(), 'uploads', 'comparison');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    // 固定文件名，覆盖旧文件
    cb(null, 'comparison_data.xlsx');
  },
});
const upload = multer({ 
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB
  }
});

// 元数据文件路径
const metaFilePath = path.join(uploadDir, 'meta.json');

// 读取元数据
function readMeta() {
  try {
    if (fs.existsSync(metaFilePath)) {
      return JSON.parse(fs.readFileSync(metaFilePath, 'utf-8'));
    }
  } catch (e) {}
  return null;
}

// 写入元数据
function writeMeta(data: any) {
  fs.writeFileSync(metaFilePath, JSON.stringify(data, null, 2));
}

// 获取对比分析数据（支持分页）
router.get('/data', async (req: Request, res: Response) => {
  try {
    const meta = readMeta();
    if (!meta) {
      return res.json({ data: null, fileName: null, uploadedAt: null, total: 0 });
    }

    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 5000;
    const all = req.query.all === 'true';

    const dataFilePath = path.join(uploadDir, 'comparison_data.xlsx');
    if (!fs.existsSync(dataFilePath)) {
      return res.json({ data: null, fileName: null, uploadedAt: null, total: 0 });
    }

    // 读取Excel
    const workbook = XLSX.readFile(dataFilePath, { cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    const total = jsonData.length;
    
    // 如果请求全部数据或数据量不大，返回全部
    if (all || total <= 10000) {
      return res.json({
        data: jsonData,
        fileName: meta.fileName,
        uploadedAt: meta.uploadedAt,
        total,
        page: 1,
        pageSize: total,
        totalPages: 1
      });
    }

    // 分页返回
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pageData = jsonData.slice(start, end);

    res.json({
      data: pageData,
      fileName: meta.fileName,
      uploadedAt: meta.uploadedAt,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    });
  } catch (err: any) {
    console.error('获取对比分析数据失败:', err);
    res.status(500).json({ error: err.message });
  }
});

// 获取元数据（不含数据）
router.get('/meta', async (_req: Request, res: Response) => {
  try {
    const meta = readMeta();
    if (!meta) {
      return res.json({ fileName: null, uploadedAt: null, total: 0 });
    }
    res.json(meta);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 上传对比分析Excel (管理员)
router.post('/upload', requireAuth, requireAdmin, upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请上传文件' });
    }

    const filePath = req.file.path;
    
    // 修复文件名编码问题（multer 可能使用 latin1 编码）
    let originalName = req.file.originalname;
    try {
      // 尝试将 latin1 编码转换为 UTF-8
      originalName = Buffer.from(req.file.originalname, 'latin1').toString('utf8');
    } catch (e) {
      // 如果转换失败，使用原始文件名
      originalName = req.file.originalname;
    }
    
    // 读取Excel获取行数
    const workbook = XLSX.readFile(filePath, { cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const ref = sheet['!ref'];
    
    let rowCount = 0;
    if (ref) {
      const range = XLSX.utils.decode_range(ref);
      rowCount = range.e.r; // 总行数（不含表头，因为从0开始）
    }

    // 保存元数据
    writeMeta({
      fileName: originalName,
      uploadedAt: new Date().toISOString(),
      total: rowCount
    });

    res.json({ message: '上传成功', count: rowCount });
  } catch (err: any) {
    console.error('上传对比分析数据失败:', err);
    res.status(500).json({ error: err.message });
  }
});

// 删除对比分析数据 (管理员)
router.delete('/data', requireAuth, requireAdmin, async (_req: Request, res: Response) => {
  try {
    const dataFilePath = path.join(uploadDir, 'comparison_data.xlsx');
    if (fs.existsSync(dataFilePath)) {
      fs.unlinkSync(dataFilePath);
    }
    if (fs.existsSync(metaFilePath)) {
      fs.unlinkSync(metaFilePath);
    }
    res.json({ message: '数据已清空' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
