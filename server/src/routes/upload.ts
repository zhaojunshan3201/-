import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { requireAuth } from '../middleware/auth';
import { getDb } from '../db';

const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 创建媒体文件子目录
const mediaDir = path.join(uploadDir, 'media');
if (!fs.existsSync(mediaDir)) {
  fs.mkdirSync(mediaDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(16).slice(2)}${ext}`;
    cb(null, name);
  },
});

// 媒体文件存储配置
const mediaStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, mediaDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(16).slice(2)}${ext}`;
    cb(null, name);
  },
});

// 允许的文件类型
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/x-msvideo', 'video/avi'];
const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];

// 文件大小限制 (字节)
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_AUDIO_SIZE = 20 * 1024 * 1024; // 20MB

// 获取文件类型
function getFileType(mimeType: string): 'image' | 'video' | 'audio' | null {
  if (ALLOWED_IMAGE_TYPES.includes(mimeType)) return 'image';
  if (ALLOWED_VIDEO_TYPES.includes(mimeType)) return 'video';
  if (ALLOWED_AUDIO_TYPES.includes(mimeType)) return 'audio';
  return null;
}

// 验证文件大小
function validateFileSize(fileType: string, size: number): boolean {
  switch (fileType) {
    case 'image': return size <= MAX_IMAGE_SIZE;
    case 'video': return size <= MAX_VIDEO_SIZE;
    case 'audio': return size <= MAX_AUDIO_SIZE;
    default: return false;
  }
}

// 媒体文件过滤器
const mediaFileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const fileType = getFileType(file.mimetype);
  if (!fileType) {
    cb(new Error(`不支持的文件类型: ${file.mimetype}。支持的格式: 图片(jpg,png,gif,webp), 视频(mp4,webm,avi), 音频(mp3,wav,ogg)`));
    return;
  }
  cb(null, true);
};

const upload = multer({ storage });

// 媒体文件上传配置
const mediaUpload = multer({
  storage: mediaStorage,
  fileFilter: mediaFileFilter,
  limits: {
    fileSize: MAX_VIDEO_SIZE, // 使用最大限制，具体验证在路由中进行
  },
});

const router = Router();

router.post('/', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: '未收到文件' });
  }
  const publicPath = `/uploads/${req.file.filename}`;
  res.json({ url: publicPath });
});

// 媒体文件上传API
router.post('/media', requireAuth, mediaUpload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '未收到文件' });
    }

    const fileType = getFileType(req.file.mimetype);
    if (!fileType) {
      // 删除已上传的文件
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ 
        message: `不支持的文件类型: ${req.file.mimetype}`,
        allowedTypes: {
          image: ALLOWED_IMAGE_TYPES,
          video: ALLOWED_VIDEO_TYPES,
          audio: ALLOWED_AUDIO_TYPES,
        }
      });
    }

    // 验证文件大小
    if (!validateFileSize(fileType, req.file.size)) {
      // 删除已上传的文件
      fs.unlinkSync(req.file.path);
      const maxSize = fileType === 'image' ? '10MB' : fileType === 'video' ? '100MB' : '20MB';
      return res.status(400).json({ 
        message: `文件大小超过限制。${fileType}类型最大允许${maxSize}`,
        maxSize,
        actualSize: req.file.size,
      });
    }

    const publicPath = `/uploads/media/${req.file.filename}`;
    
    // 保存文件元数据到数据库
    const userId = (req as any).user?.id || null;
    const db = await getDb();
    await db.run(
      'INSERT INTO media_files (filename, original_name, file_path, file_size, mime_type, file_type, uploaded_by) VALUES (?,?,?,?,?,?,?)',
      [req.file.filename, req.file.originalname, publicPath, req.file.size, req.file.mimetype, fileType, userId]
    );

    res.json({ 
      url: publicPath,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      fileType,
    });
  } catch (error: any) {
    console.error('媒体文件上传错误:', error);
    // 如果文件已上传，尝试删除
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ message: error.message || '文件上传失败' });
  }
});

// 获取媒体文件列表
router.get('/media', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const fileType = req.query.type as string;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM media_files';
    let countQuery = 'SELECT COUNT(*) as total FROM media_files';
    const params: any[] = [];

    if (fileType && ['image', 'video', 'audio'].includes(fileType)) {
      query += ' WHERE file_type = ?';
      countQuery += ' WHERE file_type = ?';
      params.push(fileType);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const rows = await db.all(query, params);
    const countResult = await db.get(countQuery, fileType ? [fileType] : []);
    const total = countResult.total;

    res.json({
      items: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    console.error('获取媒体文件列表错误:', error);
    res.status(500).json({ message: '获取媒体文件列表失败' });
  }
});

// 删除媒体文件
router.delete('/media/:id', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const id = Number(req.params.id);

    // 获取文件信息
    const rows = await db.all('SELECT * FROM media_files WHERE id = ?', [id]);
    const file = (rows as any[])[0];
    
    if (!file) {
      return res.status(404).json({ message: '文件不存在' });
    }

    // 删除物理文件
    const filePath = path.join(uploadDir, 'media', file.filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // 删除数据库记录
    await db.run('DELETE FROM media_files WHERE id = ?', [id]);

    res.json({ message: '删除成功' });
  } catch (error: any) {
    console.error('删除媒体文件错误:', error);
    res.status(500).json({ message: '删除文件失败' });
  }
});

export default router;

