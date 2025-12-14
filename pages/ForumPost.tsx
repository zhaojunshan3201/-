import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Clock, Eye, MessageCircle, Send, Image as ImageIcon } from 'lucide-react';
import { api, getFullUrl } from '../api';
import { useAuth } from '../context/AuthContext';

interface PostDetail {
  id: number;
  title: string;
  content: string;
  category: string;
  author_name: string;
  views: number;
  replies: number;
  images: string[];
  created_at: string;
}

interface Reply {
  id: number;
  content: string;
  author_name: string;
  created_at: string;
}

const ForumPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.forumPostDetail(Number(id))
      .then(res => {
        const p = res.post;
        setPost({
          id: p.id,
          title: p.title,
          content: p.content,
          category: p.category,
          author_name: p.author_name || '用户',
          views: p.views || 0,
          replies: p.replies || 0,
          images: p.images ? (typeof p.images === 'string' ? JSON.parse(p.images) : p.images) : [],
          created_at: p.created_at?.slice(0, 10) || '',
        });
        setReplies(res.replies.map((r: any) => ({
          id: r.id,
          content: r.content,
          author_name: r.author_name || '用户',
          created_at: r.created_at?.slice(0, 16).replace('T', ' ') || '',
        })));
      })
      .catch(err => {
        console.error('获取帖子详情失败:', err);
      })
      .finally(() => setLoading(false));
  }, [id]);


  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    if (!user) {
      alert('请先登录后评论');
      return;
    }
    setSubmitting(true);
    try {
      await api.replyPost(Number(id), { content: replyContent });
      // 重新获取评论
      const res = await api.forumPostDetail(Number(id));
      setReplies(res.replies.map((r: any) => ({
        id: r.id,
        content: r.content,
        author_name: r.author_name || '用户',
        created_at: r.created_at?.slice(0, 16).replace('T', ' ') || '',
      })));
      setPost(prev => prev ? { ...prev, replies: res.post.replies } : null);
      setReplyContent('');
    } catch (err: any) {
      alert(err.message || '评论失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="bg-white rounded shadow p-8 text-center">
        <p className="text-gray-500 mb-4">帖子不存在或已被删除</p>
        <button onClick={() => navigate('/forum')} className="text-red-700 hover:underline">
          返回论坛
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 返回按钮 */}
      <button 
        onClick={() => navigate('/forum')} 
        className="flex items-center gap-2 text-gray-600 hover:text-red-700 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>返回论坛</span>
      </button>

      {/* 帖子内容 */}
      <div className="bg-white rounded-sm shadow border border-gray-200 overflow-hidden">
        {/* 标题区 */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-100 text-xs rounded-sm">
              {post.category}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{post.title}</h1>
          <div className="flex items-center gap-6 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <User size={16} /> {post.author_name}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={16} /> {post.created_at}
            </span>
            <span className="flex items-center gap-1">
              <Eye size={16} /> {post.views} 浏览
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle size={16} /> {post.replies} 评论
            </span>
          </div>
        </div>

        {/* 正文内容 */}
        <div className="p-6">
          <div className="prose max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
            {post.content}
          </div>

          {/* 图片展示 */}
          {post.images && post.images.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h4 className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
                <ImageIcon size={16} /> 附件图片 ({post.images.length})
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {post.images.map((img, idx) => (
                  <a 
                    key={idx} 
                    href={getFullUrl(img)} 
                    target="_blank" 
                    rel="noreferrer"
                    className="block rounded overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
                  >
                    <img 
                      src={getFullUrl(img)} 
                      alt={`附件 ${idx + 1}`} 
                      className="w-full h-48 object-cover hover:scale-105 transition-transform duration-300" 
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>


      {/* 评论区 */}
      <div className="bg-white rounded-sm shadow border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <MessageCircle size={18} /> 评论 ({replies.length})
          </h3>
        </div>

        {/* 评论列表 */}
        <div className="divide-y divide-gray-100">
          {replies.length > 0 ? (
            replies.map((reply, idx) => (
              <div key={reply.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-700 font-bold flex-shrink-0">
                    {reply.author_name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-800">{reply.author_name}</span>
                      <span className="text-xs text-gray-400">#{idx + 1}楼</span>
                      <span className="text-xs text-gray-400">{reply.created_at}</span>
                    </div>
                    <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">{reply.content}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              暂无评论，快来发表第一条评论吧！
            </div>
          )}
        </div>

        {/* 发表评论 */}
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          {user ? (
            <form onSubmit={handleSubmitReply} className="flex gap-3">
              <div className="w-10 h-10 bg-red-700 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <textarea
                  value={replyContent}
                  onChange={e => setReplyContent(e.target.value)}
                  placeholder="写下你的评论..."
                  className="w-full border border-gray-300 rounded p-3 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none resize-none"
                  rows={3}
                  required
                />
                <div className="flex justify-end mt-2">
                  <button
                    type="submit"
                    disabled={submitting || !replyContent.trim()}
                    className="flex items-center gap-2 bg-red-700 text-white px-4 py-2 rounded text-sm font-medium hover:bg-red-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={16} />
                    {submitting ? '发送中...' : '发表评论'}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-500 mb-2">登录后可以发表评论</p>
              <button
                onClick={() => navigate('/login')}
                className="text-red-700 hover:underline font-medium"
              >
                去登录
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForumPost;
