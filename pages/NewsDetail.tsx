import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Calendar, User, Eye, Heart, MessageCircle, 
  Send, Trash2, ChevronDown, ChevronUp, AlertCircle,
  Play, Pause, Volume2, VolumeX, Maximize, X, Smile
} from 'lucide-react';
import { api, getFullUrl } from '../api';
import { useAuth } from '../context/AuthContext';

// 常用表情列表
const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😊',
  '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😋', '😛', '😜',
  '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐',
  '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪',
  '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶',
  '😵', '🤯', '🤠', '🥳', '😎', '🤓', '🧐', '😕', '😟', '🙁',
  '☹️', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰',
  '😥', '😢', '😭', '😱', '😖', '😣', '😞', '😓', '😩', '😫',
  '👍', '👎', '👏', '🙌', '🤝', '🙏', '💪', '❤️', '🔥', '✨',
  '🎉', '🎊', '💯', '⭐', '🌟', '💖', '💗', '💓', '💕', '💞'
];

// 表情选择器组件
const EmojiPicker: React.FC<{ onSelect: (emoji: string) => void; onClose: () => void }> = ({ onSelect, onClose }) => {
  return (
    <div className="absolute bottom-full left-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-72 z-10">
      <div className="flex items-center justify-between mb-2 pb-2 border-b">
        <span className="text-sm font-medium text-gray-700">选择表情</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X size={16} />
        </button>
      </div>
      <div className="grid grid-cols-10 gap-1 max-h-48 overflow-y-auto">
        {EMOJI_LIST.map((emoji, index) => (
          <button
            key={index}
            onClick={() => { onSelect(emoji); onClose(); }}
            className="w-6 h-6 flex items-center justify-center text-lg hover:bg-gray-100 rounded transition-colors"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

interface NewsItem {
  id: number;
  title: string;
  summary: string;
  content: string;
  image_url: string;
  publish_date: string;
  author: string;
  like_count: number;
  comment_count: number;
  view_count: number;
}

interface Comment {
  id: number;
  news_id: number;
  user_id: number;
  content: string;
  like_count: number;
  created_at: string;
  author_name: string;
  userLiked: boolean;
}

// 图片查看器组件
const ImageViewer: React.FC<{ src: string; alt: string; onClose: () => void }> = ({ src, alt, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={onClose}>
      <button 
        className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
        onClick={onClose}
      >
        <X size={32} />
      </button>
      <img 
        src={src} 
        alt={alt} 
        className="max-w-[90vw] max-h-[90vh] object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
};

// 媒体播放器组件
const MediaPlayer: React.FC<{ 
  type: 'video' | 'audio'; 
  src: string;
  poster?: string;
}> = ({ type, src, poster }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState(false);
  const mediaRef = React.useRef<HTMLVideoElement | HTMLAudioElement>(null);

  const togglePlay = () => {
    if (mediaRef.current) {
      if (isPlaying) {
        mediaRef.current.pause();
      } else {
        mediaRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (mediaRef.current) {
      mediaRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  if (error) {
    return (
      <div className="bg-gray-100 rounded-lg p-8 text-center text-gray-500">
        <AlertCircle className="mx-auto mb-2" size={32} />
        <p>媒体文件加载失败</p>
      </div>
    );
  }

  if (type === 'video') {
    return (
      <div className="relative rounded-lg overflow-hidden bg-black">
        <video
          ref={mediaRef as React.RefObject<HTMLVideoElement>}
          src={getFullUrl(src)}
          poster={poster ? getFullUrl(poster) : undefined}
          className="w-full"
          controls
          onError={() => setError(true)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-4">
      <audio
        ref={mediaRef as React.RefObject<HTMLAudioElement>}
        src={getFullUrl(src)}
        onError={() => setError(true)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />
      <div className="flex items-center gap-4 text-white">
        <button 
          onClick={togglePlay}
          className="w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>
        <div className="flex-1">
          <div className="text-sm opacity-80">音频播放器</div>
          <div className="h-1 bg-white/30 rounded-full mt-2">
            <div className="h-full bg-white rounded-full w-0" />
          </div>
        </div>
        <button 
          onClick={toggleMute}
          className="p-2 hover:bg-white/20 rounded-full transition-colors"
        >
          {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>
    </div>
  );
};

// 评论项组件
const CommentItem: React.FC<{
  comment: Comment;
  isAdmin: boolean;
  currentUserId: number | null;
  onLike: (id: number) => void;
  onDelete: (id: number) => void;
}> = ({ comment, isAdmin, currentUserId, onLike, onDelete }) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
    if (diff < 604800000) return Math.floor(diff / 86400000) + '天前';
    
    return date.toLocaleDateString('zh-CN');
  };

  const canDelete = isAdmin || comment.user_id === currentUserId;

  return (
    <div className="border-b border-gray-100 py-4 last:border-0">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
          {comment.author_name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-gray-800">{comment.author_name || '匿名用户'}</span>
            <span className="text-xs text-gray-400">{formatDate(comment.created_at)}</span>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed">{comment.content}</p>
          <div className="flex items-center gap-4 mt-2">
            <button 
              onClick={() => onLike(comment.id)}
              className={`flex items-center gap-1 text-sm transition-colors ${
                comment.userLiked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
              }`}
            >
              <Heart size={14} fill={comment.userLiked ? 'currentColor' : 'none'} />
              <span>{comment.like_count || 0}</span>
            </button>
            {canDelete && (
              <button 
                onClick={() => onDelete(comment.id)}
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
                <span>删除</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const NewsDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [news, setNews] = useState<NewsItem | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userLiked, setUserLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [viewerImage, setViewerImage] = useState<string | null>(null);
  const [commentPage, setCommentPage] = useState(1);
  const [totalComments, setTotalComments] = useState(0);

  // 加载新闻详情
  useEffect(() => {
    const loadNews = async () => {
      if (!id) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const res = await api.getNewsDetail(id);
        setNews(res.news);
        setLikeCount(res.news.like_count || 0);
        
        // 获取点赞状态
        if (user) {
          try {
            const likeStatus = await api.getNewsLikeStatus(id);
            setUserLiked(likeStatus.userLiked);
          } catch (e) {
            // 忽略点赞状态获取失败
          }
        }
        
        // 加载评论
        await loadComments(1);
      } catch (err: any) {
        setError(err.message || '加载新闻失败');
      } finally {
        setLoading(false);
      }
    };
    
    loadNews();
  }, [id, user]);

  // 加载评论
  const loadComments = async (page: number) => {
    if (!id) return;
    
    try {
      const res = await api.getNewsComments(id, page, 10);
      if (page === 1) {
        setComments(res.comments);
      } else {
        setComments(prev => [...prev, ...res.comments]);
      }
      setTotalComments(res.total);
      setCommentPage(page);
    } catch (err) {
      console.error('加载评论失败:', err);
    }
  };

  // 点赞新闻
  const handleLikeNews = async () => {
    if (!user) {
      alert('请先登录后再点赞');
      return;
    }
    
    try {
      const res = await api.likeNews(id);
      setUserLiked(res.liked);
      setLikeCount(res.likeCount);
    } catch (err: any) {
      alert(err.message || '点赞失败');
    }
  };

  // 点赞评论
  const handleLikeComment = async (commentId: number) => {
    if (!user) {
      alert('请先登录后再点赞');
      return;
    }
    
    try {
      const res = await api.likeComment(commentId);
      setComments(prev => prev.map(c => 
        c.id === commentId 
          ? { ...c, userLiked: res.liked, like_count: res.likeCount }
          : c
      ));
    } catch (err: any) {
      alert(err.message || '点赞失败');
    }
  };

  // 提交评论
  const handleSubmitComment = async () => {
    if (!user) {
      alert('请先登录后再评论');
      return;
    }
    
    if (!commentText.trim()) {
      alert('请输入评论内容');
      return;
    }
    
    setSubmitting(true);
    try {
      const res = await api.addNewsComment(id, commentText.trim());
      setComments(prev => [res.comment, ...prev]);
      setTotalComments(prev => prev + 1);
      setCommentText('');
    } catch (err: any) {
      alert(err.message || '评论失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 删除评论
  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('确定要删除这条评论吗？')) return;
    
    try {
      await api.deleteComment(commentId);
      setComments(prev => prev.filter(c => c.id !== commentId));
      setTotalComments(prev => prev - 1);
    } catch (err: any) {
      alert(err.message || '删除失败');
    }
  };

  // 处理内容中的图片点击
  const handleContentClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'IMG') {
      setViewerImage((target as HTMLImageElement).src);
    }
  };

  // 渲染HTML内容
  const renderContent = () => {
    if (!news?.content) {
      return <p className="text-gray-500 text-center py-8">暂无内容</p>;
    }
    
    return (
      <div 
        className="prose prose-lg max-w-none news-content"
        dangerouslySetInnerHTML={{ __html: news.content }}
        onClick={handleContentClick}
      />
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
        <h2 className="text-xl font-bold text-gray-800 mb-2">加载失败</h2>
        <p className="text-gray-500 mb-4">{error || '新闻不存在'}</p>
        <button 
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          返回上一页
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 返回按钮 */}
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-red-600 mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        <span>返回</span>
      </button>

      {/* 新闻头部 */}
      <article className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* 标题区域 - 居中显示 */}
        <div className="p-6 border-b">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3 text-center">{news.title}</h1>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {news.publish_date ? news.publish_date.split('T')[0] : '未知日期'}
            </span>
            {news.author && (
              <span className="flex items-center gap-1">
                <User size={14} />
                报道：{news.author}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Eye size={14} />
              {news.view_count || 0} 次浏览
            </span>
          </div>
        </div>

        {/* 新闻内容 */}
        <div className="p-6">
          {renderContent()}
        </div>

        {/* 互动区域 */}
        <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={handleLikeNews}
              className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
                userLiked 
                  ? 'bg-red-50 text-red-600' 
                  : 'bg-gray-50 text-gray-600 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <Heart size={18} fill={userLiked ? 'currentColor' : 'none'} />
              <span>{likeCount}</span>
            </button>
            <div className="flex items-center gap-2 text-gray-500">
              <MessageCircle size={18} />
              <span>{totalComments} 评论</span>
            </div>
          </div>
        </div>
      </article>

      {/* 评论区 */}
      <div className="bg-white rounded-lg shadow-sm mt-6 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <MessageCircle size={20} />
          评论 ({totalComments})
        </h3>

        {/* 评论列表 */}
        <div className="divide-y divide-gray-100">
          {comments.length > 0 ? (
            <>
              {comments.map(comment => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  isAdmin={user?.role === 'admin'}
                  currentUserId={user?.id || null}
                  onLike={handleLikeComment}
                  onDelete={handleDeleteComment}
                />
              ))}
              
              {/* 加载更多 */}
              {comments.length < totalComments && (
                <div className="pt-4 text-center">
                  <button
                    onClick={() => loadComments(commentPage + 1)}
                    className="text-red-600 hover:text-red-700 font-medium"
                  >
                    加载更多评论
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="py-8 text-center text-gray-400">
              暂无评论，快来抢沙发吧！
            </div>
          )}
        </div>

        {/* 评论输入框 - 放在评论列表下面 */}
        {user ? (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                {user.username?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="flex-1">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="写下你的评论..."
                  className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  rows={3}
                  maxLength={1000}
                />
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <button
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="p-2 text-gray-400 hover:text-yellow-500 hover:bg-gray-100 rounded-lg transition-colors"
                        title="插入表情"
                      >
                        <Smile size={20} />
                      </button>
                      {showEmojiPicker && (
                        <EmojiPicker 
                          onSelect={(emoji) => setCommentText(prev => prev + emoji)}
                          onClose={() => setShowEmojiPicker(false)}
                        />
                      )}
                    </div>
                    <span className="text-xs text-gray-400">{commentText.length}/1000</span>
                  </div>
                  <button
                    onClick={handleSubmitComment}
                    disabled={submitting || !commentText.trim()}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send size={16} />
                    {submitting ? '发送中...' : '发表评论'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 pt-6 border-t border-gray-100 p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-gray-500 mb-2">登录后即可发表评论</p>
            <button 
              onClick={() => navigate('/login')}
              className="text-red-600 hover:text-red-700 font-medium"
            >
              立即登录
            </button>
          </div>
        )}
      </div>

      {/* 图片查看器 */}
      {viewerImage && (
        <ImageViewer 
          src={viewerImage} 
          alt="图片预览" 
          onClose={() => setViewerImage(null)} 
        />
      )}

      {/* 内容样式 */}
      <style>{`
        .news-content img {
          width: 100%;
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          cursor: pointer;
          transition: transform 0.2s;
          display: block;
          margin: 1em auto;
        }
        .news-content img:hover {
          transform: scale(1.02);
        }
        .news-content video {
          width: 100%;
          max-width: 100%;
          border-radius: 8px;
          display: block;
          margin: 1em auto;
        }
        .news-content audio {
          width: 100%;
          max-width: 100%;
          border-radius: 8px;
          display: block;
          margin: 1em auto;
        }
        .news-content p {
          margin-bottom: 1em;
          line-height: 1.8;
        }
        .news-content h1, .news-content h2, .news-content h3 {
          margin-top: 1.5em;
          margin-bottom: 0.5em;
          font-weight: bold;
        }
        .news-content ul, .news-content ol {
          margin-left: 1.5em;
          margin-bottom: 1em;
        }
        .news-content blockquote {
          border-left: 4px solid #e5e7eb;
          padding-left: 1em;
          margin: 1em 0;
          color: #6b7280;
        }
        .news-content iframe {
          width: 100%;
          max-width: 100%;
          display: block;
          margin: 1em auto;
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
};

export default NewsDetail;