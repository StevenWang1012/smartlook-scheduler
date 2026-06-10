import React, { useState } from 'react';
import { Room } from '../types';
import { Plus, Trash2, Edit2, Monitor, Mic, Coffee, Layout, Users, X, Save } from 'lucide-react';

interface RoomManagerProps {
  rooms: Room[];
  onAddRoom: (room: Omit<Room, 'id'>) => void;
  onUpdateRoom: (id: string, roomData: Partial<Room>) => void; // 新增：更新函式
  onDeleteRoom: (id: string) => void;
}

export const RoomManager: React.FC<RoomManagerProps> = ({ rooms, onAddRoom, onUpdateRoom, onDeleteRoom }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null); // 追蹤正在編輯哪一間

  const [formData, setFormData] = useState({
    name: '',
    capacity: 4,
    features: [] as string[],
    color: 'bg-blue-100 border-blue-300'
  });

  const availableFeatures = ['Video Conf', 'Projector', 'Whiteboard', 'Catering', 'Soundproof'];
  const availableColors = [
    { label: 'Blue', value: 'bg-blue-100 border-blue-300' },
    { label: 'Green', value: 'bg-green-100 border-green-300' },
    { label: 'Purple', value: 'bg-purple-100 border-purple-300' },
    { label: 'Orange', value: 'bg-orange-100 border-orange-300' },
    { label: 'Red', value: 'bg-red-100 border-red-300' },
  ];

  const handleToggleFeature = (feature: string) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.includes(feature) 
        ? prev.features.filter(f => f !== feature)
        : [...prev.features, feature]
    }));
  };

  // 啟動編輯模式
  const handleEditClick = (room: Room) => {
    setEditingId(room.id);
    setFormData({
        name: room.name,
        capacity: room.capacity,
        features: room.features,
        color: room.color
    });
    setIsFormOpen(true);
    // 滾動到頂部以便編輯
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormData({ name: '', capacity: 4, features: [], color: 'bg-blue-100 border-blue-300' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    
    if (editingId) {
        // 更新現有會議室
        onUpdateRoom(editingId, formData);
    } else {
        // 新增會議室
        onAddRoom(formData);
    }
    handleCancel(); // 重置表單
  };

  const getFeatureIcon = (feature: string) => {
    if (feature.includes('Video')) return <Monitor className="w-3 h-3" />;
    if (feature.includes('Projector')) return <Layout className="w-3 h-3" />;
    if (feature.includes('Catering')) return <Coffee className="w-3 h-3" />;
    return <Mic className="w-3 h-3" />;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
        <div>
          <h1 className="text-2xl font-light text-gray-900">會議室管理</h1>
          <p className="text-gray-500 text-sm mt-1">設定會議空間與設備資源</p>
        </div>
        {!isFormOpen && (
            <button 
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 bg-[#0078d4] text-white px-4 py-2 rounded shadow-sm hover:bg-[#006cbd] transition-colors font-medium text-sm"
            >
            <Plus className="w-4 h-4" /> 新增會議室
            </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
        
        {/* Add/Edit Form */}
        {isFormOpen && (
          <div className="mb-8 bg-gray-50 border border-blue-100 rounded-lg p-6 animate-in slide-in-from-top-2 shadow-sm">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-800">
                    {editingId ? '編輯會議室' : '新增會議室'}
                </h3>
                <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">名稱</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-[#0078d4] focus:outline-none"
                    placeholder="e.g. 決策會議室 (A)"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">容納人數</label>
                  <input 
                    type="number" 
                    value={formData.capacity}
                    onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:border-[#0078d4] focus:outline-none"
                    min="1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">代表顏色</label>
                <div className="flex gap-3">
                  {availableColors.map(c => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setFormData({...formData, color: c.value})}
                      className={`w-8 h-8 rounded-full border-2 ${c.value.split(' ')[0]} ${formData.color === c.value ? 'ring-2 ring-offset-2 ring-blue-500 border-transparent' : 'border-gray-200'}`}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">設備與功能</label>
                <div className="flex flex-wrap gap-2">
                  {availableFeatures.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => handleToggleFeature(f)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                        formData.features.includes(f) 
                          ? 'bg-blue-100 text-blue-700 border-blue-200' 
                          : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-gray-200 mt-4">
                <button 
                    type="button" 
                    onClick={handleCancel}
                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded transition-colors"
                >
                    取消
                </button>
                <button type="submit" className="flex items-center gap-2 bg-[#0078d4] text-white px-6 py-2 rounded text-sm font-medium hover:bg-[#006cbd] shadow-sm">
                  <Save className="w-4 h-4" />
                  {editingId ? '儲存變更' : '建立會議室'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Room List Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map(room => (
            <div key={room.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all group">
              <div className={`h-2 w-full ${room.color.split(' ')[0]}`}></div>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{room.name}</h3>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={() => handleEditClick(room)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100"
                        title="編輯"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onDeleteRoom(room.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100"
                      title="刪除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                  <Users className="w-4 h-4" />
                  <span>容納 {room.capacity} 人</span>
                </div>

                <div className="flex flex-wrap gap-2 mt-auto">
                  {room.features.length > 0 ? room.features.map(f => (
                    <span key={f} className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded border border-gray-200">
                      {getFeatureIcon(f)}
                      {f}
                    </span>
                  )) : (
                    <span className="text-xs text-gray-400 italic">無特殊設備</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};