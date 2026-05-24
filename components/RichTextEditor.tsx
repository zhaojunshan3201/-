import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { 
  Bold, Italic, Underline, List, ListOrdered, 
  Image, Video, Music, Link, AlignLeft, AlignCenter, AlignRight,
  Heading1, Heading2, Quote, Undo, Redo, Eye, Edit
} from 'lucide-react';
import { api, getFullUrl } from '../api';

interface RichTextEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  minHeight?: number;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ 
  value, 
  onChange, 
  placeholder = '请输入内容...',
  minHeight = 300 
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isPreview, setIsPreview] = useState(false);
  const [uploadType, setUploadType] = useState<'image' | 'video' | 'audio'>('image');
  const [uploading, setUploading] = useState(false);
  
  // 使用ref保存onChange回调，避免闭包问题
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // 初始化编辑器内容 - 只在value从外部变化时更新
  const lastValueRef = useRef(value);
  useEffect(() => {
    if (editorRef.current && !isPreview) {
      // 只有当value从外部变化时才更新编辑器内容
      // 避免在编辑过程中覆盖用户输入
      if (lastValueRef.current !== value && editorRef.current.innerHTML !== value) {
        editorRef.current.innerHTML = value || '';
      }
      lastValueRef.current = value;
    }
  }, [value, isPreview]);

  // 处理内容变化 - 使用ref避免闭包问题
  const handleContentChange = useCallback(() => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      lastValueRef.current = newContent;
      onChangeRef.current(newContent);
    }
  }, []);

  // 执行编辑命令
  const execCommand = useCallback((command: string, cmdValue?: string) => {
    document.execCommand(command, false, cmdValue);
    editorRef.current?.focus();
    handleContentChange();
  }, [handleContentChange]);

  // 插入链接
  const insertLink = useCallback(() => {
    const url = prompt('请输入链接地址:', 'https://');
    if (url) {
      execCommand('createLink', url);
    }
  }, [execCommand]);

  // 处理文件上传
  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 保存当前选区
    const selection = window.getSelection();
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;

    setUploading(true);
    try {
      const res = await api.uploadMedia(file);
      const url = getFullUrl(res.url);
      
      let html = '';
      switch (uploadType) {
        case 'image':
          html = `<img src="${url}" alt="${file.name}" style="max-width: 100%; height: auto; border-radius: 8px; margin: 10px 0;" />`;
          break;
        case 'video':
          html = `<video src="${url}" controls style="max-width: 100%; border-radius: 8px; margin: 10px 0;"></video>`;
          break;
        case 'audio':
          html = `<audio src="${url}" controls style="width: 100%; margin: 10px 0;"></audio>`;
          break;
      }
      
      // 恢复选区并插入内容
      if (editorRef.current) {
        editorRef.current.focus();
        if (range) {
          selection?.removeAllRanges();
          selection?.addRange(range);
        }
        document.execCommand('insertHTML', false, html);
        handleContentChange();
      }
    } catch (err: any) {
      alert(err.message || '上传失败');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [uploadType, handleContentChange]);

  // 触发文件选择
  const triggerFileUpload = useCallback((type: 'image' | 'video' | 'audio') => {
    setUploadType(type);
    if (fileInputRef.current) {
      switch (type) {
        case 'image':
          fileInputRef.current.accept = 'image/jpeg,image/png,image/gif,image/webp';
          break;
        case 'video':
          fileInputRef.current.accept = 'video/mp4,video/webm,video/avi';
          break;
        case 'audio':
          fileInputRef.current.accept = 'audio/mpeg,audio/wav,audio/ogg,audio/mp3';
          break;
      }
      fileInputRef.current.click();
    }
  }, []);

  // 工具栏按钮组件 - 使用useMemo避免重复创建
  const ToolButton = useMemo(() => {
    return ({ icon, title, onClick, active, disabled }: {
      icon: React.ReactNode;
      title: string;
      onClick: () => void;
      active?: boolean;
      disabled?: boolean;
    }) => (
      <button
        type="button"
        title={title}
        onClick={onClick}
        disabled={disabled}
        className={`p-2 rounded hover:bg-gray-100 transition-colors ${
          active ? 'bg-gray-200 text-blue-600' : 'text-gray-600'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {icon}
      </button>
    );
  }, []);

  // 分隔符
  const Divider = useMemo(() => () => <div className="w-px h-6 bg-gray-200 mx-1" />, []);

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden bg-white">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 bg-gray-50">
        {/* 撤销/重做 */}
        <ToolButton icon={<Undo size={18} />} title="撤销" onClick={() => execCommand('undo')} />
        <ToolButton icon={<Redo size={18} />} title="重做" onClick={() => execCommand('redo')} />
        
        <Divider />
        
        {/* 标题 */}
        <ToolButton icon={<Heading1 size={18} />} title="标题1" onClick={() => execCommand('formatBlock', 'h1')} />
        <ToolButton icon={<Heading2 size={18} />} title="标题2" onClick={() => execCommand('formatBlock', 'h2')} />
        
        <Divider />
        
        {/* 文本格式 */}
        <ToolButton icon={<Bold size={18} />} title="粗体" onClick={() => execCommand('bold')} />
        <ToolButton icon={<Italic size={18} />} title="斜体" onClick={() => execCommand('italic')} />
        <ToolButton icon={<Underline size={18} />} title="下划线" onClick={() => execCommand('underline')} />
        
        <Divider />
        
        {/* 对齐 */}
        <ToolButton icon={<AlignLeft size={18} />} title="左对齐" onClick={() => execCommand('justifyLeft')} />
        <ToolButton icon={<AlignCenter size={18} />} title="居中" onClick={() => execCommand('justifyCenter')} />
        <ToolButton icon={<AlignRight size={18} />} title="右对齐" onClick={() => execCommand('justifyRight')} />
        
        <Divider />
        
        {/* 列表 */}
        <ToolButton icon={<List size={18} />} title="无序列表" onClick={() => execCommand('insertUnorderedList')} />
        <ToolButton icon={<ListOrdered size={18} />} title="有序列表" onClick={() => execCommand('insertOrderedList')} />
        <ToolButton icon={<Quote size={18} />} title="引用" onClick={() => execCommand('formatBlock', 'blockquote')} />
        
        <Divider />
        
        {/* 链接 */}
        <ToolButton icon={<Link size={18} />} title="插入链接" onClick={insertLink} />
        
        <Divider />
        
        {/* 媒体上传 */}
        <ToolButton 
          icon={<Image size={18} />} 
          title="插入图片" 
          onClick={() => triggerFileUpload('image')}
          disabled={uploading}
        />
        <ToolButton 
          icon={<Video size={18} />} 
          title="插入视频" 
          onClick={() => triggerFileUpload('video')}
          disabled={uploading}
        />
        <ToolButton 
          icon={<Music size={18} />} 
          title="插入音频" 
          onClick={() => triggerFileUpload('audio')}
          disabled={uploading}
        />
        
        <div className="flex-1" />
        
        {/* 预览切换 */}
        <ToolButton 
          icon={isPreview ? <Edit size={18} /> : <Eye size={18} />} 
          title={isPreview ? '编辑' : '预览'} 
          onClick={() => setIsPreview(!isPreview)}
          active={isPreview}
        />
      </div>

      {/* 上传状态 */}
      {uploading && (
        <div className="px-4 py-2 bg-blue-50 text-blue-600 text-sm flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent" />
          正在上传文件...
        </div>
      )}

      {/* 编辑区域 */}
      {isPreview ? (
        <div 
          className="p-4 prose max-w-none"
          style={{ minHeight }}
          dangerouslySetInnerHTML={{ __html: value || '<p class="text-gray-400">暂无内容</p>' }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          className="p-4 outline-none prose max-w-none"
          style={{ minHeight }}
          onInput={handleContentChange}
          onBlur={handleContentChange}
          data-placeholder={placeholder}
        />
      )}

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileUpload}
      />

      {/* 编辑器样式 */}
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        [contenteditable] img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
        }
        [contenteditable] video,
        [contenteditable] audio {
          max-width: 100%;
        }
        [contenteditable] blockquote {
          border-left: 4px solid #e5e7eb;
          padding-left: 1em;
          margin: 1em 0;
          color: #6b7280;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;