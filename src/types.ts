export type UserRole = 'Admin' | 'User';
export type UserStatus = 'Available' | 'Busy' | 'Offline';
export type ViewMode = 'calendar' | 'rooms' | 'people';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  department: string;
  status: UserStatus;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  features: string[]; // e.g., ['Projector', 'Whiteboard']
  color: string;      // e.g., 'bg-blue-100 border-blue-300'
}

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  roomId: string;
  organizerId: string;
  startTime: Date;
  endTime: Date;
  attendees: string[]; // Array of User IDs
}