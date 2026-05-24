-- 新闻系统数据库扩展
-- 执行时间: 2025-12-28

-- 1. 扩展 news_headlines 表，添加新闻正文和统计字段
ALTER TABLE news_headlines 
ADD COLUMN IF NOT EXISTS content LONGTEXT COMMENT '新闻正文HTML内容',
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0 COMMENT '点赞数量',
ADD COLUMN IF NOT EXISTS comment_count INT DEFAULT 0 COMMENT '评论数量',
ADD COLUMN IF NOT EXISTS author VARCHAR(100) COMMENT '作者';

-- 2. 创建新闻评论表
CREATE TABLE IF NOT EXISTS news_comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  news_id INT NOT NULL COMMENT '新闻ID',
  user_id INT NOT NULL COMMENT '用户ID',
  content TEXT NOT NULL COMMENT '评论内容',
  like_count INT DEFAULT 0 COMMENT '点赞数量',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  FOREIGN KEY (news_id) REFERENCES news_headlines(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_news_id (news_id),
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='新闻评论表';

-- 3. 创建点赞记录表
CREATE TABLE IF NOT EXISTS likes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL COMMENT '用户ID',
  target_type ENUM('news', 'comment') NOT NULL COMMENT '点赞目标类型',
  target_id INT NOT NULL COMMENT '点赞目标ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_like (user_id, target_type, target_id),
  INDEX idx_target (target_type, target_id),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='点赞记录表';

-- 4. 创建媒体文件表
CREATE TABLE IF NOT EXISTS media_files (
  id INT AUTO_INCREMENT PRIMARY KEY,
  filename VARCHAR(255) NOT NULL COMMENT '存储文件名',
  original_name VARCHAR(255) NOT NULL COMMENT '原始文件名',
  file_path VARCHAR(500) NOT NULL COMMENT '文件路径',
  file_size BIGINT NOT NULL COMMENT '文件大小(字节)',
  mime_type VARCHAR(100) NOT NULL COMMENT 'MIME类型',
  file_type ENUM('image', 'video', 'audio') NOT NULL COMMENT '文件类型',
  uploaded_by INT COMMENT '上传用户ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_file_type (file_type),
  INDEX idx_uploaded_by (uploaded_by),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='媒体文件表';


-- 5. 添加浏览次数字段
ALTER TABLE news_headlines 
ADD COLUMN IF NOT EXISTS view_count INT DEFAULT 0 COMMENT '浏览次数';
