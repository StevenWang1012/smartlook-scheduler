import React from 'react';
import { Calendar, Users, Bell, Search, User as UserIcon, Building2 } from 'lucide-react'; // 已移除 Settings
import { User, ViewMode } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: User | null;
  currentView: ViewMode;
  onNavigate: (view: ViewMode) => void;
  onLogout: () => void;
  onSearch: (query: string) => void;
  onNotImplemented: (feature: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentUser, 
  currentView, 
  onNavigate,
  onLogout,
  onSearch,
  onNotImplemented
}) => {
  return (
    <div className="flex flex-col h-screen w-screen bg-gray-50 text-slate-800">
      {/* Top Header - Outlook Blue */}
      <header className="h-12 bg-[#0078d4] flex items-center justify-between px-4 text-white shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-4">
          <div 
            className="grid grid-cols-3 gap-[2px] cursor-pointer hover:bg-white/10 p-2 rounded transition-colors"
            onClick={() => onNotImplemented('應用程式啟動器')}
            title="應用程式啟動器"
          >
            {[...Array(9)].map((_, i) => (
              <div key={i} className="w-1 h-1 bg-white rounded-full"></div>
            ))}
          </div>
          <span className="font-semibold text-lg tracking-tight cursor-default">SmartLook Scheduler</span>
        </div>

        <div className="flex-1 max-w-2xl mx-8">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-blue-200 group-focus-within:text-[#0078d4]" />
            </div>
            <input
              type="text"
              onChange={(e) => onSearch(e.target.value)}
              className="block w-full pl-10 pr-3 py-1.5 border-none rounded bg-blue-100/20 text-white placeholder-blue-200 focus:outline-none focus:ring-1 focus:ring-white/50 focus:bg-white focus:text-slate-900 focus:placeholder-slate-400 transition-all text-sm"
              placeholder="搜尋會議..."
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            className="p-2 hover:bg-white/10 rounded-full relative transition-colors"
            onClick={() => onNotImplemented('通知中心')}
            title="通知"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-400 rounded-full border-2 border-[#0078d4]"></span>
          </button>
          
          {/* 設定按鈕已移除 */}
          
          <div 
            className="flex items-center gap-2 ml-2 pl-2 border-l border-white/20 cursor-pointer hover:bg-white/10 p-1 pr-3 rounded-full transition-colors"
            onClick={onLogout}
            title="點擊登出"
          >
            {currentUser?.avatar ? (
              <img src={currentUser.avatar} alt="User" className="w-8 h-8 rounded-full border border-white/30" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-800 flex items-center justify-center border border-white/30">
                <UserIcon className="w-4 h-4" />
              </div>
            )}
            <div className="text-xs text-right hidden sm:block">
              <div className="font-medium leading-none">{currentUser?.name}</div>
              <div className="opacity-80 text-[10px] leading-none mt-1">登出</div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Rail */}
        <nav className="w-16 bg-gray-100 border-r border-gray-200 flex flex-col items-center py-4 gap-4 shrink-0 z-10">
          <button 
            onClick={() => onNavigate('calendar')}
            className={`p-3 rounded transition-colors ${currentView === 'calendar' ? 'bg-white text-[#0078d4] shadow-sm ring-1 ring-gray-200' : 'text-gray-500 hover:bg-gray-200 hover:text-blue-600'}`} 
            title="行事曆"
          >
            <Calendar className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => onNavigate('rooms')}
            className={`p-3 rounded transition-colors ${currentView === 'rooms' ? 'bg-white text-[#0078d4] shadow-sm ring-1 ring-gray-200' : 'text-gray-500 hover:bg-gray-200 hover:text-blue-600'}`} 
            title="會議室管理"
          >
            <Building2 className="w-6 h-6" />
          </button>

          <button 
            onClick={() => onNavigate('people')}
            className={`p-3 rounded transition-colors ${currentView === 'people' ? 'bg-white text-[#0078d4] shadow-sm ring-1 ring-gray-200' : 'text-gray-500 hover:bg-gray-200 hover:text-blue-600'}`} 
            title="人員通訊錄"
          >
            <Users className="w-6 h-6" />
          </button>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 bg-white overflow-hidden flex flex-col relative">
          {children}
        </main>
      </div>
    </div>
  );
};