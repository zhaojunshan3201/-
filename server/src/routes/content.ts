import { Router } from 'express';
import { pool } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { ResultSetHeader } from 'mysql2';

const router = Router();

// ========== 网站配置 ==========
router.get('/config', async (_req, res) => {
  const [rows] = await pool.query('SELECT config_key, config_value, config_type FROM site_config');
  const config: Record<string, any> = {};
  (rows as any[]).forEach(r => { config[r.config_key] = r.config_value; });
  res.json({ config });
});

router.post('/config', requireAuth, requireAdmin, async (req, res) => {
  const { key, value, type = 'text', description = '' } = req.body;
  if (!key) return res.status(400).json({ message: 'key 必填' });
  await pool.query(
    'INSERT INTO site_config (config_key, config_value, config_type, description) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE config_value=?, config_type=?',
    [key, value, type, description, value, type]
  );
  res.json({ message: '保存成功' });
});

// ========== 班组成员 ==========
router.get('/members', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM team_members ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.post('/members', requireAuth, requireAdmin, async (req, res) => {
  const { name, gender, age, contact, role, avatar, status = '在岗', sort_order = 0 } = req.body;
  if (!name) return res.status(400).json({ message: '姓名必填' });
  await pool.query(
    'INSERT INTO team_members (name, gender, age, contact, role, avatar, status, sort_order) VALUES (?,?,?,?,?,?,?,?)',
    [name, gender, age, contact, role, avatar, status, sort_order]
  );
  res.json({ message: '添加成功' });
});

router.patch('/members/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { name, gender, age, contact, role, avatar, status, sort_order } = req.body;
  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE team_members SET name=?, gender=?, age=?, contact=?, role=?, avatar=?, status=?, sort_order=? WHERE id=?',
    [name, gender, age, contact, role, avatar, status, sort_order, id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ message: '成员不存在' });
  res.json({ message: '更新成功' });
});

router.delete('/members/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [result] = await pool.query<ResultSetHeader>('DELETE FROM team_members WHERE id=?', [id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: '成员不存在' });
  res.json({ message: '删除成功' });
});

// ========== 新闻头条 ==========
router.get('/news', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM news_headlines WHERE is_active=1 ORDER BY sort_order ASC, publish_date DESC');
  res.json({ items: rows });
});

router.get('/news/all', requireAuth, requireAdmin, async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM news_headlines ORDER BY sort_order ASC, publish_date DESC');
  res.json({ items: rows });
});

router.post('/news', requireAuth, requireAdmin, async (req, res) => {
  const { title, summary, image_url, link_url, publish_date, is_active = 1, sort_order = 0 } = req.body;
  if (!title) return res.status(400).json({ message: '标题必填' });
  await pool.query(
    'INSERT INTO news_headlines (title, summary, image_url, link_url, publish_date, is_active, sort_order) VALUES (?,?,?,?,?,?,?)',
    [title, summary, image_url, link_url, publish_date, is_active, sort_order]
  );
  res.json({ message: '添加成功' });
});

router.patch('/news/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { title, summary, image_url, link_url, publish_date, is_active, sort_order } = req.body;
  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE news_headlines SET title=?, summary=?, image_url=?, link_url=?, publish_date=?, is_active=?, sort_order=? WHERE id=?',
    [title, summary, image_url, link_url, publish_date, is_active, sort_order, id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ message: '新闻不存在' });
  res.json({ message: '更新成功' });
});

router.delete('/news/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const [result] = await pool.query<ResultSetHeader>('DELETE FROM news_headlines WHERE id=?', [id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: '新闻不存在' });
  res.json({ message: '删除成功' });
});

// ========== 生产指标图表 ==========
router.get('/indicator-charts', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM indicator_charts ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.post('/indicator-charts', requireAuth, requireAdmin, async (req, res) => {
  const { chart_key, title, image_url, sort_order = 0 } = req.body;
  if (!chart_key || !title) return res.status(400).json({ message: 'chart_key和title必填' });
  await pool.query(
    'INSERT INTO indicator_charts (chart_key, title, image_url, sort_order) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE title=?, image_url=?, sort_order=?',
    [chart_key, title, image_url, sort_order, title, image_url, sort_order]
  );
  res.json({ message: '保存成功' });
});

router.patch('/indicator-charts/:key', requireAuth, requireAdmin, async (req, res) => {
  const key = req.params.key;
  const { title, image_url, sort_order } = req.body;
  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE indicator_charts SET title=?, image_url=?, sort_order=? WHERE chart_key=?',
    [title, image_url, sort_order, key]
  );
  if (result.affectedRows === 0) {
    await pool.query(
      'INSERT INTO indicator_charts (chart_key, title, image_url, sort_order) VALUES (?,?,?,?)',
      [key, title, image_url, sort_order || 0]
    );
  }
  res.json({ message: '更新成功' });
});

// ========== 班组风采轮播图 ==========
router.get('/team-photos', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM team_photos WHERE is_active=1 ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.get('/team-photos/all', requireAuth, requireAdmin, async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM team_photos ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.post('/team-photos', requireAuth, requireAdmin, async (req, res) => {
  const { image_url, title, sort_order = 0, is_active = 1 } = req.body;
  if (!image_url) return res.status(400).json({ message: '图片URL必填' });
  await pool.query('INSERT INTO team_photos (image_url, title, sort_order, is_active) VALUES (?,?,?,?)', [image_url, title, sort_order, is_active]);
  res.json({ message: '添加成功' });
});

router.delete('/team-photos/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  await pool.query('DELETE FROM team_photos WHERE id=?', [id]);
  res.json({ message: '删除成功' });
});

// ========== 日常跟踪图表 ==========
router.get('/tracking-charts', async (req, res) => {
  const category = req.query.category || 'measure';
  const [rows] = await pool.query('SELECT * FROM tracking_charts WHERE category=? ORDER BY sort_order ASC', [category]);
  res.json({ items: rows });
});

router.post('/tracking-charts', requireAuth, requireAdmin, async (req, res) => {
  const { chart_key, title, image_url, category = 'measure', sort_order = 0 } = req.body;
  if (!chart_key || !title) return res.status(400).json({ message: 'chart_key和title必填' });
  await pool.query(
    'INSERT INTO tracking_charts (chart_key, title, image_url, category, sort_order) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE title=?, image_url=?, sort_order=?',
    [chart_key, title, image_url, category, sort_order, title, image_url, sort_order]
  );
  res.json({ message: '保存成功' });
});

// ========== 月度报表下载 ==========
router.get('/monthly-reports', async (req, res) => {
  const category = req.query.category || 'occupied';
  const year = req.query.year || new Date().getFullYear();
  const [rows] = await pool.query('SELECT * FROM monthly_reports WHERE category=? AND year=? ORDER BY month ASC', [category, year]);
  res.json({ items: rows });
});

router.post('/monthly-reports', requireAuth, requireAdmin, async (req, res) => {
  const { year, month, title, file_url, category = 'occupied' } = req.body;
  if (!year || !month || !file_url) return res.status(400).json({ message: '年份、月份和文件URL必填' });
  await pool.query(
    'INSERT INTO monthly_reports (year, month, title, file_url, category) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE title=?, file_url=?',
    [year, month, title, file_url, category, title, file_url]
  );
  res.json({ message: '保存成功' });
});

router.delete('/monthly-reports/:id', requireAuth, requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  await pool.query('DELETE FROM monthly_reports WHERE id=?', [id]);
  res.json({ message: '删除成功' });
});

export default router;
