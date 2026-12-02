# Nature GO — Nền Tảng Cộng Đồng Báo Cáo Ô Nhiễm & Dọn Dẹp Môi Trường

**Nature GO** là nền tảng kết nối cộng đồng trong các hoạt động bảo vệ môi trường tại địa phương, giúp người dân phát hiện, báo cáo các điểm ô nhiễm bằng hình ảnh và tọa độ thực tế, đồng thời cùng nhau tổ chức và tham gia các chiến dịch dọn dẹp có minh chứng Trước – Sau (Before/After).

---

## 1. Luồng Nghiệp Vụ Cốt Lõi (E2E Flow)

```text
[User] Chụp ảnh hiện trường (SynapseOCS) & Tạo Pollution Report (PENDING)
   │
   ▼
[Admin] Kiểm duyệt báo cáo ──(REJECTED)──> Ẩn khỏi bản đồ công khai
   │
   └──(APPROVED)──> Hiển thị marker trên Interactive Map
         │
         ▼
[User/Organizer] Tạo Cleanup Campaign gắn với Report (PENDING -> Admin APPROVED)
         │
         ▼
[Users] Xem chi tiết chiến dịch & Đăng ký tham gia (Join)
         │
         ▼
[Organizer/User] Hoàn thành dọn dẹp & gửi Cleanup Outcome (Ảnh Trước / Sau)
         │
         ▼
[Admin] Xác minh Outcome (VERIFIED) ──> Campaign = COMPLETED & Report = RESOLVED
```

---

## 2. Phân Quyền & Tính Năng Chính

### Nhóm quyền (Roles)
- **Guest (Khách vãng lai)**: Xem trang chủ & thống kê tác động, xem bản đồ tương tác (`APPROVED` / `RESOLVED`), xem danh sách & chi tiết báo cáo/chiến dịch, đăng ký/đăng nhập.
- **User (Thành viên)**: Tất cả quyền của Guest; tạo báo cáo ô nhiễm mới (kèm ảnh & GPS/chọn trên bản đồ); tạo chiến dịch dọn dẹp; tham gia/hủy tham gia chiến dịch; gửi kết quả Trước/Sau; quản lý hồ sơ cá nhân & lịch sử hoạt động.
- **Admin (Quản trị viên)**: Truy cập Admin Dashboard xem thống kê tổng quan và kiểm duyệt hàng chờ Reports, Campaigns, Cleanup Outcomes.

### 10 Trang Giao Diện (SPA)
| Route | Trang | Quyền truy cập |
|---|---|---|
| `/` | Home / Explore | Guest, User, Admin |
| `/map` | Interactive Map (Bản đồ điểm ô nhiễm) | Guest, User, Admin |
| `/reports/:id` | Report Detail | Guest, User, Admin |
| `/reports/new` | Create Report | User, Admin |
| `/campaigns` | Campaign List | Guest, User, Admin |
| `/campaigns/:id` | Campaign Detail & Outcome Before/After | Guest, User, Admin |
| `/campaigns/new` | Create Campaign | User, Admin |
| `/profile` | User Profile & Activities | User, Admin |
| `/admin` | Admin Dashboard & Moderation | Admin |
| `/auth` | Login / Register | Guest |

---

## 3. Công Nghệ & Kiến Trúc

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, React Router v7, TanStack Query v5, Leaflet / React-Leaflet, Lucide Icons.
- **Backend**: Node.js, Express, TypeScript (Modular Monolith), Zod validation, Pino structured logging, JWT (`jsonwebtoken` + `bcryptjs`), Multer.
- **Nền tảng SynapseOne (`@synapseone/sdk`)**:
  - **SynapseBase**: Lưu trữ NoSQL JSON Document (`users`, `pollution_reports`, `cleanup_campaigns`, `campaign_participants`, `cleanup_outcomes`).
  - **SynapseOCS**: Object Storage (S3-compatible) lưu ảnh hiện trường & ảnh Before/After thông qua proxy `GET /api/uploads/file/*` (`302 Redirect` sang presigned URL).
  - **Synapse Tunnel** *(tùy chọn)*: Expose ứng dụng local ra internet khi demo.
- **Kiểm thử**: Vitest + Supertest (`backend/tests/e2e-flow.test.ts`).

---

## 4. Cấu Trúc Thư Mục

```text
nature-go/
├── AGENTS.md                   # Hướng dẫn chung cho AI Agents
├── .ai/                        # Ngữ cảnh, phạm vi MVP, kiến trúc, tiến độ
├── docs/
│   ├── API.md                  # REST API Contract (Single Source of Truth)
│   ├── DATABASE.md             # Schema các collections trên SynapseBase
│   └── SYNAPSEONE_API.md       # Hướng dẫn tích hợp @synapseone/sdk
├── frontend/                   # React + TypeScript + Vite SPA
│   ├── src/
│   │   ├── api/                # API client, TanStack Query hooks, mock adapter
│   │   ├── components/         # UI components, BeforeAfterSlider, Leaflet maps
│   │   ├── contexts/           # AuthContext
│   │   ├── layouts/            # MainLayout (Responsive + Mobile Bottom Nav)
│   │   ├── pages/              # 10 trang giao diện chính
│   │   ├── routes/             # ProtectedRoute, AdminRoute, GuestOnlyRoute
│   │   ├── types/              # TypeScript interfaces khớp docs/API.md
│   │   └── utils/              # resolveImageUrl helper
│   └── .env                    # Cấu hình kết nối API (VITE_USE_MOCK, VITE_API_*)
└── backend/                    # Node.js + Express + TypeScript (Modular Monolith)
    ├── src/
    │   ├── config/             # env.ts (Zod), logger.ts (Pino), synapse.ts
    │   ├── middlewares/        # auth, role, validate, error handler
    │   ├── modules/            # auth, users, uploads, reports, campaigns, outcomes, admin
    │   ├── scripts/seed.ts     # Khởi tạo database, bucket & dữ liệu mẫu
    │   ├── utils/synapse-db.ts # Helpers truy vấn & chuẩn hóa dữ liệu SynapseBase
    │   ├── app.ts              # Express app
    │   └── server.ts           # HTTP server entrypoint
    └── tests/e2e-flow.test.ts  # Integration & E2E API tests
```

---

## 5. Hướng Dẫn Cài Đặt & Chạy Dự Án

### Yêu cầu
- Node.js >= 20 & npm
- API Key của **SynapseOne** (có quyền `base:*` và `storage:*`)

### Bước 1: Cài đặt dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```
*(Trên Windows PowerShell nếu bị chặn `npm.ps1`, dùng `npm.cmd` thay cho `npm`.)*

### Bước 2: Cấu hình môi trường
1. Tạo `backend/.env` từ file mẫu `backend/.env.example`:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Điền `JWT_SECRET` (tối thiểu 16 ký tự) và `SYNAPSEONE_API_KEY` của bạn vào `backend/.env`.
2. Kiểm tra `frontend/.env`:
   ```env
   VITE_API_BASE_URL="http://localhost:4000/api"
   VITE_API_ORIGIN="http://localhost:4000"
   VITE_USE_MOCK="false"
   ```
   *(Đặt `VITE_USE_MOCK="true"` nếu muốn chạy giao diện độc lập bằng mock data.)*

### Bước 3: Khởi tạo dữ liệu mẫu trên SynapseOne (chạy 1 lần)
```bash
npm --prefix backend run seed
```
Tài khoản mẫu được tạo sẵn sau khi seed:
- **Admin**: `admin@naturego.vn` / `Admin@123`
- **User 1**: `user1@naturego.vn` / `User@123`
- **User 2**: `user2@naturego.vn` / `User@123`

### Bước 4: Khởi động Backend & Frontend
Mở 2 terminal chạy song song:
```bash
# Terminal 1 — Backend (http://localhost:4000)
npm --prefix backend run dev

# Terminal 2 — Frontend (http://localhost:5173)
npm --prefix frontend run dev
```
Truy cập ứng dụng tại `http://localhost:5173`.

---

## 6. Kiểm Thử & Build

```bash
# Chạy E2E API tests (Backend)
npm --prefix backend test

# Build Backend TypeScript
npm --prefix backend run build

# Build Frontend Production
npm --prefix frontend run build
```

---

## 7. Tài Liệu Liên Quan
- [API Contract](docs/API.md)
- [Database Schema (SynapseBase)](docs/DATABASE.md)
- [SynapseOne SDK Integration](docs/SYNAPSEONE_API.md)
