import { Router } from 'express';
import { pool } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';
import { ResultSetHeader } from 'mysql2';

const router = Router();

// 获取帖子列表（支持分类筛选，置顶优先）
router.get('/posts', async (req, res) => {
  const category = req.query.category as string | undefined;

  let query =
    `SELECT p.id, p.title, p.category, p.author_id, p.views, p.replies, p.summary, p.images, p.is_pinned, p.created_at, u.username as author_name 
     FROM forum_posts p 
     LEFT JOIN users u ON p.author_id = u.id 
     WHERE p.status = ?`;
  const params: any[] = ['published'];

  if (category) {
    query += ' AND p.category = ?';
    params.push(category);
  }

  // 置顶帖子优先，然后按创建时间降序
  query += ' ORDER BY p.is_pinned DESC, p.created_at DESC LIMIT 100';

  const [rows] = await pool.query(query, params);
  return res.json({ items: rows });
});

// 获取帖子详情（自动增加浏览量）
router.get('/posts/:id', async (req, res) => {
  const postId = Number(req.params.id);

  // 增加浏览量
  await pool.query('UPDATE forum_posts SET views = views + 1 WHERE id = ?', [postId]);

  // 获取帖子详情（关联用户表获取作者名）
  const [postRows] = await pool.query(
    `SELECT p.id, p.title, p.content, p.category, p.author_id, p.views, p.replies, p.summary, p.images, p.is_pinned, p.status, p.created_at, p.updated_at, u.username as author_name 
     FROM forum_posts p 
     LEFT JOIN users u ON p.author_id = u.id 
     WHERE p.id = ?`,
    [postId]
  );

  const posts = postRows as any[];
  if (posts.length === 0) {
    return res.status(404).json({ message: '帖子不存在' });
  }

  // 获取回复列表（关联用户表获取评论者用户名）
  const [replyRows] = await pool.query(
    `SELECT r.id, r.post_id, r.author_id, r.content, r.created_at, u.username as author_name 
     FROM forum_replies r 
     LEFT JOIN users u ON r.author_id = u.id 
     WHERE r.post_id = ? 
     ORDER BY r.created_at ASC`,
    [postId]
  );

  return res.json({
    post: posts[0],
    replies: replyRows,
  });
});

router.post('/posts', requireAuth, async (req, res) => {
  const { title, content, category = '技术攻关', images = [] } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: '标题和内容必填' });
  }
  const userId = req.user?.id;
  await pool.query(
    'INSERT INTO forum_posts (title, content, category, author_id, views, replies, summary, images) VALUES (?,?,?,?,0,0,?,?)',
    [title, content, category, userId, content.slice(0, 200), JSON.stringify(images)]
  );
  return res.json({ message: '发布成功' });
});

router.post('/posts/:id/replies', requireAuth, async (req, res) => {
  const { content } = req.body;
  const postId = Number(req.params.id);
  if (!content) return res.status(400).json({ message: '内容必填' });
  await pool.query(
    'INSERT INTO forum_replies (post_id, author_id, content) VALUES (?,?,?)',
    [postId, req.user?.id, content]
  );
  await pool.query('UPDATE forum_posts SET replies = replies + 1 WHERE id=?', [postId]);
  return res.json({ message: '回复成功' });
});

// 置顶/取消置顶帖子 (Admin only)
router.patch('/posts/:id/pin', requireAuth, requireAdmin, async (req, res) => {
  const postId = Number(req.params.id);
  const { is_pinned } = req.body;
  
  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE forum_posts SET is_pinned = ? WHERE id = ?',
    [is_pinned ? 1 : 0, postId]
  );
  
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: '帖子不存在' });
  }
  
  return res.json({ message: is_pinned ? '置顶成功' : '取消置顶成功' });
});

// 归档/取消归档帖子 (Admin only)
router.patch('/posts/:id/archive', requireAuth, requireAdmin, async (req, res) => {
  const postId = Number(req.params.id);
  const { archived } = req.body;
  const status = archived ? 'archived' : 'published';
  
  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE forum_posts SET status = ? WHERE id = ?',
    [status, postId]
  );
  
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: '帖子不存在' });
  }
  
  return res.json({ message: archived ? '归档成功' : '取消归档成功' });
});

// 删除帖子及所有回复 (Admin only)
router.delete('/posts/:id', requireAuth, requireAdmin, async (req, res) => {
  const postId = Number(req.params.id);
  
  // 先删除所有回复
  await pool.query('DELETE FROM forum_replies WHERE post_id = ?', [postId]);
  
  // 再删除帖子
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM forum_posts WHERE id = ?',
    [postId]
  );
  
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: '帖子不存在' });
  }
  
  return res.json({ message: '删除成功' });
});

// 删除回复并减少帖子回复计数 (Admin only)
router.delete('/replies/:id', requireAuth, requireAdmin, async (req, res) => {
  const replyId = Number(req.params.id);
  
  // 先获取回复的 post_id
  const [rows] = await pool.query<any[]>(
    'SELECT post_id FROM forum_replies WHERE id = ?',
    [replyId]
  );
  
  if (!rows || rows.length === 0) {
    return res.status(404).json({ message: '回复不存在' });
  }
  
  const postId = rows[0].post_id;
  
  // 删除回复
  await pool.query('DELETE FROM forum_replies WHERE id = ?', [replyId]);
  
  // 减少帖子回复计数
  await pool.query('UPDATE forum_posts SET replies = replies - 1 WHERE id = ?', [postId]);
  
  return res.json({ message: '删除成功' });
});

export default router;

