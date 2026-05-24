import React, { useState, useRef, useMemo } from 'react';
import { Member, WellDutyRecord } from '../types';
import { getWeekOfMonth, getTotalWeeksInMonth, formatDate, normalizeDate } from '../utils/dateUtils';
import { Camera, Trash2, Check, X } from 'lucide-react';
import { api, getFullUrl } from '../../../api';

interface WellDutyViewProps {
  members: Member[];
  wellDuties: WellDutyRecord[];
  onSave: (record: WellDutyRecord) => void;
  onDelete: (id: string) => void;
  readOnly?: boolean;
  useServerStorage?: boolean;
}

const WellDutyView: React.FC<WellDutyViewProps> = ({ 
  members, 
  wellDuties, 
  onSave, 
  onDelete, 
  readOnly = false,
  useServerStorage = true 
}) => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const [formData, setFormData] = useState({
    memberId: '',
    date: formatDate(new Date()),
    wellName: '',
    description: '',
    photo: ''
  });
  
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [viewYear, viewMonth] = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    return [y, m - 1]; 
  }, [selectedMonth]);

  const totalWeeks = useMemo(() => getTotalWeeksInMonth(viewYear, viewMonth), [viewYear, viewMonth]);

  // 压缩图片（用于本地存储模式）
  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 600;
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_WIDTH) { height *= MAX_WIDTH / width; width = MAX_WIDTH; }
        } else {
          if (height > MAX_HEIGHT) { width *= MAX_HEIGHT / height; height = MAX_HEIGHT; }
        }
        canvas.width = width; canvas.height = height;
        const ctx = canvas.getContext('2d'); 
        if (ctx) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, 0, 0, width, height);
        }
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.onerror = () => resolve(base64Str);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("文件过大，请压缩后再上传（最大15MB）");
      return;
    }

    setIsUploading(true);

    try {
      if (useServerStorage) {
        // 服务器存储模式：上传到服务器
        const result = await api.uploadWellDutyPhoto(file);
        setFormData(prev => ({ ...prev, photo: result.url }));
      } else {
        // 本地存储模式：转为Base64
        const reader = new FileReader();
        reader.onloadend = async () => {
          const compressed = await compressImage(reader.result as string);
          setFormData(prev => ({ ...prev, photo: compressed }));
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      console.error('上传图片失败:', err);
      alert('上传图片失败，请重试');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.wellName) return;
    if (!formData.photo) { 
      alert("必须上传现场存证照片。"); 
      return; 
    }
    onSave({
      id: Math.random().toString(36).substr(2, 9),
      memberId: formData.memberId, 
      date: formData.date, 
      wellName: formData.wellName,
      description: formData.description, 
      photo: formData.photo
    });
    setFormData(prev => ({ ...prev, wellName: '', description: '', photo: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const complianceStats = useMemo(() => {
    const monthRecords = wellDuties.filter(wd => {
      const d = new Date(wd.date);
      return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
    });
    const targetMembers = members.filter(m => m.isWellDutyRequired);
    return targetMembers.map(member => {
      const weeklyStatus = Array.from({ length: totalWeeks }, (_, i) => {
        const weekNum = i + 1;
        return monthRecords.some(r => r.memberId === member.id && getWeekOfMonth(normalizeDate(r.date)) === weekNum);
      });
      return { id: member.id, name: member.name, weeklyStatus };
    });
  }, [members, wellDuties, viewYear, viewMonth, totalWeeks]);

  const filteredDuties = useMemo(() => {
    return wellDuties.filter(wd => {
      const d = new Date(wd.date);
      return d.getFullYear() === viewYear && d.getMonth() === viewMonth;
    }).reverse();
  }, [wellDuties, viewYear, viewMonth]);

  // 获取图片URL（兼容服务器路径和Base64）
  const getPhotoUrl = (photo: string) => {
    if (!photo) return '';
    if (photo.startsWith('data:')) return photo; // Base64
    return getFullUrl(photo); // 服务器路径
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">{readOnly ? '上井考核记录' : '上井工作量考核'}</h2>
          <p className="text-gray-500 text-sm">{readOnly ? '查看上井考核达标情况和历史记录' : '强制存证 · 每周一次 · 严防突击录入'}</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
          <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="outline-none text-sm font-bold text-gray-700 bg-transparent" />
        </div>
      </div>

      <div className="bg-gray-800 text-white rounded-lg p-6 shadow-lg overflow-x-auto">
        <table className="w-full text-left min-w-[500px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="pb-4 font-bold text-gray-400 text-xs uppercase">考核人员</th>
              {Array.from({ length: totalWeeks }, (_, i) => (
                <th key={i} className="pb-4 font-bold text-gray-400 text-xs text-center">第 {i + 1} 周</th>
              ))}
              <th className="pb-4 font-bold text-gray-400 text-xs text-right">月达标</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {complianceStats.map(stat => {
              const completedCount = stat.weeklyStatus.filter(s => s).length;
              return (
                <tr key={stat.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-4 font-bold text-white">{stat.name}</td>
                  {stat.weeklyStatus.map((hasDuty, i) => (
                    <td key={i} className="py-4 text-center">
                      <div className={`inline-flex w-7 h-7 rounded-lg items-center justify-center text-xs border ${hasDuty ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-red-500/20 text-red-400 border-red-500/30'}`}>
                        {hasDuty ? <Check size={14} /> : <X size={14} />}
                      </div>
                    </td>
                  ))}
                  <td className="py-4 text-right">
                    <span className="text-sm font-bold text-yellow-400">{((completedCount/totalWeeks)*100).toFixed(0)}%</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={`grid grid-cols-1 ${readOnly ? '' : 'lg:grid-cols-12'} gap-6`}>
        {/* 录入表单 - 仅后台显示 */}
        {!readOnly && (
          <div className="lg:col-span-4">
            <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm sticky top-24">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Camera size={18} className="text-red-700" />
                录入考核存证
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">执行人员</label>
                  <select value={formData.memberId} onChange={(e) => setFormData({...formData, memberId: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 outline-none font-medium" required>
                    <option value="">请选择...</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.name} {m.isWellDutyRequired ? ' (重点)' : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    现场影像
                    {useServerStorage && <span className="text-green-600 ml-1">(云端存储)</span>}
                  </label>
                  <div onClick={() => !isUploading && fileInputRef.current?.click()} className={`w-full aspect-video border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer overflow-hidden ${formData.photo ? 'border-red-600 bg-red-50' : 'border-gray-200 bg-gray-50'}`}>
                    {isUploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full"></div>
                        <span className="text-xs text-gray-500">上传中...</span>
                      </div>
                    ) : formData.photo ? (
                      <img src={getPhotoUrl(formData.photo)} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Camera size={24} className="text-gray-300" />
                        <span className="text-xs text-gray-400">点击上传照片</span>
                      </div>
                    )}
                  </div>
                  <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} ref={fileInputRef} className="hidden" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" value={formData.wellName} onChange={(e) => setFormData({...formData, wellName: e.target.value})} className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm font-medium outline-none" placeholder="井号" required />
                  <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-xs font-medium outline-none" required />
                </div>
                <button type="submit" disabled={isUploading} className="w-full bg-red-700 text-white font-bold py-3 rounded-lg shadow-md disabled:opacity-50 hover:bg-red-800 transition-colors">提交记录</button>
              </form>
            </div>
          </div>
        )}

        <div className={readOnly ? '' : 'lg:col-span-8'}>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden min-h-[300px]">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h3 className="font-bold text-gray-800">施工作业影像志</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {filteredDuties.length === 0 ? (
                <div className="p-12 text-center text-gray-400">暂无记录</div>
              ) : filteredDuties.map(duty => (
                <div key={duty.id} className="p-4 flex items-center gap-4 group hover:bg-gray-50 transition-all">
                  <div className="w-16 h-12 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0">
                    <img src={getPhotoUrl(duty.photo || '')} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <div><p className="text-[10px] font-bold text-gray-400">执行人</p><p className="font-bold text-gray-800">{members.find(m=>m.id===duty.memberId)?.name}</p></div>
                    <div><p className="text-[10px] font-bold text-gray-400">井号</p><p className="font-bold text-gray-700">{duty.wellName}</p></div>
                    <div><p className="text-[10px] font-bold text-gray-400">日期</p><p className="font-medium text-gray-500 text-xs">{normalizeDate(duty.date)}</p></div>
                  </div>
                  {!readOnly && (
                    <button onClick={() => onDelete(duty.id)} className="w-8 h-8 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WellDutyView;
