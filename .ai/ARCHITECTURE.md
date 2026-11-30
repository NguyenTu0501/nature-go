# ARCHITECTURE — Kiến Trúc Kỹ Thuật Nature GO

## 1. Bảng Cấu Hình Công Nghệ
| Hạng mục | Lựa chọn | Ghi chú triển khai |
|---|---|---|
| **Frontend** | React + TypeScript + Vite | SPA, mobile-first responsive, Tailwind CSS + animation nhẹ |
| **Backend** | Node.js + Express + TypeScript | RESTful API, chạy trực tiếp bằng Node runtime |
| **Architecture** | Modular Monolith | Chia module theo domain (`auth`, `reports`, `campaigns`, `outcomes`, `admin`, `uploads`) |
| **API** | REST API | JSON chuẩn hóa (`{ success, data, message, meta }`) |
| **Validation** | Zod | Dùng validate request body/query/params ở Backend (và có thể tái sử dụng schema ở FE) |
| **Frontend routing** | React Router (`react-router-dom`) | Có `ProtectedRoute` cho `User` và `AdminRoute` cho `Admin` |
| **Server state** | TanStack Query (`@tanstack/react-query`) | Quản lý cache, loading/error states, invalidate sau mutation |
| **Logging** | Pino (`pino` + `pino-http`) | Structured JSON logs cho request & error |
| **Testing** | Vitest + Supertest | Unit test & integration test cho API endpoints trọng yếu |
| **Platform** | SynapseOne PaaS | Deploy trực tiếp source code, dùng Managed DB & Storage của SynapseOne |
| **Package manager** | `npm` | Sử dụng `package-lock.json` chuẩn |
| **Container** | **Không sử dụng Docker** | Build & chạy trực tiếp qua script `npm run build` & `npm start` |

## 2. Nguyên Tắc Thiết Kế Hệ Thống
1. **Một frontend**: Single Page Application duy nhất phục vụ cả Guest, User và Admin (phân tách bằng layout & route guard).
2. **Một backend**: Một Express server duy nhất xử lý toàn bộ nghiệp vụ và API.
3. **Một database**: Một cơ sở dữ liệu quan hệ duy nhất (PostgreSQL hoặc MySQL trên SynapseOne PaaS, quản lý qua Prisma ORM).
4. **Một hệ thống authentication**: JWT Bearer Token thống nhất cho cả User và Admin (phân biệt qua trường `role`: `USER` | `ADMIN`).
5. **Một luồng nghiệp vụ xuyên suốt**: Report -> Admin Approve -> Campaign -> Participation -> Outcome -> Admin Verify -> Report Resolved.
6. **Không triển khai Microservices**.
7. **Không Redis, Message Queue hoặc WebSocket ở MVP**.

## 3. Cấu Trúc Thư Mục Đề Xuất
```text
nature-go/
├── AGENTS.md
├── .ai/                        # Tài liệu điều phối AI Agents
├── docs/                       # Tài liệu kỹ thuật & API Contract dùng chung
│   ├── API.md
│   ├── DATABASE.md
│   └── SYNAPSEONE_API.md
├── frontend/                   # React + TypeScript + Vite
│   ├── src/
│   │   ├── api/                # Axios/Fetch client & TanStack Query hooks
│   │   ├── components/         # UI components dùng chung (Navbar, Map, Cards, Modals)
│   │   ├── features/           # Auth, Reports, Campaigns, Profile, Admin
│   │   ├── layouts/            # MainLayout, AdminLayout
│   │   ├── pages/              # 10 trang giao diện MVP
│   │   ├── routes/             # Router & ProtectedRoute / AdminRoute
│   │   └── types/              # TypeScript interfaces khớp docs/API.md
│   └── README.md
└── backend/                    # Node.js + Express + TypeScript (Modular Monolith)
    ├── prisma/                 # Schema & seed data
    ├── src/
    │   ├── config/             # Env validation (Zod), logger (Pino), db client
    │   ├── middlewares/        # authMiddleware, roleGuard, validateZod, errorHandler
    │   ├── modules/            # Modular Monolith theo domain
    │   │   ├── auth/
    │   │   ├── users/
    │   │   ├── reports/
    │   │   ├── campaigns/
    │   │   ├── outcomes/
    │   │   ├── admin/
    │   │   └── uploads/
    │   ├── app.ts              # Khởi tạo Express app (tách riêng để test với Supertest)
    │   └── server.ts           # Listen port từ process.env.PORT
    ├── tests/                  # Vitest + Supertest integration tests
    └── README.md
```
