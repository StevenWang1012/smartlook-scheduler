import React, { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth"; // 修正：加入 GoogleAuthProvider
import { auth, googleProvider } from "../firebaseConfig";

interface LoginProps {
  onLogin: (email: string) => void;
}

export const Login: React.FC<LoginProps> = () => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleLogin = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
          // 呼叫 Firebase Google 登入視窗
          const result = await signInWithPopup(auth, googleProvider);
          
          // --- 關鍵新增：取得 Google Access Token ---
          // 這是為了後續能自動呼叫 Google Calendar API
          const credential = GoogleAuthProvider.credentialFromResult(result);
          const token = credential?.accessToken;
          
          if (token) {
              // 將 Token 暫存於 Session (瀏覽器關閉即消失，兼顧安全與便利)
              sessionStorage.setItem('googleAccessToken', token);
          }
          // ----------------------------------------

          // 登入成功後，App.tsx 的監聽器會自動處理跳轉，這裡不需做額外動作
      } catch (error: any) {
          console.error("Login failed", error);
          
          // --- 關鍵修改：將錯誤代碼轉譯為中文並顯示 ---
          let msg = `錯誤代碼: ${error.code}\n原始訊息: ${error.message}`;
          
          if (error.code === 'auth/popup-blocked') {
              msg = "瀏覽器攔截了登入視窗。請檢查網址列右側是否有「攔截圖示」，並設定為「允許顯示彈出視窗」。";
          } else if (error.code === 'auth/operation-not-allowed') {
              msg = "Google 登入功能尚未啟用。請至 Firebase Console > Authentication > Sign-in method 將 Google 設定為「啟用 (Enabled)」。";
          } else if (error.code === 'auth/unauthorized-domain') {
              msg = "網域未授權。請至 Firebase Console > Authentication > Settings > Authorized domains 新增 'localhost'。";
          } else if (error.code === 'auth/popup-closed-by-user') {
              msg = "您關閉了登入視窗，取消登入。";
          } else if (error.code === 'auth/cancelled-popup-request') {
              msg = "另一個登入視窗已開啟，請關閉後重試。";
          }
          
          setErrorMsg(msg);
          setLoading(false);
      }
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-[#0078d4] transform -skew-y-2 origin-top-left -z-0"></div>
      
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md p-10 flex flex-col items-center z-10 animate-in fade-in zoom-in-95 duration-300">
        
        {/* Logo / Icon */}
        <div className="mb-8 p-4 bg-blue-50 rounded-full shadow-inner">
           <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-10 h-10 block">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          </svg>
        </div>
        
        <h1 className="text-2xl font-semibold text-gray-800 mb-2">SmartLook Scheduler</h1>
        <p className="text-gray-500 mb-8 text-center text-sm">Sign in to manage rooms and meetings</p>

        {loading ? (
             <div className="flex flex-col items-center my-8">
                 <svg className="animate-spin h-8 w-8 text-[#0078d4] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span className="text-gray-500 text-sm animate-pulse">正在連線至 Google...</span>
             </div>
        ) : (
            <div className="w-full space-y-4">
                {/* 錯誤訊息顯示區塊 */}
                {errorMsg && (
                    <div className="p-4 bg-red-50 text-red-700 text-sm rounded-md border border-red-200 text-left shadow-sm">
                        <div className="font-bold mb-1 flex items-center gap-2">
                            ⚠️ 登入發生錯誤
                        </div>
                        <div className="whitespace-pre-wrap font-mono text-xs opacity-90">{errorMsg}</div>
                    </div>
                )}
                
                <button
                    onClick={handleGoogleLogin}
                    className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-3 px-4 rounded transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md active:scale-[0.98]"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z" />
                        <path fill="#EA4335" d="M12 4.36c1.61 0 3.06.56 4.23 1.68l3.18-3.18C17.45 1.09 14.97 0 12 0 7.7 0 3.99 2.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                    </svg>
                    <span>使用 Google 帳號登入</span>
                </button>
                
                <div className="relative py-2">
                    <div className="relative flex justify-center text-xs uppercase">
                         <span className="bg-[#f0f2f5] px-2 text-gray-400">Enterprise SSO coming soon</span>
                    </div>
                </div>
            </div>
        )}
      </div>

      <div className="absolute bottom-4 text-xs text-gray-500">
          © 2024 SmartLook Scheduler. Enterprise Edition.
      </div>
    </div>
  );
};