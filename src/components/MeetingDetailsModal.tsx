import React from 'react';
import { X, Calendar, Clock, MapPin, Users, Trash2, AlignLeft } from 'lucide-react';
import { Meeting, Room, User } from '../types';

interface MeetingDetailsModalProps {
  meeting: Meeting;
  room?: Room;
  organizer?: User;
  attendees: User[];
  onClose: () => void;
  onDelete: (meetingId: string) => void;
}

export const MeetingDetailsModal: React.FC<MeetingDetailsModalProps> = ({
  meeting,
  room,
  organizer,
  attendees,
  onClose,
  onDelete
}) => {
  const handleDelete = () => {
    if (window.confirm('Are you sure you want to cancel this meeting?')) {
      onDelete(meeting.id);
      onClose();
    }
  };

  // Format Date: "Monday, October 2"
  const dateStr = meeting.startTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  // Format Time: "9:30 AM - 10:30 AM"
  const timeStr = `${meeting.startTime.toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'})} - ${meeting.endTime.toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'})}`;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg flex flex-col animate-in fade-in zoom-in-95 duration-200 border border-gray-200">
        
        {/* Header */}
        <div className={`h-24 ${room?.color.split(' ')[0] || 'bg-blue-100'} rounded-t-lg relative p-6 flex flex-col justify-end`}>
            <button 
                onClick={onClose} 
                className="absolute top-4 right-4 p-1.5 bg-white/50 hover:bg-white rounded-full transition-colors text-gray-700"
            >
                <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-semibold text-gray-800 leading-tight">{meeting.title}</h2>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh]">
            
            {/* Meta Info */}
            <div className="space-y-4">
                <div className="flex items-start gap-4">
                    <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                        <div className="text-gray-900 font-medium">{dateStr}</div>
                        <div className="text-gray-500 text-sm">{timeStr}</div>
                    </div>
                </div>

                <div className="flex items-start gap-4">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                        <div className="text-gray-900 font-medium">{room?.name || 'Unknown Room'}</div>
                        <div className="text-gray-500 text-sm">{room?.capacity ? `Capacity: ${room.capacity} people` : ''}</div>
                    </div>
                </div>

                <div className="flex items-start gap-4">
                    <Users className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div className="w-full">
                        <div className="text-gray-900 font-medium mb-2">
                             Organizer: <span className="text-[#0078d4]">{organizer?.name}</span>
                        </div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Attendees</div>
                        <div className="flex flex-wrap gap-2">
                            {attendees.map(u => (
                                <div key={u.id} className="flex items-center gap-1.5 bg-gray-100 px-2 py-1 rounded-full border border-gray-200">
                                    <img src={u.avatar} alt="" className="w-4 h-4 rounded-full" />
                                    <span className="text-xs text-gray-700">{u.name}</span>
                                </div>
                            ))}
                            {attendees.length === 0 && <span className="text-sm text-gray-400 italic">No other attendees</span>}
                        </div>
                    </div>
                </div>
            </div>

            {/* Description */}
            {meeting.description && (
                 <div className="border-t border-gray-100 pt-5">
                    <div className="flex items-center gap-2 text-gray-500 mb-3">
                        <AlignLeft className="w-4 h-4" />
                        <span className="text-sm font-medium uppercase">Agenda & Details</span>
                    </div>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed bg-gray-50 p-4 rounded-md border border-gray-100">
                        {meeting.description}
                    </div>
                 </div>
            )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-lg flex justify-between items-center">
            <button 
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded transition-colors"
            >
                <Trash2 className="w-4 h-4" /> Cancel Meeting
            </button>
            <button 
                onClick={onClose}
                className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50 shadow-sm transition-colors"
            >
                Close
            </button>
        </div>
      </div>
    </div>
  );
};
