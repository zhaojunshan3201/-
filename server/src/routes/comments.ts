import { Router } from 'express';
import { getDb } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';

const router = Router();

// XSS防护：过滤HTML标签
function sanitizeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// 评论频率限制存储 (简单实现，生产环境建议使用Redis)
const commentRateLimit: Map<number, number[]> = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1分钟
const MAX_COMMENTS_PER_WINDOW = 5; // 每分钟最多5条评论

function checkRateLimit(userId: number): boolean {
  const now = Date.now();
  const userComments = commentRateLimit.get(userId) || [];

  // 清理过期的记录
  const validComments = userComments.filter(time => now - time < RATE_LIMIT_WINDOW);

  if (validComments.length >= MAX_COMMENTS_PER_WINDOW) {
    return false;
  }

  validComments.push(now);
  commentRateLimit.set(userId, validComments);
  return true;
}

// 获取新闻评论列表
router.get('/news/:newsId/comments', async (req, res) => {
  try {
    const db = await getDb();
    const newsId = Number(req.params.newsId);
    if (isNaN(newsId)) {
      return res.status(400).json({ message: '无效的新闻ID' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    // 获取评论列表，包含用户信息
    const rows = await db.all(
      `SELECT c.id, c.news_id, c.user_id, c.content, c.like_count, c.created_at, c.updated_at,
              u.username as author_name
       FROM news_comments c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.news_id = ?
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [newsId, limit, offset]
    );

    // 获取总数
    const countResult = await db.get(
      'SELECT COUNT(*) as total FROM news_comments WHERE news_id = ?',
      [newsId]
    );
    const total = countResult.total;

    // 如果用户已登录，获取用户的点赞状态
    const userId = (req as any).user?.id;
    let userLikes: Set<number> = new Set();

    if (userId && rows.length > 0) {
      const commentIds = rows.map((r: any) => r.id);
      const placeholders = commentIds.map(() => '?').join(',');
      const likeRows = await db.all(
        `SELECT target_id FROM likes WHERE user_id = ? AND target_type = 'comment' AND target_id IN (${placeholders})`,
        [userId, ...commentIds]
      );
      userLikes = new Set(likeRows.map((r: any) => r.target_id));
    }

    // 添加用户点赞状态
    const comments = rows.map((comment: any) => ({
      ...comment,
      userLiked: userLikes.has(comment.id),
    }));

    res.json({
      comments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    console.error('获取评论列表错误:', error);
    res.status(500).json({ message: '获取评论列表失败' });
  }
});

// 添加评论
router.post('/news/:newsId/comments', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const newsId = Number(req.params.newsId);
    const userId = (req as any).user.id;
    const { content } = req.body;

    if (isNaN(newsId)) {
      return res.status(400).json({ message: '无效的新闻ID' });
    }

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ message: '评论内容不能为空' });
    }

    if (content.length > 1000) {
      return res.status(400).json({ message: '评论内容不能超过1000字' });
    }

    // 检查频率限制
    if (!checkRateLimit(userId)) {
      return res.status(429).json({ message: '评论太频繁，请稍后再试' });
    }

    // 检查新闻是否存在
    const newsRows = await db.all(
      'SELECT id FROM news_headlines WHERE id = ?',
      [newsId]
    );
    if (newsRows.length === 0) {
      return res.status(404).json({ message: '新闻不存在' });
    }

    // 过滤XSS
    const sanitizedContent = sanitizeHtml(content.trim());

    // 插入评论
    const result = await db.run(
      'INSERT INTO news_comments (news_id, user_id, content) VALUES (?, ?, ?)',
      [newsId, userId, sanitizedContent]
    );

    // 更新新闻评论数
    await db.run(
      'UPDATE news_headlines SET comment_count = comment_count + 1 WHERE id = ?',
      [newsId]
    );

    // 获取新创建的评论
    const newComment = await db.all(
      `SELECT c.id, c.news_id, c.user_id, c.content, c.like_count, c.created_at, c.updated_at,
              u.username as author_name
       FROM news_comments c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.id = ?`,
      [result.lastID]
    );

    res.status(201).json({
      message: '评论成功',
      comment: {
        ...newComment[0],
        userLiked: false,
      },
    });
  } catch (error: any) {
    console.error('添加评论错误:', error);
    res.status(500).json({ message: '添加评论失败' });
  }
});

// 删除评论（管理员或评论作者）
router.delete('/comments/:id', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const commentId = Number(req.params.id);
    const userId = (req as any).user.id;
    const userRole = (req as any).user.role;

    if (isNaN(commentId)) {
      return res.status(400).json({ message: '无效的评论ID' });
    }

    // 获取评论信息
    const rows = await db.all(
      'SELECT id, news_id, user_id FROM news_comments WHERE id = ?',
      [commentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: '评论不存在' });
    }

    const comment = rows[0];

    // 检查权限：管理员或评论作者可以删除
    if (userRole !== 'admin' && comment.user_id !== userId) {
      return res.status(403).json({ message: '没有权限删除此评论' });
    }

    // 删除评论相关的点赞记录
    await db.run(
      "DELETE FROM likes WHERE target_type = 'comment' AND target_id = ?",
      [commentId]
    );

    // 删除评论
    await db.run('DELETE FROM news_comments WHERE id = ?', [commentId]);

    // 更新新闻评论数
    await db.run(
      'UPDATE news_headlines SET comment_count = MAX(comment_count - 1, 0) WHERE id = ?',
      [comment.news_id]
    );

    res.json({ message: '删除成功' });
  } catch (error: any) {
    console.error('删除评论错误:', error);
    res.status(500).json({ message: '删除评论失败' });
  }
});

// 管理员获取所有评论（后台管理）
router.get('/admin/comments', requireAuth, requireAdmin, async (req, res) => {
  try {
    const db = await getDb();
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;
    const newsId = req.query.newsId ? Number(req.query.newsId) : null;
    const search = req.query.search as string;

    let query = `
      SELECT c.id, c.news_id, c.user_id, c.content, c.like_count, c.created_at, c.updated_at,
             u.username as author_name, n.title as news_title
      FROM news_comments c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN news_headlines n ON c.news_id = n.id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) as total FROM news_comments c WHERE 1=1';
    const params: any[] = [];
    const countParams: any[] = [];

    if (newsId) {
      query += ' AND c.news_id = ?';
      countQuery += ' AND c.news_id = ?';
      params.push(newsId);
      countParams.push(newsId);
    }

    if (search) {
      query += ' AND c.content LIKE ?';
      countQuery += ' AND c.content LIKE ?';
      params.push(`%${search}%`);
      countParams.push(`%${search}%`);
    }

    query += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const rows = await db.all(query, params);
    const countResult = await db.get(countQuery, countParams);
    const total = countResult.total;

    res.json({
      comments: rows,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    console.error('获取评论管理列表错误:', error);
    res.status(500).json({ message: '获取评论列表失败' });
  }
});

// 批量删除评论（管理员）
router.post('/admin/comments/batch-delete', requireAuth, requireAdmin, async (req, res) => {
  try {
    const db = await getDb();
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: '请选择要删除的评论' });
    }

    const placeholders = ids.map(() => '?').join(',');

    // 获取评论对应的新闻ID
    const comments = await db.all(
      `SELECT news_id, COUNT(*) as count FROM news_comments WHERE id IN (${placeholders}) GROUP BY news_id`,
      ids
    );

    // 删除点赞记录
    await db.run(
      `DELETE FROM likes WHERE target_type = 'comment' AND target_id IN (${placeholders})`,
      ids
    );

    // 删除评论
    await db.run(
      `DELETE FROM news_comments WHERE id IN (${placeholders})`,
      ids
    );

    // 更新新闻评论数
    for (const item of comments) {
      await db.run(
        'UPDATE news_headlines SET comment_count = MAX(comment_count - ?, 0) WHERE id = ?',
        [item.count, item.news_id]
      );
    }

    res.json({ message: `成功删除${ids.length}条评论` });
  } catch (error: any) {
    console.error('批量删除评论错误:', error);
    res.status(500).json({ message: '批量删除失败' });
  }
});

export default router;
