import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Room, Meeting } from '../types';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus } from 'lucide-react';

interface CalendarViewProps {
  rooms: Room[];
  meetings: Meeting[];
  onSlotClick: (roomId: string, time: Date) => void;
  onMeetingClick: (meeting: Meeting) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ 
  rooms, 
  meetings, 
  onSlotClick,
  onMeetingClick
}) => {
  const [startDate, setStartDate] = useState(new Date());
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Configuration
  const DAYS_TO_SHOW = 3;
  const START_HOUR = 8;
  const END_HOUR = 19; // 7 PM
  const HOUR_WIDTH = 120; // Width of one hour slot in pixels
  const TOTAL_HOURS = END_HOUR - START_HOUR;
  const DAY_WIDTH = TOTAL_HOURS * HOUR_WIDTH;

  // Generate the 3 dates to display
  const viewDates = useMemo(() => {
    const dates = [];
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < DAYS_TO_SHOW; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, [startDate]);

  // Generate hours for the header (08:00 - 18:00)
  const timeSlots = useMemo(() => {
    return Array.from({ length: TOTAL_HOURS }, (_, i) => i + START_HOUR);
  }, []);

  const handlePrev = () => {
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() - 1);
    setStartDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(startDate);
    newDate.setDate(startDate.getDate() + 1);
    setStartDate(newDate);
  };

  const handleToday = () => {
    setStartDate(new Date());
  };

  // Helper to format date as YYYY/MM/DD
  const formatDateTitle = (date: Date) => {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}/${m}/${d}`;
  };

  // Helper to format column header as MM/DD (Week)
  const formatColumnDate = (date: Date) => {
      const m = (date.getMonth() + 1).toString().padStart(2, '0');
      const d = date.getDate().toString().padStart(2, '0');
      const week = date.toLocaleDateString('en-US', { weekday: 'short' });
      return `${m}/${d} (${week})`;
  };

  const getMeetingStyle = (meeting: Meeting) => {
    const mStart = new Date(meeting.startTime);
    const mEnd = new Date(meeting.endTime);
    
    // Find which day this meeting belongs to relative to the view
    // (Simple logic: checks if meeting starts on one of the viewDates)
    const dayIndex = viewDates.findIndex(d => 
        d.getDate() === mStart.getDate() && 
        d.getMonth() === mStart.getMonth() && 
        d.getFullYear() === mStart.getFullYear()
    );

    if (dayIndex === -1) return null; // Not in current view

    const startHour = mStart.getHours();
    const startMin = mStart.getMinutes();
    
    // Calculate offset from the start of the "Day Block"
    // e.g., if meeting is at 09:30, and day starts at 08:00
    // relative hours = 1.5
    const relativeStartHour = (startHour - START_HOUR) + (startMin / 60);
    
    // Calculate duration in hours
    const durationMs = mEnd.getTime() - mStart.getTime();
    const durationHours = durationMs / (1000 * 60 * 60);

    const left = (dayIndex * DAY_WIDTH) + (relativeStartHour * HOUR_WIDTH);
    const width = durationHours * HOUR_WIDTH;

    return {
      left: `${left}px`,
      width: `${Math.max(width, 4)}px`, // Min width for visibility
    };
  };

  // Check if a meeting should be displayed in this view
  const isMeetingVisible = (meeting: Meeting) => {
     // Filter out meetings outside the 8am-7pm range visually for this simple implementation
     // or meetings not on these days
     const mDate = new Date(meeting.startTime);
     const mHour = mDate.getHours();

     const isInDateRange = viewDates.some(d => 
        d.getDate() === mDate.getDate() && 
        d.getMonth() === mDate.getMonth()
     );

     // Only show if it starts within our visual hours (or slightly before/after logic could be added)
     const isInTimeRange = mHour >= START_HOUR && mHour < END_HOUR;

     return isInDateRange && isInTimeRange;
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-white shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-4">
            <h2 className="text-2xl font-light text-gray-800 flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 text-[#0078d4]" />
            {/* Changed to Numeric Date Format YYYY/MM/DD */}
            {formatDateTitle(startDate)}
            </h2>
            <div className="flex bg-gray-100 rounded-md p-0.5">
                <button onClick={handlePrev} className="p-1 hover:bg-white rounded shadow-sm transition-all"><ChevronLeft className="w-5 h-5 text-gray-600" /></button>
                <button onClick={handleToday} className="px-3 text-sm font-medium text-gray-700 hover:bg-white rounded shadow-sm transition-all">Today</button>
                <button onClick={handleNext} className="p-1 hover:bg-white rounded shadow-sm transition-all"><ChevronRight className="w-5 h-5 text-gray-600" /></button>
            </div>
        </div>
        <div className="text-sm text-gray-500">
            Showing 3-day timeline
        </div>
      </div>

      {/* Main Timeline Grid */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Column: Rooms (Sticky) */}
        <div className="w-64 flex-shrink-0 bg-white border-r border-gray-200 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 flex flex-col">
          {/* Header Spacer */}
          <div className="h-24 border-b border-gray-200 bg-gray-50 flex items-end p-4">
             <span className="font-semibold text-gray-500 text-xs uppercase tracking-wider">Rooms</span>
          </div>
          
          {/* Room Rows */}
          <div className="flex-1 overflow-hidden"> {/* Synced scroll handled by layout or separate */}
             {rooms.map(room => (
               <div key={room.id} className="h-24 border-b border-gray-100 px-4 flex flex-col justify-center hover:bg-gray-50 transition-colors group relative">
                 <div className={`absolute left-0 top-0 bottom-0 w-1 ${room.color.split(' ')[0]}`}></div>
                 <div className="font-semibold text-gray-800">{room.name}</div>
                 <div className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                    <span>{room.capacity} seats</span>
                    {room.features.length > 0 && <span className="text-gray-300">•</span>}
                    <span className="truncate max-w-[120px]">{room.features[0]}</span>
                 </div>
               </div>
             ))}
          </div>
        </div>

        {/* Right Area: Scrollable Timeline */}
        <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar bg-white" ref={scrollContainerRef}>
           <div className="min-w-max">
              {/* Header: Dates & Hours */}
              <div className="h-24 border-b border-gray-200 bg-gray-50 flex sticky top-0 z-10">
                 {viewDates.map((date, i) => (
                    <div key={i} className="flex-shrink-0 border-r border-gray-200" style={{ width: `${DAY_WIDTH}px` }}>
                        {/* Date Header: MM/DD (Week) */}
                        <div className={`h-8 flex items-center justify-center text-sm font-medium border-b border-gray-100 
                            ${date.toDateString() === new Date().toDateString() ? 'bg-blue-50 text-[#0078d4]' : 'text-gray-600'}`}>
                            {formatColumnDate(date)}
                        </div>
                        {/* Hours Header */}
                        <div className="h-16 flex">
                            {timeSlots.map(hour => (
                                <div key={hour} className="flex-1 border-r border-gray-100 last:border-r-0 flex items-end pb-2 justify-center">
                                    <span className="text-xs text-gray-400 font-medium">{hour}:00</span>
                                </div>
                            ))}
                        </div>
                    </div>
                 ))}
              </div>

              {/* Grid Body */}
              <div className="relative">
                 {/* Background Grid Lines */}
                 <div className="absolute inset-0 flex pointer-events-none">
                    {viewDates.map((_, dIndex) => (
                        <div key={dIndex} className="flex flex-shrink-0 border-r-2 border-gray-100" style={{ width: `${DAY_WIDTH}px` }}>
                            {timeSlots.map((_, hIndex) => (
                                <div key={hIndex} className="flex-1 border-r border-gray-50 border-dashed last:border-r-0"></div>
                            ))}
                        </div>
                    ))}
                 </div>

                 {/* Room Rows & Meetings */}
                 {rooms.map(room => (
                    <div key={room.id} className="h-24 border-b border-gray-100 relative group">
                        {/* Hover slots for creating meetings */}
                        <div className="absolute inset-0 flex">
                            {viewDates.map((d, dIndex) => (
                                <div key={dIndex} className="flex flex-shrink-0" style={{ width: `${DAY_WIDTH}px` }}>
                                    {timeSlots.map((h, hIndex) => (
                                        <div 
                                            key={hIndex} 
                                            className="flex-1 hover:bg-blue-50/50 cursor-pointer border-r border-transparent transition-colors group/slot relative"
                                            onClick={() => {
                                                const slotDate = new Date(d);
                                                slotDate.setHours(h, 0, 0, 0);
                                                onSlotClick(room.id, slotDate);
                                            }}
                                        >
                                            <div className="hidden group-hover/slot:flex items-center justify-center h-full opacity-0 group-hover/slot:opacity-100 transition-opacity">
                                                <Plus className="w-4 h-4 text-[#0078d4]" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>

                        {/* Meetings */}
                        {meetings
                            .filter(m => m.roomId === room.id && isMeetingVisible(m))
                            .map(meeting => {
                                const style = getMeetingStyle(meeting);
                                if (!style) return null;
                                return (
                                    <div
                                        key={meeting.id}
                                        className={`absolute top-2 bottom-2 rounded-md shadow-sm border border-black/5 px-2 py-1 text-xs overflow-hidden cursor-pointer hover:shadow-md hover:brightness-95 transition-all z-10 ${room.color}`}
                                        style={style}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onMeetingClick(meeting);
                                        }}
                                    >
                                        <div className="font-semibold text-gray-800 truncate leading-tight">{meeting.title}</div>
                                        <div className="text-gray-600 truncate text-[10px] mt-0.5">
                                            {new Date(meeting.startTime).toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'})} - {new Date(meeting.endTime).toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'})}
                                        </div>
                                        {/* Optional: Show organizer avatar if space permits */}
                                    </div>
                                );
                            })
                        }
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};