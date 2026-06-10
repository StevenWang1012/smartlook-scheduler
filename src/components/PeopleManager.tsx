import React, { useState, useMemo } from 'react';
import { User } from '../types'; 
import { Plus, Trash2, Edit2, Mail, Shield, X, Save, Briefcase, Users } from 'lucide-react';

interface PeopleManagerProps {
  users: User[];
  onAddUser: (user: Omit<User, 'id'>) => void;
  onUpdateUser: (id: string, userData: Partial<User>) => void;
  onDeleteUser: (id: string) => void;
}

export const PeopleManager: React.FC<PeopleManagerProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'User' as 'Admin' | 'User',
    department: '',
    status: 'Available' as User['status'],
    avatar: ''
  });

  // --- 核心邏輯：將使用者依部門分組 ---
  const usersByDept = useMemo(() => {
    const groups: { [key: string]: User[] } = {};
    const noDeptKey = '未分配部門';

    users.forEach(u => {
      // 若部門為空字串，歸類到 '未分配部門'
      const deptName = u.department && u.department.trim() !== '' ? u.department : noDeptKey;
      
      if (!groups[deptName]) {
        groups[deptName] = [];
      }
      groups[deptName].push(u);
    });

    // 排序部門：讓 '未分配部門' 永遠排在最後，其他依字母/筆畫排序
    const sortedKeys = Object.keys(groups).sort((a, b) => {
      if (a === noDeptKey) return 1;
      if (b === noDeptKey) return -1;
      return a.localeCompare(b, 'zh-TW');
    });

    return { groups, sortedKeys };
  }, [users]);
  // ----------------------------------

  const handleEditClick = (user: User) => {
    setEditingId(user.id);
    setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        status: user.status,
        avatar: user.avatar || ''
    });
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setFormData({ name: '', email: '', role: 'User', department: '', status: 'Available', avatar: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.name) return;
    
    const finalData = {
        ...formData,
        avatar: formData.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.email}`
    };

    if (editingId) {
        onUpdateUser(editingId, finalData);
    } else {
        onAddUser(finalData);
    }
    handleCancel();
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 sticky top-0 z-10 backdrop-blur-sm">
        <div>
          <h1 className="text-2xl font-light text-gray-900">人員通訊錄</h1>
          <p className="text-gray-500 text-sm mt-1">管理公司成員、權限與部門資訊</p>
        </div>
        {!isFormOpen && (
            <button 
            onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 bg-[#0078d4] text-white px-4 py-2 rounded shadow-sm hover:bg-[#006cbd] transition-colors font-medium text-sm"
            >
            <Plus className="w-4 h-4" /> 新增人員
            </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
        
        {/* Add/Edit Form */}
        {isFormOpen && (
          <div className="mb-10 bg-gray-50 border border-blue-100 rounded-lg p-6 animate-in slide-in-from-top-2 shadow-sm max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-medium text-gray-800 flex items-center gap-2">
                    {editingId ? <Edit2 className="w-5 h-5 text-blue-600" /> : <Plus className="w-5 h-5 text-blue-600" />}
                    {editingId ? '編輯成員資料' : '新增成員'}
                </h3>
                <button onClick={handleCancel} className="text-gray-400 hover:text-gray-600">
                    <X className="w-5 h-5" />
                </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">姓名</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                    placeholder="e.g. Alex Chen"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Email</label>
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                    placeholder="alex@company.com"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">部門</label>
                  <input 
                    type="text" 
                    value={formData.department}
                    onChange={e => setFormData({...formData, department: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none"
                    placeholder="e.g. Engineering"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">系統權限</label>
                  <select 
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value as 'Admin' | 'User'})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] focus:outline-none bg-white"
                  >
                    <option value="User">一般使用者 (User)</option>
                    <option value="Admin">系統管理員 (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3 border-t border-gray-200/60 mt-2">
                <button 
                    type="button" 
                    onClick={handleCancel}
                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded transition-colors"
                >
                    取消
                </button>
                <button type="submit" className="flex items-center gap-2 bg-[#0078d4] text-white px-6 py-2 rounded text-sm font-medium hover:bg-[#006cbd] shadow-sm">
                  <Save className="w-4 h-4" />
                  {editingId ? '儲存變更' : '新增成員'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* User List Grouped by Department */}
        <div className="space-y-10 pb-12">
          {usersByDept.sortedKeys.map(dept => (
            <div key={dept} className="animate-in fade-in duration-500">
                {/* 部門標題 */}
                <div className="flex items-center gap-3 mb-4 pl-1 border-b border-gray-100 pb-2">
                    <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
                        <Briefcase className="w-4 h-4" />
                    </div>
                    <h2 className="text-lg font-semibold text-gray-800">{dept}</h2>
                    <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                        {usersByDept.groups[dept].length} 人
                    </span>
                </div>

                {/* 該部門成員卡片 */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {usersByDept.groups[dept].map(user => (
                        <div key={user.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group flex items-start gap-4">
                        
                        {/* Avatar */}
                        <div className="shrink-0 relative">
                            <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full border border-gray-100 object-cover bg-gray-50" />
                            {user.role === 'Admin' && (
                                <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-0.5 rounded-full border-2 border-white" title="Admin">
                                    <Shield className="w-3 h-3" />
                                </div>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900 truncate">{user.name}</h3>
                                    <p className="text-xs text-gray-500 truncate mb-1">{user.department}</p>
                                </div>
                                
                                {/* Actions (Hover Show) */}
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => handleEditClick(user)}
                                        className="p-1.5 text-gray-400 hover:text-blue-600 rounded hover:bg-gray-100"
                                        title="編輯"
                                    >
                                    <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button 
                                    onClick={() => onDeleteUser(user.id)}
                                    className="p-1.5 text-gray-400 hover:text-red-600 rounded hover:bg-gray-100"
                                    title="刪除"
                                    >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5 text-xs text-gray-600 mt-1 truncate">
                                <Mail className="w-3 h-3 shrink-0" />
                                <span className="truncate">{user.email}</span>
                            </div>
                            
                            <div className="mt-2.5 flex gap-2">
                                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium border ${user.status === 'Available' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                                    {user.status === 'Available' ? '在職中' : '離線'}
                                </span>
                            </div>
                        </div>
                        </div>
                    ))}
                </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};