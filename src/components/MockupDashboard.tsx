import React from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Coffee,
  DoorOpen,
  MonitorUp,
  Search,
  Sparkles,
  Users,
  Video
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { INITIAL_MEETINGS, MOCK_ROOMS, MOCK_USERS } from '../constants';

const hours = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];

const todayMeetings = [
  {
    title: '產品週會',
    room: '決策會議室 (A)',
    time: '10:00 - 11:00',
    owner: 'Alex Chen',
    color: 'bg-blue-600',
    width: 'w-[160px]',
    offset: 'left-[124px]'
  },
  {
    title: '營運月報',
    room: '大型演講廳 (D)',
    time: '11:30 - 12:30',
    owner: 'Mike Wang',
    color: 'bg-cyan-600',
    width: 'w-[160px]',
    offset: 'left-[304px]'
  },
  {
    title: '設計評審',
    room: '創意發想室 (B)',
    time: '14:00 - 15:30',
    owner: 'Sarah Wu',
    color: 'bg-emerald-600',
    width: 'w-[240px]',
    offset: 'left-[604px]'
  }
];

const roomRows = [
  { ...MOCK_ROOMS[0], status: '使用中', icon: Video, utilization: '78%' },
  { ...MOCK_ROOMS[1], status: '即將空出', icon: MonitorUp, utilization: '62%' },
  { ...MOCK_ROOMS[2], status: '可預約', icon: Coffee, utilization: '35%' },
  { ...MOCK_ROOMS[3], status: '15:00 後可用', icon: DoorOpen, utilization: '84%' }
];

const statCards: Array<{ label: string; value: string; icon: LucideIcon }> = [
  { label: '房間使用率', value: '74%', icon: Activity },
  { label: '今日會議', value: '18', icon: CalendarDays },
  { label: '可用房間', value: '3', icon: Building2 },
  { label: '參與人次', value: '64', icon: Users }
];

export const MockupDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0078d4] text-white shadow-sm">
              <CalendarDays className="h-5 w-5" />
            </div>
            <div>
              <div className="text-base font-semibold leading-tight">SmartLook Scheduler</div>
              <div className="text-xs text-slate-500">Enterprise meeting room command center</div>
            </div>
          </div>

          <div className="hidden w-full max-w-md items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
            <Search className="mr-2 h-4 w-4 text-slate-400" />
            <span className="text-sm text-slate-500">搜尋會議、房間、同事...</span>
          </div>

          <div className="flex items-center gap-3">
            <button className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-sm">
              <Bell className="h-5 w-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 shadow-sm">
              <img className="h-8 w-8 rounded-md" src={MOCK_USERS[0].avatar} alt="Alex Chen" />
              <div className="hidden text-sm sm:block">
                <div className="font-medium">{MOCK_USERS[0].name}</div>
                <div className="text-xs text-slate-500">Admin</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-5 px-5 py-5 lg:grid-cols-[260px_1fr_320px]">
        <aside className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">今日概況</h2>
              <span className="rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-[#0078d4]">Live</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {statCards.map(({ label, value, icon: Icon }) => (
                <div key={label} className="rounded-lg bg-slate-50 p-3">
                  <Icon className="mb-3 h-4 w-4 text-[#0078d4]" />
                  <div className="text-xl font-semibold">{value}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0078d4]" />
              <h2 className="font-semibold">AI 建議</h2>
            </div>
            <p className="text-sm leading-6 text-slate-600">
              14:00 的設計評審可改到焦點小組 (C)，釋放創意發想室給 6 人以上團隊。
            </p>
            <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#0078d4] px-3 py-2 text-sm font-medium text-white shadow-sm">
              套用建議 <ArrowRight className="h-4 w-4" />
            </button>
          </section>
        </aside>

        <section className="min-w-0 rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
            <div>
              <h1 className="text-2xl font-semibold">會議室排程總覽</h1>
              <p className="mt-1 text-sm text-slate-500">2026/06/10, Wednesday · Taipei Office</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700">週視圖</button>
              <button className="rounded-lg bg-[#0078d4] px-3 py-2 text-sm font-medium text-white shadow-sm">新增預約</button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[920px]">
              <div className="grid grid-cols-[180px_1fr] border-b border-slate-200 bg-slate-50">
                <div className="border-r border-slate-200 p-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Rooms</div>
                <div className="grid grid-cols-8">
                  {hours.map((hour) => (
                    <div key={hour} className="border-r border-slate-200 p-4 text-center text-xs font-medium text-slate-500 last:border-r-0">
                      {hour}
                    </div>
                  ))}
                </div>
              </div>

              {roomRows.map((room, index) => {
                const Icon = room.icon;
                const meeting = todayMeetings[index - 1];
                return (
                  <div key={room.id} className="grid min-h-24 grid-cols-[180px_1fr] border-b border-slate-100 last:border-b-0">
                    <div className="flex items-center gap-3 border-r border-slate-200 p-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#0078d4]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium">{room.name}</div>
                        <div className="text-xs text-slate-500">{room.capacity} seats · {room.status}</div>
                      </div>
                    </div>
                    <div className="relative grid grid-cols-8">
                      {hours.map((hour) => (
                        <div key={hour} className="border-r border-dashed border-slate-100 last:border-r-0" />
                      ))}
                      {meeting && (
                        <div className={`absolute top-4 ${meeting.offset} ${meeting.width} rounded-lg ${meeting.color} p-3 text-white shadow-lg`}>
                          <div className="truncate text-sm font-semibold">{meeting.title}</div>
                          <div className="mt-1 flex items-center gap-1 text-xs text-white/80">
                            <Clock3 className="h-3 w-3" /> {meeting.time}
                          </div>
                          <div className="mt-2 text-xs text-white/80">{meeting.owner}</div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-4 font-semibold">房間健康度</h2>
            <div className="space-y-4">
              {roomRows.map((room) => (
                <div key={room.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{room.name}</span>
                    <span className="text-slate-500">{room.utilization}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-[#0078d4]" style={{ width: room.utilization }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="mb-4 font-semibold">近期會議</h2>
            <div className="space-y-3">
              {INITIAL_MEETINGS.map((meeting) => (
                <div key={meeting.id} className="flex gap-3 rounded-lg bg-slate-50 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <div className="text-sm font-medium">{meeting.title}</div>
                    <div className="mt-1 text-xs text-slate-500">{meeting.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </main>
    </div>
  );
};
