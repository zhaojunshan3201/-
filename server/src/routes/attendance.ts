import { Router, Request, Response } from 'express';
import { getDb } from '../db';
import { requireAuth } from '../middleware/auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ========== 合并API - 一次获取所有考勤数据 ==========
router.get('/all', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    // 并行查询所有数据
    const [members, records, leaves, wellDuties, duties, holidays, shifts, rotationRows] = await Promise.all([
      db.all('SELECT id, name, position, annual_leave_entitlement as annualLeaveEntitlement, is_well_duty_required as isWellDutyRequired, is_duty_required as isDutyRequired FROM attendance_members ORDER BY created_at'),
      db.all('SELECT id, member_id as memberId, date, status FROM attendance_records ORDER BY date DESC'),
      db.all('SELECT id, member_id as memberId, date, type, duration, reason FROM attendance_leaves ORDER BY date DESC'),
      db.all('SELECT id, member_id as memberId, date, well_name as wellName, description, photo FROM attendance_well_duties ORDER BY date DESC'),
      db.all('SELECT id, member_id as memberId, date, type, note FROM attendance_duties ORDER BY date DESC'),
      db.all('SELECT id, date, name FROM attendance_holidays ORDER BY date'),
      db.all('SELECT id, date, name FROM attendance_workday_shifts ORDER BY date'),
      db.all('SELECT member_id as memberId FROM attendance_rotation_order ORDER BY sort_order')
    ]);

    const rotationOrder = rotationRows.map((r: any) => r.memberId);

    res.json({
      members: { items: members },
      records: { items: records },
      leaves: { items: leaves },
      wellDuties: { items: wellDuties },
      duties: { items: duties },
      holidays: { items: holidays },
      shifts: { items: shifts },
      rotationOrder: { order: rotationOrder }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取考勤数据失败' });
  }
});

// 配置上传目录
const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
const wellDutyDir = path.join(uploadDir, 'wellduty');
if (!fs.existsSync(wellDutyDir)) {
  fs.mkdirSync(wellDutyDir, { recursive: true });
}

// 配置multer存储
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, wellDutyDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${uuidv4().slice(0, 8)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只允许上传图片文件'));
    }
  }
});

// ========== 成员管理 ==========
router.get('/members', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      'SELECT id, name, position, annual_leave_entitlement as annualLeaveEntitlement, is_well_duty_required as isWellDutyRequired, is_duty_required as isDutyRequired FROM attendance_members ORDER BY created_at'
    );
    res.json({ items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取成员失败' });
  }
});

router.post('/members', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { id, name, position, annualLeaveEntitlement, isWellDutyRequired, isDutyRequired } = req.body;
    const memberId = id || uuidv4();
    await db.run(
      'INSERT INTO attendance_members (id, name, position, annual_leave_entitlement, is_well_duty_required, is_duty_required) VALUES (?, ?, ?, ?, ?, ?)',
      [memberId, name, position || '', annualLeaveEntitlement || 5, isWellDutyRequired ? 1 : 0, isDutyRequired ? 1 : 0]
    );
    res.json({ success: true, id: memberId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '创建成员失败' });
  }
});

router.patch('/members/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { name, position, annualLeaveEntitlement, isWellDutyRequired, isDutyRequired } = req.body;
    await db.run(
      'UPDATE attendance_members SET name=?, position=?, annual_leave_entitlement=?, is_well_duty_required=?, is_duty_required=? WHERE id=?',
      [name, position, annualLeaveEntitlement, isWellDutyRequired ? 1 : 0, isDutyRequired ? 1 : 0, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '更新成员失败' });
  }
});

router.delete('/members/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    await db.run('DELETE FROM attendance_members WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '删除成员失败' });
  }
});

// ========== 签到记录 ==========
router.get('/records', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      'SELECT id, member_id as memberId, date, status FROM attendance_records ORDER BY date DESC'
    );
    res.json({ items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取签到记录失败' });
  }
});

router.post('/records', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { id, memberId, date, status } = req.body;
    // 先检查是否已存在该成员该日期的记录（SQLite日期为TEXT格式）
    const existing = await db.all(
      'SELECT id FROM attendance_records WHERE member_id = ? AND date = ?',
      [memberId, date]
    );

    if (existing.length > 0) {
      // 更新现有记录
      await db.run(
        'UPDATE attendance_records SET status = ? WHERE id = ?',
        [status, existing[0].id]
      );
      res.json({ success: true, id: existing[0].id });
    } else {
      // 插入新记录
      const recordId = id || uuidv4();
      await db.run(
        'INSERT INTO attendance_records (id, member_id, date, status) VALUES (?, ?, ?, ?)',
        [recordId, memberId, date, status]
      );
      res.json({ success: true, id: recordId });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '保存签到记录失败' });
  }
});

// ========== 请假记录 ==========
router.get('/leaves', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      'SELECT id, member_id as memberId, date, type, duration, reason FROM attendance_leaves ORDER BY date DESC'
    );
    res.json({ items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取请假记录失败' });
  }
});

router.post('/leaves', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { id, memberId, date, type, duration, reason } = req.body;
    const leaveId = id || uuidv4();
    await db.run(
      'INSERT INTO attendance_leaves (id, member_id, date, type, duration, reason) VALUES (?, ?, ?, ?, ?, ?)',
      [leaveId, memberId, date, type, duration, reason || '']
    );
    res.json({ success: true, id: leaveId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '保存请假记录失败' });
  }
});

router.delete('/leaves/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    await db.run('DELETE FROM attendance_leaves WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '删除请假记录失败' });
  }
});

// ========== 上井考核记录 ==========
router.get('/well-duties', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      'SELECT id, member_id as memberId, date, well_name as wellName, description, photo FROM attendance_well_duties ORDER BY date DESC'
    );
    res.json({ items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取上井记录失败' });
  }
});

// 上传上井考核图片
router.post('/well-duties/upload', requireAuth, upload.single('photo'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '请上传图片' });
    }
    const photoUrl = `/uploads/wellduty/${req.file.filename}`;
    res.json({ success: true, url: photoUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '上传图片失败' });
  }
});

router.post('/well-duties', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { id, memberId, date, wellName, description, photo } = req.body;
    const dutyId = id || uuidv4();
    await db.run(
      'INSERT INTO attendance_well_duties (id, member_id, date, well_name, description, photo) VALUES (?, ?, ?, ?, ?, ?)',
      [dutyId, memberId, date, wellName, description || '', photo || '']
    );
    res.json({ success: true, id: dutyId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '保存上井记录失败' });
  }
});

router.delete('/well-duties/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    // 先获取图片路径
    const rows = await db.all('SELECT photo FROM attendance_well_duties WHERE id=?', [req.params.id]);
    if (rows.length > 0 && rows[0].photo) {
      const photoPath = path.join(uploadDir, rows[0].photo.replace('/uploads/', ''));
      if (fs.existsSync(photoPath)) {
        fs.unlinkSync(photoPath);
      }
    }
    await db.run('DELETE FROM attendance_well_duties WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '删除上井记录失败' });
  }
});

// ========== 值班记录 ==========
router.get('/duties', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      'SELECT id, member_id as memberId, date, type, note FROM attendance_duties ORDER BY date DESC'
    );
    res.json({ items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取值班记录失败' });
  }
});

router.post('/duties', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { id, memberId, date, type, note } = req.body;
    const dutyId = id || uuidv4();
    // 检查同一天同一人是否已有记录
    const existing = await db.all(
      'SELECT id FROM attendance_duties WHERE member_id = ? AND date = ?',
      [memberId, date]
    );
    if (existing.length > 0) {
      // 更新现有记录
      await db.run(
        'UPDATE attendance_duties SET type = ?, note = ? WHERE id = ?',
        [type, note || '', existing[0].id]
      );
      res.json({ success: true, id: existing[0].id });
    } else {
      // 插入新记录（一天可以有多人值班）
      await db.run(
        'INSERT INTO attendance_duties (id, member_id, date, type, note) VALUES (?, ?, ?, ?, ?)',
        [dutyId, memberId, date, type, note || '']
      );
      res.json({ success: true, id: dutyId });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '保存值班记录失败' });
  }
});

router.post('/duties/batch', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { duties } = req.body;
    for (const duty of duties) {
      const dutyId = duty.id || uuidv4();
      // 检查同一天同一人是否已有记录
      const existing = await db.all(
        'SELECT id FROM attendance_duties WHERE member_id = ? AND date = ?',
        [duty.memberId, duty.date]
      );
      if (existing.length > 0) {
        await db.run(
          'UPDATE attendance_duties SET type = ?, note = ? WHERE id = ?',
          [duty.type, duty.note || '', existing[0].id]
        );
      } else {
        await db.run(
          'INSERT INTO attendance_duties (id, member_id, date, type, note) VALUES (?, ?, ?, ?, ?)',
          [dutyId, duty.memberId, duty.date, duty.type, duty.note || '']
        );
      }
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '批量保存值班记录失败' });
  }
});

router.delete('/duties/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    await db.run('DELETE FROM attendance_duties WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '删除值班记录失败' });
  }
});

// ========== 法定假日 ==========
router.get('/holidays', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT id, date, name FROM attendance_holidays ORDER BY date');
    res.json({ items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取假日失败' });
  }
});

router.post('/holidays', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { id, date, name } = req.body;
    const holidayId = id || uuidv4();
    await db.run(
      'INSERT INTO attendance_holidays (id, date, name) VALUES (?, ?, ?) ON CONFLICT(date) DO UPDATE SET name=excluded.name',
      [holidayId, date, name]
    );
    res.json({ success: true, id: holidayId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '保存假日失败' });
  }
});

router.post('/holidays/batch', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { holidays } = req.body;
    for (const h of holidays) {
      const holidayId = h.id || uuidv4();
      await db.run(
        'INSERT INTO attendance_holidays (id, date, name) VALUES (?, ?, ?) ON CONFLICT(date) DO UPDATE SET name=excluded.name',
        [holidayId, h.date, h.name]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '批量保存假日失败' });
  }
});

router.delete('/holidays/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    await db.run('DELETE FROM attendance_holidays WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '删除假日失败' });
  }
});

// ========== 调休补班 ==========
router.get('/shifts', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT id, date, name FROM attendance_workday_shifts ORDER BY date');
    res.json({ items: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取调休补班失败' });
  }
});

router.post('/shifts', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { id, date, name } = req.body;
    const shiftId = id || uuidv4();
    await db.run(
      'INSERT INTO attendance_workday_shifts (id, date, name) VALUES (?, ?, ?) ON CONFLICT(date) DO UPDATE SET name=excluded.name',
      [shiftId, date, name]
    );
    res.json({ success: true, id: shiftId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '保存调休补班失败' });
  }
});

router.post('/shifts/batch', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { shifts } = req.body;
    for (const s of shifts) {
      const shiftId = s.id || uuidv4();
      await db.run(
        'INSERT INTO attendance_workday_shifts (id, date, name) VALUES (?, ?, ?) ON CONFLICT(date) DO UPDATE SET name=excluded.name',
        [shiftId, s.date, s.name]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '批量保存调休补班失败' });
  }
});

router.delete('/shifts/:id', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    await db.run('DELETE FROM attendance_workday_shifts WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '删除调休补班失败' });
  }
});

// ========== 值班轮换顺序 ==========
router.get('/rotation-order', async (_req: Request, res: Response) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      'SELECT member_id as memberId FROM attendance_rotation_order ORDER BY sort_order'
    );
    const order = rows.map((r: any) => r.memberId);
    res.json({ order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '获取轮换顺序失败' });
  }
});

router.post('/rotation-order', requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const { order } = req.body;
    // 清空旧数据
    await db.run('DELETE FROM attendance_rotation_order');
    // 插入新顺序
    for (let i = 0; i < order.length; i++) {
      await db.run(
        'INSERT INTO attendance_rotation_order (member_id, sort_order) VALUES (?, ?)',
        [order[i], i]
      );
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: '保存轮换顺序失败' });
  }
});

export default router;
