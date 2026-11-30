# TASKS — Danh Sách Công Việc Triển Khai MVP

Danh sách công việc được chia rõ cho **Backend Agent** và **Frontend Agent** để chạy song song dựa trên `docs/API.md`.

## Phase 1: Khởi Tạo & Nền Tảng (Song Song)
- [ ] **BE-01**: Khởi tạo project `backend/` (Express + TypeScript + Zod + Pino + Vitest + Supertest), cấu hình `.env.example`.
- [ ] **BE-02**: Thiết lập database schema theo `docs/DATABASE.md` (Prisma + seed tài khoản `admin@naturego.vn` và dữ liệu mẫu tại Đà Nẵng).
- [ ] **FE-01**: Khởi tạo project `frontend/` (Vite + React + TypeScript + React Router + TanStack Query + Tailwind CSS + Leaflet).
- [ ] **FE-02**: Xây dựng Design System cơ bản (bảng màu xanh thiên nhiên, typography, Button, Badge mức độ ô nhiễm, Card, Skeleton, Modal) + Layout responsive & route guards (`Guest`, `User`, `Admin`).

## Phase 2: Authentication & Quản Lý Báo Cáo Ô Nhiễm (Song Song)
- [ ] **BE-03**: Triển khai module `auth` (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/users/me`).
- [ ] **BE-04**: Triển khai module `uploads` (`POST /api/uploads/image`) và module `reports` (CRUD + filter theo status/severity/bounds).
- [ ] **FE-03**: Xây dựng trang **Login / Register** và lưu trữ auth state.
- [ ] **FE-04**: Xây dựng trang **Home / Explore** và **Interactive Map** (hiển thị marker theo mức độ, filter, popup xem nhanh).
- [ ] **FE-05**: Xây dựng trang **Report Detail** và **Create Report** (upload ảnh, chọn tọa độ click trên map hoặc GPS hiện tại).

## Phase 3: Chiến Dịch Dọn Dẹp & Kết Quả Trước/Sau (Song Song)
- [ ] **BE-05**: Triển khai module `campaigns` (tạo chiến dịch, danh sách, chi tiết) và `participation` (`POST /join`, `DELETE /leave`).
- [ ] **BE-06**: Triển khai module `outcomes` (`POST /api/campaigns/:id/outcome` gửi ảnh Trước & Sau).
- [ ] **FE-06**: Xây dựng trang **Campaign List**, **Campaign Detail** (nút Tham gia/Hủy, danh sách tình nguyện viên, hiển thị & form gửi Cleanup Outcome so sánh Before/After) và **Create Campaign**.
- [ ] **FE-07**: Xây dựng trang **User Profile** (sửa thông tin cá nhân, tab Báo cáo của tôi & Chiến dịch đã tham gia).

## Phase 4: Admin Moderation, Dashboard & Kiểm Thử E2E
- [ ] **BE-07**: Triển khai module `admin` (`GET /api/admin/stats`, duyệt/từ chối Report, Campaign, và xác minh Outcome tự động cập nhật Report thành `RESOLVED`).
- [ ] **BE-08**: Viết integration tests bằng `Vitest + Supertest` cho toàn bộ luồng nghiệp vụ cốt lõi.
- [ ] **FE-08**: Xây dựng trang **Admin Dashboard** (thẻ thống kê KPI + 3 tab hàng chờ duyệt Report, Campaign, Outcome).
- [ ] **ALL-01**: Kết nối FE thật với BE, kiểm tra responsive trên mobile/desktop, tinh chỉnh animation và deploy lên **SynapseOne PaaS**.
