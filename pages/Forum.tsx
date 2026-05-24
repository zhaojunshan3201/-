import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Eye, MessageCircle, User, Clock, Flame, Plus, Image as ImageIcon, X, Upload, Filter } from 'lucide-react';
import { MOCK_FORUM_POSTS } from '../constants';
import { ForumPost } from '../types';
import { api, getFullUrl } from '../api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['全部', '技术攻关', '经验分享', 'HSE安全', '疑难解答', '党建园地', '通知公告'];

// 安全解析 images 字段的辅助函数
const safeParseImages = (images: any): string[] => {
  try {
    if (!images) return [];
    if (Array.isArray(images)) {
      return images.filter((img: any) => typeof img === 'string' && img.trim());
    }
    if (typeof images === 'string') {
      const trimmed = images.trim();
      if (!trimmed) return [];
      // 尝试 JSON 解析
      if (trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          return Array.isArray(parsed) ? parsed.filter((img: any) => typeof img === 'string' && img.trim()) : [];
        } catch {
          return [];
        }
      }
      // 单个路径字符串
      if (trimmed.startsWith('/') || trimmed.startsWith('http')) {
        return [trimmed];
      }
    }
    return [];
  } catch {
    return [];
  }
};

const Forum: React.FC = () => {
  const navigate = useNavigate();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [activeCategory, setActiveCategory] = useState('全部');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
    const [loadingStatus, setLoadingStatus] = useState('正在加载数据...');
  const { user } = useAuth();
  
  // Form State
  const [newPost, setNewPost] = useState({
    title: '',
    category: '技术攻关',
    content: '',
    images: [] as string[]
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLoading(true);
    setLoadingStatus('正在加载数据...');
    
    api
      .forumPosts()
      .then((res) => {
        const mapped = res.items.map((p: any) => {
          // 安全解析 images 字段
          let images: string[] = [];
          try {
            if (p.images) {
              if (Array.isArray(p.images)) {
                images = p.images.filter((img: any) => typeof img === 'string' && img.trim());
              } else if (typeof p.images === 'string') {
                const trimmed = p.images.trim();
                if (trimmed.startsWith('[')) {
                  const parsed = JSON.parse(trimmed);
                  images = Array.isArray(parsed) ? parsed.filter((img: any) => typeof img === 'string' && img.trim()) : [];
                } else if (trimmed.startsWith('/') || trimmed.startsWith('http')) {
                  images = [trimmed];
                }
              }
            }
          } catch {
            images = [];
          }
          return {
            id: p.id,
            title: p.title,
            author: p.author_name || '用户',
            date: p.created_at?.slice(0, 10) || '',
            replies: p.replies ?? 0,
            views: p.views ?? 0,
            tag: p.category || '技术攻关',
            summary: p.summary || p.content || '',
            images,
          };
        }) as ForumPost[];
        setPosts(mapped);
      })
      .catch((error) => {
        // 区分不同类型的错误
        if (error.message && error.message.includes('超时')) {
          // 网络超时错误
          setLoadingStatus('网络连接超时，请检查网络设置或稍后重试');
          alert('网络连接超时，请检查网络设置或稍后重试');
        } else if (error.message && error.message.includes('Failed to fetch')) {
          // 网络连接错误
          setLoadingStatus('无法连接到服务器，请检查网络连接或服务器状态');
          alert('无法连接到服务器，请检查网络连接或服务器状态');
        } else {
          // 其他错误，使用默认假数据
          setLoadingStatus('加载失败，显示模拟数据');
          setPosts(MOCK_FORUM_POSTS);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  // 热帖榜单 - 按浏览量排序取前5条
  const hotTopics = [...posts].sort((a, b) => b.views - a.views).slice(0, 5);

  const filteredPosts = posts.filter(post => 
    activeCategory === '全部' || post.tag === activeCategory
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files) as File[];
      Promise.all(files.map((file) => api.upload(file)))
        .then((resArr) => {
          setNewPost((prev) => ({
            ...prev,
            images: [...prev.images, ...resArr.map((r) => r.url)],
          }));
        })
        .catch((err) => alert(err.message || '上传失败'));
    }
  };

  const removeImage = (indexToRemove: number) => {
    setNewPost(prev => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.title || !newPost.content) return;
    if (!user) {
      alert('请先登录后发帖');
      return;
    }
    api
      .createPost({
        title: newPost.title,
        content: newPost.content,
        category: newPost.category,
        images: newPost.images,
      })
      .then(() => {
        // 发布成功后刷新列表
        setIsModalOpen(false);
        setNewPost({ title: '', category: '技术攻关', content: '', images: [] });
        return api.forumPosts();
      })
      .then((res) => {
        const mapped = res.items.map((p: any) => {
          // 安全解析 images 字段
          let images: string[] = [];
          try {
            if (p.images) {
              if (Array.isArray(p.images)) {
                images = p.images.filter((img: any) => typeof img === 'string' && img.trim());
              } else if (typeof p.images === 'string') {
                const trimmed = p.images.trim();
                if (trimmed.startsWith('[')) {
                  const parsed = JSON.parse(trimmed);
                  images = Array.isArray(parsed) ? parsed.filter((img: any) => typeof img === 'string' && img.trim()) : [];
                } else if (trimmed.startsWith('/') || trimmed.startsWith('http')) {
                  images = [trimmed];
                }
              }
            }
          } catch {
            images = [];
          }
          return {
            id: p.id,
            title: p.title,
            author: p.author_name || '用户',
            date: p.created_at?.slice(0, 10) || '',
            replies: p.replies ?? 0,
            views: p.views ?? 0,
            tag: p.category || '技术攻关',
            summary: p.summary || p.content || '',
            images,
          };
        }) as ForumPost[];
        setPosts(mapped);
        if (activeCategory !== '全部' && activeCategory !== newPost.category) {
          setActiveCategory('全部');
        }
      })
      .catch((err) => {
        alert(err.message || '发布失败');
      });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative">
      
      {/* Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b border-gray-100">
              <h3 className="text-xl font-bold text-gray-800">发布新话题</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} className="text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">标题</label>
                <input 
                  type="text" 
                  value={newPost.title}
                  onChange={e => setNewPost({...newPost, title: e.target.value})}
                  className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                  placeholder="请输入话题标题"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">板块</label>
                <select 
                  value={newPost.category}
                  onChange={e => setNewPost({...newPost, category: e.target.value})}
                  className="w-full border border-gray-300 rounded p-2 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none bg-white"
                >
                  {CATEGORIES.filter(c => c !== '全部').map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">内容</label>
                <textarea 
                  value={newPost.content}
                  onChange={e => setNewPost({...newPost, content: e.target.value})}
                  className="w-full border border-gray-300 rounded p-2 h-32 focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none resize-none"
                  placeholder="请输入详细内容..."
                  required
                />
              </div>

              {/* Image Upload Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">图片附件</label>
                <div className="flex flex-wrap gap-3">
                  {newPost.images.map((img, index) => (
                    <div key={index} className="relative w-32 h-32 group">
                      <img src={getFullUrl(img)} alt={`Preview ${index}`} className="w-full h-full object-cover rounded border border-gray-200" />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-32 h-32 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded hover:border-red-500 hover:bg-red-50 transition-colors text-gray-400 hover:text-red-500"
                  >
                    <Upload size={24} />
                    <span className="text-xs mt-1">上传图片</span>
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    className="hidden" 
                    accept="image/*"
                    multiple
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-6">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 bg-red-700 text-white rounded hover:bg-red-800 transition-colors shadow-sm font-medium"
                >
                  发布
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Left Column: Post List */}
      <div className="lg:col-span-3 space-y-6">
        <div className="bg-white rounded-sm shadow border border-gray-200">
          <div className="flex justify-between items-center p-4 border-b border-gray-100">
             <div className="flex items-center gap-2">
                <MessageSquare className="text-red-700" size={24}/>
                <h2 className="text-xl font-bold text-gray-800">
                  {activeCategory === '全部' ? '最新技术交流' : `${activeCategory}`}
                </h2>
                {activeCategory !== '全部' && (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                    已筛选
                  </span>
                )}
             </div>
             <button 
              onClick={() => {
                if (!user) {
                  alert('请先登录');
                  return;
                }
                setIsModalOpen(true);
              }}
               className="flex items-center gap-1 bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded-sm text-sm font-medium transition-colors shadow-sm"
             >
               <Plus size={16} /> 发布话题
             </button>
          </div>
          
          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="p-8 text-center">
                <div className="inline-block w-8 h-8 border-4 border-red-700 border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-gray-600">{loadingStatus}</p>
              </div>
            ) : filteredPosts.length > 0 ? (
              filteredPosts.map((post) => (
                <div key={post.id} className="p-5 hover:bg-gray-50 transition-colors group">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-100 text-xs rounded-sm whitespace-nowrap">
                        {post.tag}
                      </span>
                      <h3 
                        onClick={() => navigate(`/forum/${post.id}`)}
                        className="text-lg font-bold text-gray-800 group-hover:text-red-700 transition-colors cursor-pointer hover:underline"
                      >
                        {post.title}
                      </h3>
                    </div>
                  </div>
                  
                  <p 
                    onClick={() => navigate(`/forum/${post.id}`)}
                    className="text-gray-600 text-sm mb-3 line-clamp-2 leading-relaxed cursor-pointer"
                  >
                    {post.summary}
                  </p>

                  {/* Image Grid Display */}
                  {post.images && post.images.length > 0 && (
                    <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-thin">
                      {post.images.slice(0, 3).map((img, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => navigate(`/forum/${post.id}`)}
                          className="flex-shrink-0 relative w-24 h-20 rounded overflow-hidden border border-gray-200 cursor-pointer"
                        >
                           <img src={getFullUrl(img)} alt="attachment" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                        </div>
                      ))}
                      {post.images.length > 3 && (
                        <div 
                          onClick={() => navigate(`/forum/${post.id}`)}
                          className="flex-shrink-0 w-24 h-20 rounded bg-gray-100 flex items-center justify-center text-gray-500 text-sm cursor-pointer hover:bg-gray-200"
                        >
                          +{post.images.length - 3}张
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-6 text-xs text-gray-500 mt-2">
                    <span className="flex items-center gap-1">
                      <User size={14} /> {post.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} /> {post.date}
                    </span>
                    <div className="flex items-center gap-4 ml-auto">
                      <span className="flex items-center gap-1">
                        <Eye size={14} /> {post.views}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle size={14} /> {post.replies}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <p>该板块暂无话题，快来发布第一条吧！</p>
              </div>
            )}
          </div>
          <div className="p-4 border-t border-gray-100 text-center">
            {filteredPosts.length > 0 && (
              <button className="text-sm text-gray-500 hover:text-red-700 transition-colors">加载更多话题...</button>
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Sidebar (Hot Topics & Filter) */}
      <div className="space-y-6">
        
        {/* Category Navigation (Filter) */}
        <div className="bg-white rounded-sm shadow border border-gray-200 p-4">
           <div className="flex items-center justify-between mb-3 border-l-4 border-yellow-500 pl-2">
              <h3 className="font-bold text-gray-800 text-sm">版块导航</h3>
              {activeCategory !== '全部' && (
                <button 
                  onClick={() => setActiveCategory('全部')}
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Filter size={12} /> 清除筛选
                </button>
              )}
           </div>
           <div className="flex flex-wrap gap-2">
             {CATEGORIES.map(category => (
               <button 
                 key={category} 
                 onClick={() => setActiveCategory(category)}
                 className={`px-3 py-1.5 text-xs rounded transition-all border
                   ${activeCategory === category 
                     ? 'bg-red-700 text-white border-red-700 shadow-sm font-medium' 
                     : 'bg-gray-50 text-gray-600 border-gray-100 hover:bg-gray-100 hover:border-gray-300'
                   }`}
               >
                 {category}
               </button>
             ))}
           </div>
        </div>

        {/* Hot Topics Card */}
        <div className="bg-white rounded-sm shadow border border-gray-200">
          <div className="p-3 border-b border-gray-100 bg-red-50 flex items-center justify-between">
            <h3 className="font-bold text-red-800 flex items-center gap-2">
              <Flame size={18} fill="#c8102e" className="text-red-700"/> 热帖榜单
            </h3>
            <span className="text-xs text-red-600 font-medium">Top 5</span>
          </div>
          <ul className="py-2">
            {hotTopics.length > 0 ? hotTopics.map((topic, index) => (
              <li 
                key={topic.id} 
                onClick={() => navigate(`/forum/${topic.id}`)}
                className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-none group"
              >
                <div className="flex gap-3">
                  <span className={`flex-shrink-0 w-5 h-5 flex items-center justify-center text-xs font-bold rounded 
                    ${index < 3 ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm text-gray-800 font-medium leading-snug group-hover:text-red-700 line-clamp-2 mb-1">
                      {topic.title}
                    </p>
                    <p className="text-xs text-gray-400">热度: {topic.views}</p>
                  </div>
                </div>
              </li>
            )) : (
              <li className="px-4 py-6 text-center text-gray-400 text-sm">
                暂无热门帖子
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Forum;
