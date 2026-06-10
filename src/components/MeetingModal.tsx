import React, { useState, useMemo } from 'react';
import { X, Sparkles, Clock, MapPin, AlignLeft, Search, Repeat, CalendarDays, BarChartHorizontal } from 'lucide-react';
import { User, Room, Meeting } from '../types';
import { generateSmartAgenda } from '../services/geminiService';

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    meeting: Omit<Meeting, 'id'>, 
    options: { recurrence: 'none' | 'daily' | 'weekly' | 'monthly', syncToGoogle: boolean }
  ) => void;
  rooms: Room[];
  users: User[];
  currentUser: User;
  initialStartTime?: Date;
  initialRoomId?: string;
  meetings: Meeting[];
}

export const MeetingModal: React.FC<MeetingModalProps> = ({
  isOpen,
  onClose,
  onSave,
  rooms,
  users,
  currentUser,
  initialStartTime,
  initialRoomId,
  meetings = [] 
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [roomId, setRoomId] = useState(initialRoomId || rooms[0]?.id);
  const [selectedAttendees, setSelectedAttendees] = useState<string[]>([currentUser.id]);
  const [startTime, setStartTime] = useState(initialStartTime ? initialStartTime.toTimeString().slice(0, 5) : '09:00');
  const [duration, setDuration] = useState(60);
  const [isGenerating, setIsGenerating] = useState(false);
  const [attendeeSearch, setAttendeeSearch] = useState('');
  
  const [recurrence, setRecurrence] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');

  const targetDate = useMemo(() => initialStartTime || new Date(), [initialStartTime]);
  const displayDate = targetDate.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });

  // --- 排程小幫手 ---
  const currentMeetingTime = useMemo(() => {
    const start = new Date(targetDate);
    const [h, m] = startTime.split(':').map(Number);
    start.setHours(h, m, 0, 0);
    const end = new Date(start.getTime() + duration * 60000);
    return { start, end };
  }, [targetDate, startTime, duration]);

  const timelineStart = new Date(targetDate).setHours(9, 0, 0, 0);
  const timelineEnd = new Date(targetDate).setHours(18, 0, 0, 0);
  const totalDurationMs = timelineEnd - timelineStart;

  const getBusySlots = (resourceId: string, type: 'user' | 'room') => {
    return meetings.filter(m => {
        const isSameDay = new Date(m.startTime).toDateString() === targetDate.toDateString();
        if (!isSameDay) return false;
        if (type === 'room') return m.roomId === resourceId;
        if (type === 'user') return m.attendees.includes(resourceId) || m.organizerId === resourceId;
        return false;
    }).map(m => ({
        start: m.startTime.getTime(),
        end: m.endTime.getTime()
    }));
  };

  const getPositionStyle = (startMs: number, endMs: number) => {
      const relativeStart = Math.max(0, startMs - timelineStart);
      const durationMs = Math.min(endMs - startMs, timelineEnd - timelineStart - relativeStart);
      if (durationMs <= 0) return { display: 'none' };
      return {
          left: `${(relativeStart / totalDurationMs) * 100}%`,
          width: `${(durationMs / totalDurationMs) * 100}%`
      };
  };

  // --- 搜尋與分組邏輯 (修正版) ---
  
  // 1. 搜尋模式：回傳扁平列表
  const filteredUsers = useMemo(() => {
    if (!attendeeSearch) return [];
    const q = attendeeSearch.toLowerCase();
    return users.filter(u => 
        u.name.toLowerCase().includes(q) || 
        (u.department && u.department.toLowerCase().includes(q)) || // 支援搜尋部門
        u.email.toLowerCase().includes(q)
    );
  }, [users, attendeeSearch]);

  // 2. 瀏覽模式：回傳依部門分組的物件
  const groupedUsers = useMemo(() => {
    if (attendeeSearch) return null; // 搜尋時不分組
    const groups: { [key: string]: User[] } = {};
    users.forEach(u => {
        const dept = u.department || '其他';
        if (!groups[dept]) groups[dept] = [];
        groups[dept].push(u);
    });
    return groups;
  }, [users, attendeeSearch]);

  const sortedGroupKeys = useMemo(() => {
      if (!groupedUsers) return [];
      return Object.keys(groupedUsers).sort((a, b) => {
          if (a === '其他') return 1;
          if (b === '其他') return -1;
          return a.localeCompare(b, 'zh-TW');
      });
  }, [groupedUsers]);

  if (!isOpen) return null;

  const handleGenerateAgenda = async () => {
    if (!title) return;
    setIsGenerating(true);
    const attendeeNames = users
      .filter(u => selectedAttendees.includes(u.id))
      .map(u => u.name);
    
    const agenda = await generateSmartAgenda(title, attendeeNames, duration);
    setDescription(prev => prev + (prev ? '\n\n' : '') + agenda);
    setIsGenerating(false);
  };

  const handleSave = () => {
    if (!title || !roomId) return;
    onSave({
      title,
      description,
      roomId,
      organizerId: currentUser.id,
      startTime: currentMeetingTime.start,
      endTime: currentMeetingTime.end,
      attendees: selectedAttendees
    }, { 
      recurrence, 
      syncToGoogle: true 
    });
    setTitle('');
    setDescription('');
    setRecurrence('none');
    onClose();
  };

  const toggleAttendee = (userId: string) => {
    setSelectedAttendees(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  // 渲染使用者項目 (共用元件)
  const renderUserItem = (user: User) => (
    <label key={user.id} className={`flex items-center gap-2 px-2 py-1.5 rounded cursor-pointer transition-colors ${selectedAttendees.includes(user.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
        <input 
            type="checkbox" 
            checked={selectedAttendees.includes(user.id)}
            onChange={() => toggleAttendee(user.id)}
            className="rounded text-[#0078d4] focus:ring-[#0078d4] w-3.5 h-3.5"
        />
        <div className="flex items-center gap-2 overflow-hidden flex-1">
            <img src={user.avatar} className="w-5 h-5 rounded-full bg-gray-200 shrink-0" alt="" />
            <div className="truncate flex-1">
                <div className="text-xs font-medium text-gray-700 truncate">{user.name} {user.id === currentUser.id && '(你)'}</div>
                <div className="text-[10px] text-gray-400 truncate">{user.department}</div>
            </div>
        </div>
    </label>
  );

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="h-14 bg-[#0078d4] text-white flex items-center justify-between px-6 rounded-t-lg shrink-0 shadow-sm">
          <div className="flex items-center gap-3">
             <span className="font-semibold text-base tracking-wide">預約新會議</span>
             <span className="bg-white/20 px-2 py-0.5 rounded text-xs text-white/90">{displayDate}</span>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 p-1.5 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
            
            {/* Left: Input Form */}
            <div className="w-[400px] p-6 overflow-y-auto custom-scrollbar border-r border-gray-200 flex flex-col gap-6 shrink-0 bg-white z-10">
                
                {/* Title */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">會議主題</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="請輸入標題..."
                        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                        autoFocus
                    />
                </div>

                {/* Date/Time */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">開始時間</label>
                        <div className="relative">
                            <Clock className="w-4 h-4 absolute left-2.5 top-2.5 text-gray-400" />
                            <input 
                                type="time" 
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full border border-gray-300 rounded-md pl-9 pr-2 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">時長</label>
                        <select 
                            value={duration}
                            onChange={(e) => setDuration(Number(e.target.value))}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                        >
                            <option value={30}>30 分鐘</option>
                            <option value={60}>1 小時</option>
                            <option value={90}>1.5 小時</option>
                            <option value={120}>2 小時</option>
                        </select>
                    </div>
                </div>

                {/* Room */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">會議室</label>
                    <div className="relative">
                        <MapPin className="w-4 h-4 absolute left-2.5 top-2.5 text-gray-400" />
                        <select 
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            className="w-full border border-gray-300 rounded-md pl-9 pr-2 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                        >
                            {rooms.map(room => (
                            <option key={room.id} value={room.id}>{room.name} ({room.capacity}人)</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Attendees Selection (升級版) */}
                <div className="flex-1 flex flex-col min-h-[200px]">
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1 flex justify-between">
                        <span>與會人員</span>
                        <span className="text-[#0078d4]">{selectedAttendees.length} 人</span>
                    </label>
                    <div className="border border-gray-300 rounded-md flex-1 flex flex-col overflow-hidden">
                        <div className="p-2 border-b border-gray-200 bg-gray-50">
                            <div className="relative">
                                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-gray-400" />
                                <input 
                                    type="text"
                                    placeholder="搜尋姓名或部門..."
                                    value={attendeeSearch}
                                    onChange={(e) => setAttendeeSearch(e.target.value)}
                                    className="w-full pl-8 pr-2 py-1 text-xs border border-gray-200 rounded focus:border-blue-400 focus:outline-none"
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-1 custom-scrollbar">
                            {/* 邏輯：有搜尋顯示搜尋結果，沒搜尋顯示部門分組 */}
                            {attendeeSearch ? (
                                filteredUsers.length > 0 ? (
                                    filteredUsers.map(renderUserItem)
                                ) : (
                                    <div className="text-center text-xs text-gray-400 py-4">找不到相關人員</div>
                                )
                            ) : (
                                groupedUsers && sortedGroupKeys.map(dept => (
                                    <div key={dept} className="mb-2">
                                        <div className="px-2 py-1 text-[10px] font-bold text-gray-400 bg-gray-50 uppercase tracking-wider sticky top-0 z-10 border-b border-gray-100">
                                            {dept}
                                        </div>
                                        {groupedUsers[dept].map(renderUserItem)}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Recurrence */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">重複頻率</label>
                    <div className="relative">
                        <Repeat className="w-4 h-4 absolute left-2.5 top-2.5 text-gray-400" />
                        <select 
                            value={recurrence}
                            onChange={(e) => setRecurrence(e.target.value as any)}
                            className="w-full border border-gray-300 rounded-md pl-9 pr-2 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                        >
                            <option value="none">不重複</option>
                            <option value="daily">每天 (5天)</option>
                            <option value="weekly">每週 (4週)</option>
                            <option value="monthly">每月 (3個月)</option>
                        </select>
                    </div>
                </div>

            </div>

            {/* Right: Scheduling Assistant & Details */}
            <div className="flex-1 flex flex-col bg-gray-50 min-w-[400px]">
                
                {/* 1. Scheduling Assistant (Timeline) */}
                <div className="flex-1 p-6 border-b border-gray-200 overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2 text-gray-700">
                            <BarChartHorizontal className="w-5 h-5" />
                            <h3 className="font-semibold">排程小幫手</h3>
                        </div>
                        <div className="flex gap-3 text-xs">
                            <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-red-400 rounded-sm"></span> 忙碌</div>
                            <div className="flex items-center gap-1.5"><span className="w-3 h-3 bg-green-500/20 border border-green-500 rounded-sm"></span> 目前選擇</div>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                        {/* Time Header */}
                        <div className="flex border-b border-gray-100 bg-gray-50/50">
                            <div className="w-32 shrink-0 p-2 border-r border-gray-100 text-xs font-medium text-gray-500 text-center">參與者</div>
                            <div className="flex-1 flex relative h-8 items-end pb-1">
                                {Array.from({length: 10}).map((_, i) => (
                                    <div key={i} className="flex-1 text-[10px] text-gray-400 text-center border-l border-gray-100 first:border-0">
                                        {9 + i}:00
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Rows */}
                        <div className="divide-y divide-gray-100">
                            {/* Room Row */}
                            <div className="flex h-10 hover:bg-gray-50">
                                <div className="w-32 shrink-0 p-2 border-r border-gray-100 flex items-center gap-2 overflow-hidden">
                                    <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                                    <span className="text-xs font-medium text-gray-700 truncate" title={rooms.find(r => r.id === roomId)?.name}>{rooms.find(r => r.id === roomId)?.name}</span>
                                </div>
                                <div className="flex-1 relative bg-gray-50/30">
                                    <div className="absolute inset-0 flex pointer-events-none">
                                        {Array.from({length: 10}).map((_, i) => <div key={i} className="flex-1 border-l border-gray-100 first:border-0"></div>)}
                                    </div>
                                    {getBusySlots(roomId, 'room').map((slot, idx) => (
                                        <div key={idx} className="absolute top-2 bottom-2 bg-red-400/80 rounded-sm border border-red-500/50" style={getPositionStyle(slot.start, slot.end)}></div>
                                    ))}
                                    <div className="absolute top-0 bottom-0 bg-green-500/20 border-x-2 border-green-500 z-10" style={getPositionStyle(currentMeetingTime.start.getTime(), currentMeetingTime.end.getTime())}></div>
                                </div>
                            </div>

                            {/* Users Rows */}
                            {users.filter(u => selectedAttendees.includes(u.id)).map(user => (
                                <div key={user.id} className="flex h-10 hover:bg-gray-50">
                                    <div className="w-32 shrink-0 p-2 border-r border-gray-100 flex items-center gap-2 overflow-hidden">
                                        <img src={user.avatar} className="w-5 h-5 rounded-full bg-gray-200 shrink-0" alt="" />
                                        <span className={`text-xs text-gray-700 truncate ${user.id === currentUser.id ? 'font-bold' : ''}`}>{user.name}</span>
                                    </div>
                                    <div className="flex-1 relative bg-white">
                                        <div className="absolute inset-0 flex pointer-events-none">
                                            {Array.from({length: 10}).map((_, i) => <div key={i} className="flex-1 border-l border-gray-100 first:border-0"></div>)}
                                        </div>
                                        {getBusySlots(user.id, 'user').map((slot, idx) => (
                                            <div key={idx} className="absolute top-2 bottom-2 bg-red-400/80 rounded-sm" style={getPositionStyle(slot.start, slot.end)}></div>
                                        ))}
                                        <div className="absolute top-0 bottom-0 bg-green-500/20 border-x-2 border-green-500 z-10" style={getPositionStyle(currentMeetingTime.start.getTime(), currentMeetingTime.end.getTime())}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 2. Description (Bottom) */}
                <div className="p-6 h-1/3 flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold text-gray-500 uppercase">會議說明</label>
                        <button 
                        onClick={handleGenerateAgenda}
                        disabled={!title || isGenerating}
                        className={`text-xs flex items-center gap-1.5 px-3 py-1 rounded-full border transition-all ${isGenerating ? 'bg-purple-50 text-purple-600 border-purple-200' : 'bg-white text-purple-600 border-purple-200 hover:bg-purple-50'}`}
                        >
                        <Sparkles className={`w-3 h-3 ${isGenerating ? 'animate-spin' : ''}`} />
                        AI 生成議程
                        </button>
                    </div>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full flex-1 p-3 border border-gray-300 rounded-md text-sm focus:border-[#0078d4] focus:outline-none resize-none"
                        placeholder="請輸入會議內容..."
                    />
                </div>

                {/* Footer Buttons */}
                <div className="p-4 border-t border-gray-200 bg-white flex justify-end gap-3 rounded-br-lg">
                    <button 
                        onClick={onClose}
                        className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                    >
                        取消
                    </button>
                    <button 
                        onClick={handleSave}
                        disabled={!title}
                        className="px-5 py-2 text-sm font-medium text-white bg-[#0078d4] rounded shadow-sm hover:bg-[#006cbd] disabled:opacity-50 transition-colors"
                    >
                        確認預約
                    </button>
                </div>

            </div>
        </div>
      </div>
    </div>
  );
};