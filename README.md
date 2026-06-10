SmartLook Scheduler (Enterprise Edition)

這是一個基於 React + Vite + TypeScript 開發的企業級會議室預約系統前端原型。
目前整合了 Firebase Authentication 進行身份驗證，並使用 LocalStorage 模擬資料庫操作。

🚀 功能特色

Google SSO 登入：串接 Firebase Auth。

權限控管 (RBAC)：區分 Admin (管理員) 與 User (一般員工)。

行事曆視圖：直覺的時間軸預約介面。

資料保存：暫存於瀏覽器 LocalStorage，重整不丟失。

RWD 設計：支援桌面與平板操作。

🛠️ 技術堆疊

Framework: React 18, Vite

Language: TypeScript

Styling: Tailwind CSS

Auth: Firebase Authentication (Google Provider)

Icons: Lucide React

🏁 快速開始 (For Developers)

1. 安裝依賴

npm install


2. 環境變數設定

請參考 src/firebaseConfig.ts 確保 Firebase 設定正確。
若需整合 Gemini AI 功能，請在根目錄建立 .env.local 並填入：

GEMINI_API_KEY=your_api_key_here


3. 啟動開發伺服器

npm run dev


🔐 權限管理說明

目前的權限邏輯位於 src/App.tsx 中的 ADMIN_EMAILS 常數。
請將您的 Email 加入白名單以取得管理員權限：

// src/App.tsx
const ADMIN_EMAILS = [
    "your.email@company.com", // <--- 修改這裡
    "admin@company.com"
];


Admin: 可新增/刪除會議室、管理所有會議。

User: 僅能預約會議、取消自己的會議。

📂 專案結構

src/
├── components/      # UI 組件 (Login, Calendar, Modals...)
├── services/        # 外部服務 (Gemini AI)
├── App.tsx          # 主程式邏輯 (Auth監聽, LocalStorage同步)
├── firebaseConfig.ts # Firebase 設定檔
├── types.ts         # TypeScript 型別定義
└── constants.ts     # 預設 Mock Data


📝 給後端開發人員的交接事項

資料遷移：目前的 CRUD 操作皆在 App.tsx 中透過 State + LocalStorage 實作。請參考 API_SPEC.md (如有提供) 將其替換為 API 呼叫。

認證整合：目前前端使用 Firebase Token。若後端使用 AWS Cognito，需替換 src/firebaseConfig.ts 及 App.tsx 中的 onAuthStateChanged 邏輯。

部署：專案包含 Dockerfile 與 nginx.conf，可直接部署至 AWS ECS/EKS。