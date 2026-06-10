import React, { useState, useMemo, useEffect } from 'react';
import { onAuthStateChanged, signOut } from "firebase/auth";
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc, 
  setDoc, 
  getDoc, 
  query, 
  Timestamp,
  writeBatch,
  updateDoc
} from "firebase/firestore";
import { X } from 'lucide-react';
import { auth, db } from "./firebaseConfig"; 
import { Layout } from './components/Layout';
import { CalendarView } from './components/CalendarView';
import { PeopleManager } from './components/PeopleManager';
import { RoomManager } from './components/RoomManager';
import { MeetingModal } from './components/MeetingModal';
import { MeetingDetailsModal } from './components/MeetingDetailsModal';
import { Login } from './components/Login';
import { MockupDashboard } from './components/MockupDashboard';
import { MOCK_ROOMS, MOCK_USERS, INITIAL_MEETINGS } from './constants';
import { User, Meeting, ViewMode, Room } from './types';

const SHOW_MOCKUP = import.meta.env.VITE_SHOW_MOCKUP !== 'false';

// --- 設定管理員白名單 ---
const ADMIN_EMAILS = [
    "stevenwang@jjc.global",
    "admin@xinluck.com"
];

// --- 設定允許登入的公司網域 ---
const ALLOWED_DOMAINS = [
    "jjc.global",
    "xinluck.com"
];

// --- 改良版置中通知 (Centered Toast) ---
const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
        <div className="bg-slate-900/95 backdrop-blur-sm text-white px-8 py-5 rounded-xl shadow-2xl flex items-center gap-5 animate-in zoom-in-95 fade-in duration-200 pointer-events-auto max-w-md mx-4 border border-white/10">
            <span className="text-base font-medium flex-1 leading-relaxed">{message}</span>
            <button 
                onClick={onClose} 
                className="text-white/50 hover:text-white transition-colors p-1 bg-white/10 rounded-full hover:bg-white/20"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
    </div>
);

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewMode>('calendar');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true); 
  
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ roomId: string, time: Date } | null>(null);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string | null>(null);

  // --- 資料狀態 ---
  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  // 1. 監聽使用者列表
  useEffect(() => {
    const q = query(collection(db, "users"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData: User[] = [];
      snapshot.forEach((doc) => {
        usersData.push({ ...doc.data(), id: doc.id } as User);
      });
      if (usersData.length === 0) {
        setUsers(MOCK_USERS); 
      } else {
        setUsers(usersData);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. 監聽會議室列表
  useEffect(() => {
    const q = query(collection(db, "rooms"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const roomsData: Room[] = [];
      snapshot.forEach((doc) => {
        roomsData.push({ ...doc.data(), id: doc.id } as Room);
      });
      if (roomsData.length === 0) {
        setRooms(MOCK_ROOMS); 
      } else {
        setRooms(roomsData);
      }
    });
    return () => unsubscribe();
  }, []);

  // 3. 監聽會議列表
  useEffect(() => {
    const q = query(collection(db, "meetings"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const meetingsData: Meeting[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        meetingsData.push({
          ...data,
          id: doc.id,
          startTime: (data.startTime as Timestamp).toDate(),
          endTime: (data.endTime as Timestamp).toDate()
        } as Meeting);
      });
      setMeetings(meetingsData);
    });
    return () => unsubscribe();
  }, []);

  const isAdmin = (user: User | null) => user?.role === 'Admin';

  // --- Google Calendar Sync ---
  const syncToGoogleCalendar = async (meeting: Omit<Meeting, 'id'>) => {
    const accessToken = sessionStorage.getItem('googleAccessToken');
    if (!accessToken) {
        showToast('⚠️ 無法同步：請重新登入以獲取 Google 權限');
        return;
    }

    const roomName = rooms.find(r => r.id === meeting.roomId)?.name || 'Meeting Room';
    
    // 轉換參與者名單為 API 格式
    const attendees = users
        .filter(u => meeting.attendees.includes(u.id))
        .map(u => ({ email: u.email }));

    const event = {
        'summary': meeting.title,
        'location': roomName,
        'description': meeting.description,
        'start': {
            'dateTime': meeting.startTime.toISOString(),
            'timeZone': Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        'end': {
            'dateTime': meeting.endTime.toISOString(),
            'timeZone': Intl.DateTimeFormat().resolvedOptions().timeZone
        },
        'attendees': attendees,
        'reminders': {
            'useDefault': false,
            'overrides': [
                {'method': 'email', 'minutes': 24 * 60},
                {'method': 'popup', 'minutes': 10}
            ]
        }
    };

    try {
        const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(event)
        });

        if (response.ok) {
            showToast('✅ 已成功同步至 Google 日曆');
        } else {
            const err = await response.json();
            console.error('Google Calendar API Error:', err);
            showToast(`⚠️ 同步失敗，請檢查 Google Calendar API 是否啟用`);
        }
    } catch (e) {
        console.error("Network error during sync", e);
        showToast('❌ 同步連線失敗');
    }
  };

  // --- Auth & Sync ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (firebaseUser) {
            const email = firebaseUser.email || "";
            const domain = email.split('@')[1];
            
            if (!ALLOWED_DOMAINS.includes(domain)) {
                alert(`登入失敗：本系統僅限公司內部人員使用。\n\n允許的網域：\n${ALLOWED_DOMAINS.join('\n')}`);
                await signOut(auth);
                setIsAuthenticated(false);
                setCurrentUser(null);
                setIsInitializing(false);
                return;
            }

            const displayName = firebaseUser.displayName || email.split('@')[0];
            const photoURL = firebaseUser.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`;
            const determineRole = ADMIN_EMAILS.includes(email) ? 'Admin' : 'User';

            const userRef = doc(db, "users", firebaseUser.uid);
            let finalUserData: User;

            try {
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    const existingData = userSnap.data() as User;
                    const newRole = (existingData.role !== determineRole && determineRole === 'Admin') ? 'Admin' : existingData.role;
                    finalUserData = {
                        ...existingData,
                        name: displayName,
                        email: email,
                        avatar: photoURL,
                        role: newRole 
                    };
                } else {
                    finalUserData = {
                        id: firebaseUser.uid,
                        name: displayName,
                        email: email,
                        avatar: photoURL,
                        role: determineRole as 'Admin' | 'User',
                        department: 'Staff',
                        status: 'Available'
                    };
                }
                await setDoc(userRef, finalUserData, { merge: true });
                setCurrentUser(finalUserData);
            } catch (e) {
                console.error("Error syncing user:", e);
                setCurrentUser({
                    id: firebaseUser.uid,
                    name: displayName,
                    email: email,
                    avatar: photoURL,
                    role: determineRole as 'Admin' | 'User',
                    department: 'Staff',
                    status: 'Available'
                });
            }
            setIsAuthenticated(true);
        } else {
            setIsAuthenticated(false);
            setCurrentUser(null);
        }
        setIsInitializing(false);
    });
    return () => unsubscribe();
  }, []); 

  const filteredMeetings = useMemo(() => {
    if (!searchQuery) return meetings;
    const lowerQ = searchQuery.toLowerCase();
    return meetings.filter(m => 
      m.title.toLowerCase().includes(lowerQ) || 
      m.description?.toLowerCase().includes(lowerQ)
    );
  }, [meetings, searchQuery]);

  const selectedMeeting = useMemo(() => 
    meetings.find(m => m.id === selectedMeetingId), 
  [meetings, selectedMeetingId]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleLogout = async () => {
    await signOut(auth);
    sessionStorage.removeItem('googleAccessToken'); // 登出時清除 Token
  };

  const handleSlotClick = (roomId: string, time: Date) => {
    setSelectedSlot({ roomId, time });
    setIsBookingModalOpen(true);
  };

  const handleMeetingClick = (meeting: Meeting) => {
    setSelectedMeetingId(meeting.id);
  };

  const checkMeetingOverlap = (newMeeting: Omit<Meeting, 'id'>): boolean => {
    return meetings.some(existing => {
      if (existing.roomId !== newMeeting.roomId) return false;
      const existingStart = existing.startTime.getTime();
      const existingEnd = existing.endTime.getTime();
      const newStart = newMeeting.startTime.getTime();
      const newEnd = newMeeting.endTime.getTime();
      return existingStart < newEnd && existingEnd > newStart;
    });
  };

  // --- CRUD 操作 ---

  const handleSaveMeeting = async (
    baseMeetingData: Omit<Meeting, 'id'>, 
    options: { recurrence: 'none' | 'daily' | 'weekly' | 'monthly', syncToGoogle: boolean }
  ) => {
    
    // 1. 計算循環會議
    const meetingsToCreate: Omit<Meeting, 'id'>[] = [];
    const baseStart = baseMeetingData.startTime;
    const baseEnd = baseMeetingData.endTime;
    const durationMs = baseEnd.getTime() - baseStart.getTime();

    let iterations = 1;
    if (options.recurrence === 'daily') iterations = 5;
    if (options.recurrence === 'weekly') iterations = 4;
    if (options.recurrence === 'monthly') iterations = 3;

    for (let i = 0; i < iterations; i++) {
        const nextStart = new Date(baseStart);
        
        if (options.recurrence === 'daily') nextStart.setDate(baseStart.getDate() + i);
        if (options.recurrence === 'weekly') nextStart.setDate(baseStart.getDate() + (i * 7));
        if (options.recurrence === 'monthly') nextStart.setMonth(baseStart.getMonth() + i);

        const nextEnd = new Date(nextStart.getTime() + durationMs);

        meetingsToCreate.push({
            ...baseMeetingData,
            title: i > 0 ? `${baseMeetingData.title} (${i + 1})` : baseMeetingData.title,
            startTime: nextStart,
            endTime: nextEnd
        });
    }

    // 2. 衝突檢查
    const conflicts = meetingsToCreate.filter(m => checkMeetingOverlap(m));
    if (conflicts.length > 0) {
        alert(`預約失敗！\n\n循環會議中有 ${conflicts.length} 場衝突。\n首場衝突：${conflicts[0].startTime.toLocaleString()}`);
        return;
    }

    // 3. 寫入 Firestore & Google Calendar
    try {
        const batch = writeBatch(db);
        const meetingCollection = collection(db, "meetings");

        // 使用 Promise.all 同時處理 Google 同步
        const syncPromises: Promise<void>[] = [];

        meetingsToCreate.forEach(m => {
            const newDocRef = doc(meetingCollection);
            batch.set(newDocRef, {
                ...m,
                startTime: Timestamp.fromDate(m.startTime),
                endTime: Timestamp.fromDate(m.endTime)
            });

            if (options.syncToGoogle) {
                syncPromises.push(syncToGoogleCalendar(m));
            }
        });

        await batch.commit(); // 寫入 DB
        await Promise.all(syncPromises); // 等待 Google 同步完成
        
        setIsBookingModalOpen(false);
        setSelectedSlot(null);
        showToast(iterations > 1 ? `🎉 成功預約 ${iterations} 場會議！` : '🎉 會議預約成功！');

    } catch (e) {
        console.error("Error batch adding meetings: ", e);
        showToast('❌ 預約過程發生錯誤');
    }
  };

  const handleDeleteMeeting = async (meetingId: string) => {
    const meetingToDelete = meetings.find(m => m.id === meetingId);
    if (!meetingToDelete) return;

    const isOrganizer = meetingToDelete.organizerId === currentUser?.id;
    if (!isAdmin(currentUser) && !isOrganizer) {
        showToast("⚠️ 權限不足：您只能取消自己預約的會議");
        return;
    }

    if (confirm('確定要取消此會議嗎？')) {
        try {
            await deleteDoc(doc(db, "meetings", meetingId));
            setSelectedMeetingId(null);
            showToast('✅ 會議已取消');
        } catch (e) {
            console.error("Error deleting meeting: ", e);
            showToast('❌ 刪除失敗');
        }
    }
  };

  // --- CRUD 操作 (會議室) ---
  const handleUpdateRoom = async (id: string, roomData: Partial<Room>) => {
    if (!isAdmin(currentUser)) {
        showToast("⚠️ 權限不足：只有管理員能編輯會議室");
        return;
    }
    try {
        await setDoc(doc(db, "rooms", id), roomData, { merge: true });
        showToast(`✅ 會議室已更新`);
    } catch (e) {
        console.error("Error updating room: ", e);
        showToast('❌ 更新失敗');
    }
  };

  const handleAddRoom = async (roomData: Omit<Room, 'id'>) => {
    if (!isAdmin(currentUser)) {
        showToast("⚠️ 權限不足：只有管理員能新增會議室");
        return;
    }
    try {
        await addDoc(collection(db, "rooms"), roomData);
        showToast(`✅ 會議室 "${roomData.name}" 已建立`);
    } catch (e) {
        showToast('❌ 建立失敗');
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!isAdmin(currentUser)) {
        showToast("⚠️ 權限不足：只有管理員能刪除會議室");
        return;
    }
    if (confirm('確定要刪除此會議室嗎？注意：這不會自動刪除該會議室的歷史會議記錄。')) {
        try {
            await deleteDoc(doc(db, "rooms", roomId));
            showToast('✅ 會議室已刪除');
        } catch (e) {
            showToast('❌ 刪除失敗');
        }
    }
  };

  // --- CRUD 操作 (人員) ---
  const handleAddUser = async (userData: Omit<User, 'id'>) => {
    if (!isAdmin(currentUser)) {
        showToast("⚠️ 權限不足：只有管理員能新增成員");
        return;
    }
    try {
        await addDoc(collection(db, "users"), userData);
        showToast(`✅ 成員 "${userData.name}" 已建立`);
    } catch (e) {
        console.error("Error adding user:", e);
        showToast('❌ 建立失敗');
    }
  };

  const handleUpdateUser = async (id: string, userData: Partial<User>) => {
    if (!isAdmin(currentUser)) {
        showToast("⚠️ 權限不足：只有管理員能編輯成員資料");
        return;
    }
    try {
        await setDoc(doc(db, "users", id), userData, { merge: true });
        showToast(`✅ 成員資料已更新`);
    } catch (e) {
        console.error("Error updating user:", e);
        showToast('❌ 更新失敗');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!isAdmin(currentUser)) {
        showToast("⚠️ 權限不足：只有管理員能刪除成員");
        return;
    }
    if (confirm('確定要刪除此成員嗎？此操作無法復原。')) {
        try {
            await deleteDoc(doc(db, "users", id));
            showToast('✅ 成員已刪除');
        } catch (e) {
            console.error("Error deleting user:", e);
            showToast('❌ 刪除失敗');
        }
    }
  };

  const handlePeopleAction = (action: string, target: string) => {
    if (action.includes('Management') && !isAdmin(currentUser)) {
        showToast("⚠️ 權限不足：只有管理員能管理人員");
        return;
    }
    showToast(`${action} ${target}...`);
  };

  const renderContent = () => {
      switch (currentView) {
          case 'rooms':
              return <RoomManager 
                rooms={rooms.length ? rooms : MOCK_ROOMS} 
                onAddRoom={handleAddRoom} 
                onUpdateRoom={handleUpdateRoom} 
                onDeleteRoom={handleDeleteRoom} 
              />;
          case 'people':
              return <PeopleManager 
                users={users.length ? users : MOCK_USERS} 
                onAddUser={handleAddUser}
                onUpdateUser={handleUpdateUser}
                onDeleteUser={handleDeleteUser}
              />;
          case 'calendar':
          default:
              return (
                <CalendarView 
                    rooms={rooms.length ? rooms : MOCK_ROOMS} 
                    meetings={filteredMeetings} 
                    onSlotClick={handleSlotClick}
                    onMeetingClick={handleMeetingClick}
                />
              );
      }
  };

  if (SHOW_MOCKUP) {
    return <MockupDashboard />;
  }

  if (isInitializing) {
      return (
          <div className="h-screen flex items-center justify-center bg-[#f0f2f5]">
              <div className="flex flex-col items-center gap-4">
                 <svg className="animate-spin h-8 w-8 text-[#0078d4]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <div className="text-gray-500 font-medium">Connecting to Cloud Database...</div>
              </div>
          </div>
      );
  }

  if (!isAuthenticated) {
    return <Login onLogin={() => {}} />;
  }

  return (
    <Layout 
      currentUser={currentUser} 
      currentView={currentView} 
      onNavigate={setCurrentView}
      onLogout={handleLogout}
      onSearch={setSearchQuery}
      onNotImplemented={(feature) => showToast(`${feature} 功能開發中！`)}
    >
      {renderContent()}

      {currentUser && (
        <MeetingModal 
          isOpen={isBookingModalOpen}
          onClose={() => { setIsBookingModalOpen(false); setSelectedSlot(null); }}
          onSave={handleSaveMeeting}
          rooms={rooms.length ? rooms : MOCK_ROOMS}
          users={users} 
          currentUser={currentUser}
          initialStartTime={selectedSlot?.time}
          initialRoomId={selectedSlot?.roomId}
          meetings={meetings} // ★★★ 關鍵新增：將所有會議傳遞給 Modal 以計算忙碌時段 ★★★
        />
      )}

      {selectedMeeting && (
          <MeetingDetailsModal 
            meeting={selectedMeeting}
            room={rooms.find(r => r.id === selectedMeeting.roomId) || MOCK_ROOMS.find(r => r.id === selectedMeeting.roomId)}
            organizer={users.find(u => u.id === selectedMeeting.organizerId)}
            attendees={users.filter(u => selectedMeeting.attendees.includes(u.id))}
            onClose={() => setSelectedMeetingId(null)}
            onDelete={handleDeleteMeeting}
          />
      )}

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </Layout>
  );
};

export default App;
