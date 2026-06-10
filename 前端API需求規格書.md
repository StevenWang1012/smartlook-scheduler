SmartLook Scheduler - 前端 API 需求規格

概述

前端目前使用 localStorage 模擬資料。遷移至 AWS 後，前端將移除所有模擬邏輯，改為呼叫以下 API endpoints。

1. 認證 (Authentication)

AWS 建議方案: 後端可整合 AWS Cognito，前端改用 Amplify SDK 或標準 Bearer Token。

Header: 所有請求需帶上 Authorization: Bearer <token>

2. 使用者 (Users)

取得當前使用者資訊

GET /api/v1/users/me

Response:

{
  "id": "u1",
  "name": "Alex Johnson",
  "email": "alex.j@company.com",
  "avatar": "https://url-to-image",
  "role": "Admin", // 'Admin' | 'User'
  "department": "Product"
}


搜尋使用者 (用於邀請與會者)

GET /api/v1/users?q=keyword

Response: User[]

3. 會議室 (Rooms)

取得所有會議室

GET /api/v1/rooms

Response:

[
  {
    "id": "r1",
    "name": "Conference A (Zeus)",
    "capacity": 12,
    "features": ["Video Conf", "Projector"],
    "color": "bg-blue-100 border-blue-300" // 前端需要的色碼樣式字串
  }
]


4. 會議 (Meetings)

取得會議列表 (支援時間範圍篩選)

GET /api/v1/meetings?start=2024-01-01&end=2024-01-07

Response:

[
  {
    "id": "m1",
    "title": "Weekly Sync",
    "description": "...",
    "roomId": "r1",
    "organizerId": "u1",
    "startTime": "2024-01-05T09:30:00Z", // ISO 8601
    "endTime": "2024-01-05T10:30:00Z",
    "attendees": ["u1", "u2"] // User IDs
  }
]


預約會議

POST /api/v1/meetings

Body:

{
  "title": "Project Kickoff",
  "roomId": "r1",
  "startTime": "2024-01-05T14:00:00Z",
  "endTime": "2024-01-05T15:00:00Z",
  "attendees": ["u2", "u3"]
}


刪除會議

DELETE /api/v1/meetings/{id}

環境變數需求 (前端)

部署時請注入以下環境變數：

VITE_API_BASE_URL: 後端 API 的根路徑 (例如 https://api.dev.smartlook.com)