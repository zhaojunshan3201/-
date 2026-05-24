-- 给 forum_replies 表添加 images 列
ALTER TABLE forum_replies ADD COLUMN images JSON AFTER content;
