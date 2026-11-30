# ARCHITECTURE — Kiến Trúc Kỹ Thuật Nature GO

## 1. Bảng Cấu Hình Công Nghệ
| Hạng mục | Lựa chọn | Ghi chú triển khai |
|---|---|---|
| **Frontend** | React + TypeScript + Vite | SPA, mobile-first responsive, Tailwind CSS + animation nhẹ |
| **Backend** | Node.js + Express + TypeScript | RESTful API, chạy trực tiếp bằng Node runtime (`npm start`) |
| **Architecture** | Modular Monolith | Chia module theo domain (`auth`, `users`, `reports`, `campaigns`, `outcomes`, `admin`, `uploads`) |
| **API** | REST API | JSON chuẩn hóa (`{ success, data, message }`) |
| **Validation** | Zod | Validate toàn bộ request body/query/params |
| **Frontend routing** | React Router (`react-router-dom`) | Có `ProtectedRoute` cho `User` và `AdminRoute` cho `Admin` |
| **Server state** | TanStack Query (`@tanstack/react-query`) | Quản lý cache, loading/error states, invalidate sau mutation |
| **Logging** | Pino (`pino` + `pino-http`) | Structured JSON logs cho request & error |
| **Testing** | Vitest + Supertest | Unit test & integration test cho API endpoints trọng yếu |
| **Platform** | SynapseOne (`https://api.synapseone.space`) | Sử dụng `@synapseone/sdk`: **SynapseBase** (Database), **SynapseOCS** (Object Storage), **Synapse Tunnel** (public demo) |
| **Package manager** | `npm` | Sử dụng `package-lock.json` chuẩn |
| **Container** | **Không sử dụng Docker** | Chạy trực tiếp Node.js & Vite |

## 2. Nguyên Tắc Thiết Kế Hệ Thống
1. **Một frontend**: Single Page Application duy nhất phục vụ Guest, User và Admin.
2. **Một backend**: Một Express server duy nhất làm lớp BFF/API giao tiếp với SynapseOne qua `@synapseone/sdk` bằng `SYNAPSEONE_API_KEY`.
3. **Một database**: Một namespace database `nature-go` duy nhất trên **SynapseBase** (lưu trữ document JSON + tọa độ địa lý).
4. **Một hệ thống lưu trữ ảnh**: Một bucket `nature-go-images` duy nhất trên **SynapseOCS** (S3-compatible Object Storage).
5. **Một hệ thống authentication**: JWT Bearer Token thống nhất cho User và Admin của Nature GO (`role`: `USER` | `ADMIN`).
6. **Không triển khai Microservices**.
7. **Không Docker, Redis/Faststore, Message Queue/SynapseQueue hoặc WebSocket ở MVP**.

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
│   │   ├── layouts/            # MainLayout, AdminLayout
│   │   ├── pages/              # 10 trang giao diện MVP
│   │   ├── routes/             # Router & ProtectedRoute / AdminRoute
│   │   └── types/              # TypeScript interfaces khớp docs/API.md
│   └── README.md
└── backend/                    # Node.js + Express + TypeScript (Modular Monolith)
    ├── src/
    │   ├── config/             # Env validation (Zod), logger (Pino), synapseClient (@synapseone/sdk)
    │   ├── middlewares/        # authMiddleware, roleGuard, validateZod, errorHandler
    │   ├── modules/            # Modular Monolith theo domain
    │   │   ├── auth/
    │   │   ├── users/
    │   │   ├── reports/
    │   │   ├── campaigns/
    │   │   ├── outcomes/
    │   │   ├── admin/
    │   │   └── uploads/
    │   ├── scripts/            # seed.ts (khởi tạo collections & dữ liệu mẫu trên SynapseBase)
    │   ├── app.ts              # Khởi tạo Express app (tách riêng để test với Supertest)
    │   └── server.ts           # Listen port từ process.env.PORT
    ├── tests/                  # Vitest + Supertest integration tests
    └── README.md
```
