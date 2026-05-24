import { Router } from 'express';
import { getDb } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// ========== 网站配置 ==========
router.get('/config', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT config_key, config_value, config_type FROM site_config');
  const config: Record<string, any> = {};
  rows.forEach((r: any) => { config[r.config_key] = r.config_value; });
  res.json({ config });
});

router.post('/config', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { key, value, type = 'text', description = '' } = req.body;
  if (!key) return res.status(400).json({ message: 'key 必填' });
  await db.run(
    'INSERT INTO site_config (config_key, config_value, config_type, description) VALUES (?,?,?,?) ON CONFLICT(config_key) DO UPDATE SET config_value=excluded.config_value, config_type=excluded.config_type',
    [key, value, type, description]
  );
  res.json({ message: '保存成功' });
});

// ========== 班组成员 ==========
router.get('/members', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM team_members ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.post('/members', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { name, gender, age, contact, role, avatar, status = '在岗', sort_order = 0 } = req.body;
  if (!name) return res.status(400).json({ message: '姓名必填' });
  await db.run(
    'INSERT INTO team_members (name, gender, age, contact, role, avatar, status, sort_order) VALUES (?,?,?,?,?,?,?,?)',
    [name, gender, age, contact, role, avatar, status, sort_order]
  );
  res.json({ message: '添加成功' });
});

router.patch('/members/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const { name, gender, age, contact, role, avatar, status, sort_order } = req.body;
  const result = await db.run(
    'UPDATE team_members SET name=?, gender=?, age=?, contact=?, role=?, avatar=?, status=?, sort_order=? WHERE id=?',
    [name, gender, age, contact, role, avatar, status, sort_order, id]
  );
  if (result.changes === 0) return res.status(404).json({ message: '成员不存在' });
  res.json({ message: '更新成功' });
});

router.delete('/members/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM team_members WHERE id=?', [id]);
  if (result.changes === 0) return res.status(404).json({ message: '成员不存在' });
  res.json({ message: '删除成功' });
});

// ========== 新闻头条 ==========
router.get('/news', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM news_headlines WHERE is_active=1 ORDER BY sort_order ASC, publish_date DESC');
  res.json({ items: rows });
});

router.get('/news/all', requireAuth, requireAdmin, async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM news_headlines ORDER BY sort_order ASC, publish_date DESC');
  res.json({ items: rows });
});

// 获取新闻详情（包含HTML内容）
router.get('/news/:id', async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ message: '无效的新闻ID' });

  // 增加浏览次数
  await db.run('UPDATE news_headlines SET view_count = COALESCE(view_count, 0) + 1 WHERE id=?', [id]);

  const rows = await db.all(
    'SELECT id, title, summary, content, image_url, link_url, publish_date, is_active, sort_order, like_count, comment_count, author, view_count, created_at, updated_at FROM news_headlines WHERE id=?',
    [id]
  );

  const news = rows[0];
  if (!news) return res.status(404).json({ message: '新闻不存在' });

  res.json({ news });
});

router.post('/news', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { title, summary, content, image_url, link_url, publish_date, is_active = 1, sort_order = 0, author } = req.body;
  if (!title) return res.status(400).json({ message: '标题必填' });
  await db.run(
    'INSERT INTO news_headlines (title, summary, content, image_url, link_url, publish_date, is_active, sort_order, author) VALUES (?,?,?,?,?,?,?,?,?)',
    [title, summary, content || '', image_url, link_url, publish_date, is_active, sort_order, author]
  );
  res.json({ message: '添加成功' });
});

router.patch('/news/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const { title, summary, content, image_url, link_url, publish_date, is_active, sort_order, author } = req.body;

  // 构建动态更新语句
  const updates: string[] = [];
  const values: any[] = [];

  if (title !== undefined) { updates.push('title=?'); values.push(title); }
  if (summary !== undefined) { updates.push('summary=?'); values.push(summary); }
  if (content !== undefined) { updates.push('content=?'); values.push(content); }
  if (image_url !== undefined) { updates.push('image_url=?'); values.push(image_url); }
  if (link_url !== undefined) { updates.push('link_url=?'); values.push(link_url); }
  if (publish_date !== undefined) { updates.push('publish_date=?'); values.push(publish_date); }
  if (is_active !== undefined) { updates.push('is_active=?'); values.push(is_active); }
  if (sort_order !== undefined) { updates.push('sort_order=?'); values.push(sort_order); }
  if (author !== undefined) { updates.push('author=?'); values.push(author); }

  if (updates.length === 0) {
    return res.status(400).json({ message: '没有要更新的字段' });
  }

  values.push(id);
  const result = await db.run(
    `UPDATE news_headlines SET ${updates.join(', ')} WHERE id=?`,
    values
  );
  if (result.changes === 0) return res.status(404).json({ message: '新闻不存在' });
  res.json({ message: '更新成功' });
});

router.delete('/news/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const result = await db.run('DELETE FROM news_headlines WHERE id=?', [id]);
  if (result.changes === 0) return res.status(404).json({ message: '新闻不存在' });
  res.json({ message: '删除成功' });
});

// ========== 生产指标图表 ==========
router.get('/indicator-charts', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM indicator_charts ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.post('/indicator-charts', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { chart_key, title, image_url, sort_order = 0 } = req.body;
  if (!chart_key || !title) return res.status(400).json({ message: 'chart_key和title必填' });
  await db.run(
    'INSERT INTO indicator_charts (chart_key, title, image_url, sort_order) VALUES (?,?,?,?) ON CONFLICT(chart_key) DO UPDATE SET title=excluded.title, image_url=excluded.image_url, sort_order=excluded.sort_order',
    [chart_key, title, image_url, sort_order]
  );
  res.json({ message: '保存成功' });
});

router.patch('/indicator-charts/:key', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const key = req.params.key;
  const { title, image_url, sort_order } = req.body;
  const result = await db.run(
    'UPDATE indicator_charts SET title=?, image_url=?, sort_order=? WHERE chart_key=?',
    [title, image_url, sort_order, key]
  );
  if (result.changes === 0) {
    await db.run(
      'INSERT INTO indicator_charts (chart_key, title, image_url, sort_order) VALUES (?,?,?,?)',
      [key, title, image_url, sort_order || 0]
    );
  }
  res.json({ message: '更新成功' });
});

// ========== 班组风采轮播图 ==========
router.get('/team-photos', async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM team_photos WHERE is_active=1 ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.get('/team-photos/all', requireAuth, requireAdmin, async (_req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM team_photos ORDER BY sort_order ASC, id ASC');
  res.json({ items: rows });
});

router.post('/team-photos', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { image_url, title, sort_order = 0, is_active = 1 } = req.body;
  if (!image_url) return res.status(400).json({ message: '图片URL必填' });
  await db.run('INSERT INTO team_photos (image_url, title, sort_order, is_active) VALUES (?,?,?,?)', [image_url, title, sort_order, is_active]);
  res.json({ message: '添加成功' });
});

router.delete('/team-photos/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  await db.run('DELETE FROM team_photos WHERE id=?', [id]);
  res.json({ message: '删除成功' });
});

// ========== 日常跟踪图表 ==========
router.get('/tracking-charts', async (req, res) => {
  const db = await getDb();
  const category = req.query.category || 'measure';
  const rows = await db.all('SELECT * FROM tracking_charts WHERE category=? ORDER BY sort_order ASC', [category]);
  res.json({ items: rows });
});

router.post('/tracking-charts', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { chart_key, title, image_url, category = 'measure', sort_order = 0 } = req.body;
  if (!chart_key || !title) return res.status(400).json({ message: 'chart_key和title必填' });
  await db.run(
    'INSERT INTO tracking_charts (chart_key, title, image_url, category, sort_order) VALUES (?,?,?,?,?) ON CONFLICT(chart_key) DO UPDATE SET title=excluded.title, image_url=excluded.image_url, sort_order=excluded.sort_order',
    [chart_key, title, image_url, category, sort_order]
  );
  res.json({ message: '保存成功' });
});

// ========== 月度报表下载 ==========
router.get('/monthly-reports', async (req, res) => {
  const db = await getDb();
  const category = req.query.category || 'occupied';
  const year = req.query.year || new Date().getFullYear();
  const rows = await db.all('SELECT * FROM monthly_reports WHERE category=? AND year=? ORDER BY month ASC', [category, year]);
  res.json({ items: rows });
});

router.post('/monthly-reports', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const { year, month, title, file_url, category = 'occupied' } = req.body;
  if (!year || !month || !file_url) return res.status(400).json({ message: '年份、月份和文件URL必填' });
  await db.run(
    'INSERT INTO monthly_reports (year, month, title, file_url, category) VALUES (?,?,?,?,?) ON CONFLICT(year, month, category) DO UPDATE SET title=excluded.title, file_url=excluded.file_url',
    [year, month, title, file_url, category]
  );
  res.json({ message: '保存成功' });
});

router.delete('/monthly-reports/:id', requireAuth, requireAdmin, async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  await db.run('DELETE FROM monthly_reports WHERE id=?', [id]);
  res.json({ message: '删除成功' });
});

export default router;
