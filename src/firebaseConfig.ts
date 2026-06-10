import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDE8EYGvR-B8gGK4PkWf0wWdAXtkSI6tss",
  authDomain: "smartlook-scheduler.firebaseapp.com",
  projectId: "smartlook-scheduler",
  storageBucket: "smartlook-scheduler.firebasestorage.app",
  messagingSenderId: "430359004888",
  appId: "1:430359004888:web:5aa772a3bf35fb7828b9ad",
  measurementId: "G-V2DWFYJQ32"
};

const app = initializeApp(firebaseConfig);

// 1. 初始化 Auth
export const auth = getAuth(app);

// 2. 初始化 Database (Firestore)
export const db = getFirestore(app);

// 3. 設定 Google 登入提供者
export const googleProvider = new GoogleAuthProvider();

// ★★★ 關鍵修正：新增 Google Calendar API 權限範圍 ★★★
// 這行會讓使用者登入時，跳出「SmartLook Scheduler 想要存取您的 Google 日曆」的請求
googleProvider.addScope('https://www.googleapis.com/auth/calendar.events');