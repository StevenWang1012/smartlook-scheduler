import React from 'react';
import { Mail, Star, Archive, Send, Inbox, AlertCircle } from 'lucide-react';

export const MailView: React.FC = () => {
  const MOCK_MAILS = [
    { id: 1, sender: 'HR Department', subject: 'Q4 Performance Review Cycle', preview: 'The Q4 performance review cycle is now open. Please submit your...', time: '10:30 AM', unread: true },
    { id: 2, sender: 'IT Support', subject: 'Planned System Maintenance', preview: 'We will be performing system upgrades this weekend. Services may be...', time: 'Yesterday', unread: false },
    { id: 3, sender: 'Michael Chen', subject: 'Project Alpha Mockups', preview: 'Attached are the latest mockups for Project Alpha. Let me know what...', time: 'Mon', unread: false },
  ];

  return (
    <div className="flex h-full bg-white">
      {/* Folder List */}
      <div className="w-48 bg-gray-50 border-r border-gray-200 py-4 flex flex-col gap-1">
        <div className="px-4 py-2 bg-blue-100 text-[#0078d4] font-medium text-sm flex items-center gap-3 cursor-pointer">
            <Inbox className="w-4 h-4" /> Inbox <span className="ml-auto text-xs font-bold">1</span>
        </div>
        <div className="px-4 py-2 text-gray-600 hover:bg-gray-100 text-sm flex items-center gap-3 cursor-pointer transition-colors">
            <Send className="w-4 h-4" /> Sent
        </div>
        <div className="px-4 py-2 text-gray-600 hover:bg-gray-100 text-sm flex items-center gap-3 cursor-pointer transition-colors">
            <Archive className="w-4 h-4" /> Archive
        </div>
        <div className="mt-4 px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider">Favorites</div>
        <div className="px-4 py-2 text-gray-600 hover:bg-gray-100 text-sm flex items-center gap-3 cursor-pointer transition-colors">
            <Star className="w-4 h-4" /> Important
        </div>
      </div>

      {/* Mail List */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        <div className="p-3 border-b border-gray-100 bg-white">
            <h2 className="font-semibold text-gray-800">Inbox</h2>
            <div className="text-xs text-gray-500 mt-1">Filtered by: All</div>
        </div>
        <div className="overflow-y-auto flex-1">
            {MOCK_MAILS.map(mail => (
                <div key={mail.id} className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${mail.unread ? 'bg-blue-50/50' : ''}`}>
                    <div className="flex justify-between items-start mb-1">
                        <span className={`text-sm ${mail.unread ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>{mail.sender}</span>
                        <span className={`text-xs ${mail.unread ? 'text-[#0078d4] font-medium' : 'text-gray-500'}`}>{mail.time}</span>
                    </div>
                    <div className={`text-sm mb-1 ${mail.unread ? 'font-semibold text-[#0078d4]' : 'text-gray-800'}`}>{mail.subject}</div>
                    <div className="text-xs text-gray-500 truncate">{mail.preview}</div>
                </div>
            ))}
        </div>
      </div>

      {/* Reading Pane Placeholder */}
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50/50">
        <div className="bg-white p-8 rounded-full shadow-sm mb-4">
            <Mail className="w-12 h-12 text-gray-300" />
        </div>
        <h3 className="text-lg font-medium text-gray-600">Select an item to read</h3>
        <p className="text-sm mt-2">Click on the left list to view details.</p>
        
        <div className="mt-12 flex items-center gap-2 px-4 py-2 bg-yellow-50 border border-yellow-200 rounded text-yellow-800 text-xs">
            <AlertCircle className="w-4 h-4" />
            <span>This is a demo view. Mail functionality is simulated.</span>
        </div>
      </div>
    </div>
  );
};
