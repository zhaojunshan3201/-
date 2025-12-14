import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { AuthUser } from '../types';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// 公开注册：任何人可以注册普通用户
router.post('/signup', async (req, res) => {
  const { username, password, phone, group_name } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: '用户名和密码必填' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: '密码至少6位' });
  }
  const [rows] = await pool.query('SELECT id FROM users WHERE username=?', [username]);
  if (Array.isArray(rows) && rows.length > 0) {
    return res.status(409).json({ message: '用户名已存在' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await pool.query(
    'INSERT INTO users (username, password_hash, role, phone, group_name) VALUES (?,?,?,?,?)',
    [username, passwordHash, 'user', phone || null, group_name || null]
  );
  return res.json({ message: '注册成功' });
});

// 管理员创建用户（可指定角色）
router.post('/register', requireAuth, requireAdmin, async (req, res) => {
  const { username, password, role = 'user', phone, group_name } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: '用户名和密码必填' });
  }
  // 密码长度验证
  if (password.length < 6) {
    return res.status(400).json({ message: '密码至少6位' });
  }
  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: '角色非法' });
  }
  const [rows] = await pool.query('SELECT id FROM users WHERE username=?', [username]);
  if (Array.isArray(rows) && rows.length > 0) {
    return res.status(409).json({ message: '用户名已存在' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  await pool.query(
    'INSERT INTO users (username, password_hash, role, phone, group_name) VALUES (?,?,?,?,?)',
    [username, passwordHash, role, phone || null, group_name || null]
  );
  return res.json({ message: '创建成功' });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: '用户名和密码必填' });
  }
  const [rows] = await pool.query(
    'SELECT id, username, password_hash, role FROM users WHERE username=? LIMIT 1',
    [username]
  );
  const user = Array.isArray(rows) ? (rows[0] as any) : null;
  if (!user) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }
  const match = await bcrypt.compare(password, user.password_hash);
  if (!match) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }
  const token = jwt.sign(
    { userId: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
  return res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

router.get('/profile', requireAuth, async (req, res) => {
  const user = req.user as AuthUser;
  return res.json({ user });
});

// 修改密码
router.post('/change-password', requireAuth, async (req, res) => {
  const { current_password, new_password } = req.body;
  const user = req.user as AuthUser;

  if (!current_password || !new_password) {
    return res.status(400).json({ message: '当前密码和新密码必填' });
  }

  if (new_password.length < 6) {
    return res.status(400).json({ message: '新密码至少6位' });
  }

  // 获取用户当前密码哈希
  const [rows] = await pool.query(
    'SELECT password_hash FROM users WHERE id = ?',
    [user.id]
  );
  const userData = Array.isArray(rows) ? (rows[0] as any) : null;

  if (!userData) {
    return res.status(404).json({ message: '用户不存在' });
  }

  // 验证当前密码
  const match = await bcrypt.compare(current_password, userData.password_hash);
  if (!match) {
    return res.status(401).json({ message: '当前密码错误' });
  }

  // 更新密码
  const newPasswordHash = await bcrypt.hash(new_password, 10);
  await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newPasswordHash, user.id]);

  return res.json({ message: '密码修改成功' });
});

// 获取用户列表 (Admin only)
router.get('/users', requireAuth, requireAdmin, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    'SELECT id, username, role, phone, group_name, created_at, updated_at FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [limit, offset]
  );

  const [countResult] = await pool.query('SELECT COUNT(*) as total FROM users');
  const total = (countResult as any[])[0].total;

  return res.json({
    items: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// 更新用户信息 (Admin only)
router.patch('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  const userId = Number(req.params.id);
  const { role, phone, group_name } = req.body;

  // 验证角色
  if (role && !['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: '角色非法' });
  }

  // 构建更新字段
  const updates: string[] = [];
  const values: any[] = [];

  if (role !== undefined) {
    updates.push('role = ?');
    values.push(role);
  }
  if (phone !== undefined) {
    updates.push('phone = ?');
    values.push(phone || null);
  }
  if (group_name !== undefined) {
    updates.push('group_name = ?');
    values.push(group_name || null);
  }

  if (updates.length === 0) {
    return res.status(400).json({ message: '没有要更新的字段' });
  }

  values.push(userId);
  const [result] = await pool.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
    values
  );

  if ((result as any).affectedRows === 0) {
    return res.status(404).json({ message: '用户不存在' });
  }

  return res.json({ message: '更新成功' });
});

// 删除用户及关联数据 (Admin only)
router.delete('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  const userId = Number(req.params.id);
  const currentUser = req.user as AuthUser;

  // 防止删除自己
  if (currentUser.id === userId) {
    return res.status(400).json({ message: '不能删除自己的账户' });
  }

  // 删除用户的论坛回复
  await pool.query('DELETE FROM forum_replies WHERE author_id = ?', [userId]);

  // 删除用户的论坛帖子的回复，然后删除帖子
  await pool.query(
    'DELETE FROM forum_replies WHERE post_id IN (SELECT id FROM forum_posts WHERE author_id = ?)',
    [userId]
  );
  await pool.query('DELETE FROM forum_posts WHERE author_id = ?', [userId]);

  // 删除用户
  const [result] = await pool.query('DELETE FROM users WHERE id = ?', [userId]);

  if ((result as any).affectedRows === 0) {
    return res.status(404).json({ message: '用户不存在' });
  }

  return res.json({ message: '删除成功' });
});

export default router;

