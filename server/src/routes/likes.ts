import { Router } from 'express';
import { getDb } from '../db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// 点赞频率限制
const likeRateLimit: Map<number, number[]> = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1分钟
const MAX_LIKES_PER_WINDOW = 30; // 每分钟最多30次点赞操作

function checkRateLimit(userId: number): boolean {
  const now = Date.now();
  const userLikes = likeRateLimit.get(userId) || [];

  // 清理过期的记录
  const validLikes = userLikes.filter(time => now - time < RATE_LIMIT_WINDOW);

  if (validLikes.length >= MAX_LIKES_PER_WINDOW) {
    return false;
  }

  validLikes.push(now);
  likeRateLimit.set(userId, validLikes);
  return true;
}

// 新闻点赞/取消点赞
router.post('/news/:newsId/like', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const newsId = Number(req.params.newsId);
    const userId = (req as any).user.id;

    if (isNaN(newsId)) {
      return res.status(400).json({ message: '无效的新闻ID' });
    }

    // 检查频率限制
    if (!checkRateLimit(userId)) {
      return res.status(429).json({ message: '操作太频繁，请稍后再试' });
    }

    // 检查新闻是否存在
    const newsRows = await db.all(
      'SELECT id, like_count FROM news_headlines WHERE id = ?',
      [newsId]
    );
    if (newsRows.length === 0) {
      return res.status(404).json({ message: '新闻不存在' });
    }

    // 检查是否已点赞
    const existingLike = await db.all(
      "SELECT id FROM likes WHERE user_id = ? AND target_type = 'news' AND target_id = ?",
      [userId, newsId]
    );

    let liked: boolean;
    let likeCount: number;

    if (existingLike.length > 0) {
      // 取消点赞
      await db.run(
        "DELETE FROM likes WHERE user_id = ? AND target_type = 'news' AND target_id = ?",
        [userId, newsId]
      );
      await db.run(
        'UPDATE news_headlines SET like_count = MAX(like_count - 1, 0) WHERE id = ?',
        [newsId]
      );
      liked = false;
      likeCount = Math.max(newsRows[0].like_count - 1, 0);
    } else {
      // 添加点赞
      await db.run(
        "INSERT INTO likes (user_id, target_type, target_id) VALUES (?, 'news', ?)",
        [userId, newsId]
      );
      await db.run(
        'UPDATE news_headlines SET like_count = like_count + 1 WHERE id = ?',
        [newsId]
      );
      liked = true;
      likeCount = newsRows[0].like_count + 1;
    }

    res.json({
      liked,
      likeCount,
    });
  } catch (error: any) {
    console.error('新闻点赞错误:', error);
    res.status(500).json({ message: '操作失败' });
  }
});

// 获取新闻点赞状态
router.get('/news/:newsId/like-status', async (req, res) => {
  try {
    const db = await getDb();
    const newsId = Number(req.params.newsId);
    const userId = (req as any).user?.id;

    if (isNaN(newsId)) {
      return res.status(400).json({ message: '无效的新闻ID' });
    }

    // 获取新闻点赞数
    const newsRows = await db.all(
      'SELECT like_count FROM news_headlines WHERE id = ?',
      [newsId]
    );

    if (newsRows.length === 0) {
      return res.status(404).json({ message: '新闻不存在' });
    }

    let userLiked = false;
    if (userId) {
      const likeRows = await db.all(
        "SELECT id FROM likes WHERE user_id = ? AND target_type = 'news' AND target_id = ?",
        [userId, newsId]
      );
      userLiked = likeRows.length > 0;
    }

    res.json({
      userLiked,
      likeCount: newsRows[0].like_count,
    });
  } catch (error: any) {
    console.error('获取点赞状态错误:', error);
    res.status(500).json({ message: '获取点赞状态失败' });
  }
});

// 评论点赞/取消点赞
router.post('/comments/:commentId/like', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const commentId = Number(req.params.commentId);
    const userId = (req as any).user.id;

    if (isNaN(commentId)) {
      return res.status(400).json({ message: '无效的评论ID' });
    }

    // 检查频率限制
    if (!checkRateLimit(userId)) {
      return res.status(429).json({ message: '操作太频繁，请稍后再试' });
    }

    // 检查评论是否存在
    const commentRows = await db.all(
      'SELECT id, like_count FROM news_comments WHERE id = ?',
      [commentId]
    );
    if (commentRows.length === 0) {
      return res.status(404).json({ message: '评论不存在' });
    }

    // 检查是否已点赞
    const existingLike = await db.all(
      "SELECT id FROM likes WHERE user_id = ? AND target_type = 'comment' AND target_id = ?",
      [userId, commentId]
    );

    let liked: boolean;
    let likeCount: number;

    if (existingLike.length > 0) {
      // 取消点赞
      await db.run(
        "DELETE FROM likes WHERE user_id = ? AND target_type = 'comment' AND target_id = ?",
        [userId, commentId]
      );
      await db.run(
        'UPDATE news_comments SET like_count = MAX(like_count - 1, 0) WHERE id = ?',
        [commentId]
      );
      liked = false;
      likeCount = Math.max(commentRows[0].like_count - 1, 0);
    } else {
      // 添加点赞
      await db.run(
        "INSERT INTO likes (user_id, target_type, target_id) VALUES (?, 'comment', ?)",
        [userId, commentId]
      );
      await db.run(
        'UPDATE news_comments SET like_count = like_count + 1 WHERE id = ?',
        [commentId]
      );
      liked = true;
      likeCount = commentRows[0].like_count + 1;
    }

    res.json({
      liked,
      likeCount,
    });
  } catch (error: any) {
    console.error('评论点赞错误:', error);
    res.status(500).json({ message: '操作失败' });
  }
});

// 获取评论点赞状态
router.get('/comments/:commentId/like-status', async (req, res) => {
  try {
    const db = await getDb();
    const commentId = Number(req.params.commentId);
    const userId = (req as any).user?.id;

    if (isNaN(commentId)) {
      return res.status(400).json({ message: '无效的评论ID' });
    }

    // 获取评论点赞数
    const commentRows = await db.all(
      'SELECT like_count FROM news_comments WHERE id = ?',
      [commentId]
    );

    if (commentRows.length === 0) {
      return res.status(404).json({ message: '评论不存在' });
    }

    let userLiked = false;
    if (userId) {
      const likeRows = await db.all(
        "SELECT id FROM likes WHERE user_id = ? AND target_type = 'comment' AND target_id = ?",
        [userId, commentId]
      );
      userLiked = likeRows.length > 0;
    }

    res.json({
      userLiked,
      likeCount: commentRows[0].like_count,
    });
  } catch (error: any) {
    console.error('获取评论点赞状态错误:', error);
    res.status(500).json({ message: '获取点赞状态失败' });
  }
});

export default router;
