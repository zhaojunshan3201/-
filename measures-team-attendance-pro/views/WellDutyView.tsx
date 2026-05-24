
import React, { useState, useRef, useMemo } from 'react';
import { Member, WellDutyRecord } from '../types';
import { getWeekOfMonth, getTotalWeeksInMonth, formatDate } from '../utils/dateUtils';

interface WellDutyViewProps {
  members: Member[];
  wellDuties: WellDutyRecord[];
  onSave: (record: WellDutyRecord) => void;
  onDelete: (id: string) => void;
}

const WellDutyView: React.FC<WellDutyViewProps> = ({ members, wellDuties, onSave, onDelete }) => {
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
  
  const [isCompressing, setIsCompressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [viewYear, viewMonth] = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    return [y, m - 1]; 
  }, [selectedMonth]);

  const totalWeeks = useMemo(() => getTotalWeeksInMonth(viewYear, viewMonth), [viewYear, viewMonth]);

  // 更激进的图片压缩方案，确保存储不溢出
  const compressImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800; // 降低宽度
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
        resolve(canvas.toDataURL('image/jpeg', 0.6)); // 压缩率降至 0.6
      };
      img.onerror = () => resolve(base64Str);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) { alert("文件过大，请压缩后再上传或直接拍照。"); return; }
      setIsCompressing(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string);
        setFormData(prev => ({ ...prev, photo: compressed }));
        setIsCompressing(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.memberId || !formData.wellName) return;
    if (!formData.photo) { alert("必须上传现场存证照片。"); return; }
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
        return monthRecords.some(r => r.memberId === member.id && getWeekOfMonth(r.date) === weekNum);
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

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
             <span className="w-1.5 h-8 bg-[#E60012] rounded-full"></span>
             上井工作量考核
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">强制存证 · 每周一次 · 严防突击录入</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
           <i className="fas fa-calendar-alt text-[#E60012] ml-2"></i>
           <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="outline-none text-sm font-black text-slate-700 bg-transparent pr-2" />
        </div>
      </div>

      <div className="bg-slate-900 text-white rounded-[40px] p-8 md:p-10 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 overflow-x-auto">
          <table className="w-full text-left min-w-[600px]">
            <thead>
              <tr className="border-b border-white/10">
                <th className="pb-6 font-black text-slate-400 text-xs px-4 uppercase tracking-widest">考核人员</th>
                {Array.from({ length: totalWeeks }, (_, i) => (
                  <th key={i} className="pb-6 font-black text-slate-400 text-xs text-center px-4">第 {i + 1} 周</th>
                ))}
                <th className="pb-6 font-black text-slate-400 text-xs text-right px-4">月达标</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {complianceStats.map(stat => {
                const completedCount = stat.weeklyStatus.filter(s => s).length;
                return (
                  <tr key={stat.id} className="group hover:bg-white/5 transition-colors">
                    <td className="py-6 px-4 font-black text-base text-slate-100">{stat.name}</td>
                    {stat.weeklyStatus.map((hasDuty, i) => (
                      <td key={i} className="py-6 px-4 text-center">
                        <div className={`inline-flex w-8 h-8 rounded-xl items-center justify-center text-xs border ${hasDuty ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border-rose-500/30 animate-pulse'}`}>
                          <i className={`fas ${hasDuty ? 'fa-check' : 'fa-times'}`}></i>
                        </div>
                      </td>
                    ))}
                    <td className="py-6 px-4 text-right">
                      <span className="text-sm font-black text-[#FDCF00]">{((completedCount/totalWeeks)*100).toFixed(0)}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-sm sticky top-24">
            <h3 className="font-black text-slate-800 mb-8 flex items-center gap-3">
              <i className="fas fa-camera-retro text-[#E60012]"></i>
              录入考核存证
            </h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">执行人员</label>
                <select value={formData.memberId} onChange={(e) => setFormData({...formData, memberId: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 outline-none font-bold" required>
                  <option value="">请选择...</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.name} {m.isWellDutyRequired ? ' (重点)' : ''}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">现场影像</label>
                <div onClick={() => !isCompressing && fileInputRef.current?.click()} className={`w-full aspect-video border-2 border-dashed rounded-3xl flex flex-col items-center justify-center cursor-pointer overflow-hidden ${formData.photo ? 'border-[#E60012] bg-red-50' : 'border-slate-200 bg-slate-50'}`}>
                  {isCompressing ? <i className="fas fa-sync fa-spin text-[#E60012]"></i> : formData.photo ? <img src={formData.photo} className="w-full h-full object-cover" /> : <i className="fas fa-plus text-slate-300"></i>}
                </div>
                <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} ref={fileInputRef} className="hidden" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input type="text" value={formData.wellName} onChange={(e) => setFormData({...formData, wellName: e.target.value})} className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold outline-none" placeholder="井号" required />
                <input type="date" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-xs font-bold outline-none" required />
              </div>
              <button type="submit" disabled={isCompressing} className="w-full bg-[#E60012] text-white font-black py-5 rounded-2xl shadow-xl disabled:opacity-50">提交记录</button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-black text-slate-800 tracking-tight">施工作业影像志</h3>
            </div>
            <div className="divide-y divide-slate-100">
              {filteredDuties.map(duty => (
                <div key={duty.id} className="p-5 flex items-center gap-6 group hover:bg-slate-50 transition-all">
                  <div className="w-20 h-14 rounded-lg overflow-hidden border border-slate-100 flex-shrink-0">
                    <img src={duty.photo} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 grid grid-cols-3 gap-2">
                    <div><p className="text-[8px] font-black text-slate-400">执行人</p><p className="font-black text-slate-800">{members.find(m=>m.id===duty.memberId)?.name}</p></div>
                    <div><p className="text-[8px] font-black text-slate-400">井号</p><p className="font-black text-slate-700">{duty.wellName}</p></div>
                    <div><p className="text-[8px] font-black text-slate-400">日期</p><p className="font-bold text-slate-500 text-xs">{duty.date}</p></div>
                  </div>
                  <button onClick={() => onDelete(duty.id)} className="w-8 h-8 rounded-lg text-slate-200 hover:text-red-500 opacity-0 group-hover:opacity-100"><i className="fas fa-trash-alt text-xs"></i></button>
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
