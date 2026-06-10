import { User, Room, Meeting } from './types';

// 預設使用者 (當資料庫為空時顯示)
export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Alex Chen',
    email: 'alex@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    role: 'Admin',
    department: 'Engineering',
    status: 'Available'
  },
  {
    id: 'u2',
    name: 'Sarah Wu',
    email: 'sarah@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    role: 'User',
    department: 'Design',
    status: 'Busy'
  },
  {
    id: 'u3',
    name: 'Mike Wang',
    email: 'mike@company.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    role: 'User',
    department: 'Marketing',
    status: 'Available'
  }
];

// 預設會議室 (當資料庫為空時顯示)
export const MOCK_ROOMS: Room[] = [
  {
    id: 'r1',
    name: '決策會議室 (A)',
    capacity: 10,
    features: ['Video Conf', 'Projector'],
    color: 'bg-blue-100 border-blue-300'
  },
  {
    id: 'r2',
    name: '創意發想室 (B)',
    capacity: 6,
    features: ['Whiteboard'],
    color: 'bg-green-100 border-green-300'
  },
  {
    id: 'r3',
    name: '焦點小組 (C)',
    capacity: 4,
    features: ['Soundproof'],
    color: 'bg-purple-100 border-purple-300'
  },
  {
    id: 'r4',
    name: '大型演講廳 (D)',
    capacity: 30,
    features: ['Projector', 'Mic', 'Catering'],
    color: 'bg-orange-100 border-orange-300'
  }
];

// 預設會議 (為了行事曆不要看起來全空)
const today = new Date();
today.setHours(10, 0, 0, 0);

const tomorrow = new Date(today);
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(14, 0, 0, 0);

export const INITIAL_MEETINGS: Meeting[] = [
  {
    id: 'm1',
    title: '產品週會',
    description: '討論下季度的產品路線圖',
    roomId: 'r1',
    organizerId: 'u1',
    startTime: new Date(today),
    endTime: new Date(today.getTime() + 60 * 60 * 1000), // 1小時後
    attendees: ['u1', 'u2', 'u3']
  },
  {
    id: 'm2',
    title: '設計評審',
    description: 'Review 新版首頁 UI',
    roomId: 'r2',
    organizerId: 'u2',
    startTime: new Date(tomorrow),
    endTime: new Date(tomorrow.getTime() + 90 * 60 * 1000), // 1.5小時後
    attendees: ['u1', 'u2']
  }
];