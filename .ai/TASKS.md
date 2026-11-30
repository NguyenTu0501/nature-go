# TASKS — Danh Sách Công Việc Triển Khai MVP

Danh sách công việc được chia rõ cho **Backend Agent** và **Frontend Agent** để chạy song song dựa trên `docs/API.md`.

## Phase 1: Khởi Tạo & Nền Tảng (Song Song)
- [ ] **BE-01**: Khởi tạo project `backend/` (Express + TypeScript + Zod + Pino + `@synapseone/sdk` + Vitest + Supertest), cấu hình `.env.example`.
- [ ] **BE-02**: Viết script `src/scripts/seed.ts` tạo database `nature-go` và các collections trên **SynapseBase**, bucket `nature-go-images` trên **SynapseOCS**, cùng tài khoản mẫu `admin@naturego.vn` và các điểm báo cáo mẫu tại Đà Nẵng.
- [ ] **FE-01**: Khởi tạo project `frontend/` (Vite + React + TypeScript + React Router + TanStack Query + Tailwind CSS + Leaflet).
- [ ] **FE-02**: Xây dựng Design System cơ bản (bảng màu xanh thiên nhiên, typography, Button, Badge mức độ ô nhiễm, Card, Skeleton, Modal) + Layout responsive & route guards (`Guest`, `User`, `Admin`).

## Phase 2: Authentication, SynapseOCS Upload & Pollution Reports (Song Song)
- [ ] **BE-03**: Triển khai module `auth` & `users` (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/users/me`, `GET /api/users/me/activities`).
- [ ] **BE-04**: Triển khai module `uploads` (upload ảnh lên **SynapseOCS** + route `GET /api/uploads/file/*` redirect presigned URL) và module `reports` (CRUD + filter trên **SynapseBase**).
- [ ] **FE-03**: Xây dựng trang **Login / Register** và lưu trữ auth state.
- [ ] **FE-04**: Xây dựng trang **Home / Explore** và **Interactive Map** (hiển thị marker theo mức độ, filter, popup xem nhanh).
- [ ] **FE-05**: Xây dựng trang **Report Detail** và **Create Report** (upload ảnh, chọn tọa độ click trên map hoặc GPS hiện tại).

## Phase 3: Chiến Dịch Dọn Dẹp & Kết Quả Trước/Sau (Song Song)
- [ ] **BE-05**: Triển khai module `campaigns` (tạo chiến dịch, danh sách, chi tiết) và `participation` (`POST /join`, `DELETE /leave`, dùng atomic increment của SynapseBase cho `participantsCount`).
- [ ] **BE-06**: Triển khai module `outcomes` (`POST /api/campaigns/:id/outcome` gửi ảnh Trước & Sau).
- [ ] **FE-06**: Xây dựng trang **Campaign List**, **Campaign Detail** (nút Tham gia/Hủy, danh sách tình nguyện viên, hiển thị & form gửi Cleanup Outcome so sánh Before/After) và **Create Campaign**.
- [ ] **FE-07**: Xây dựng trang **User Profile** (sửa thông tin cá nhân, tab Báo cáo của tôi & Chiến dịch đã tham gia).

## Phase 4: Admin Moderation, Dashboard & Kiểm Thử E2E
- [ ] **BE-07**: Triển khai module `admin` (`GET /api/admin/stats`, duyệt/từ chối Report, Campaign, và xác minh Outcome tự động cập nhật Report thành `RESOLVED`).
- [ ] **BE-08**: Viết integration tests bằng `Vitest + Supertest` cho toàn bộ luồng nghiệp vụ cốt lõi.
- [ ] **FE-08**: Xây dựng trang **Admin Dashboard** (thẻ thống kê KPI + 3 tab hàng chờ duyệt Report, Campaign, Outcome).
- [ ] **ALL-01**: Kết nối FE thật với BE, kiểm tra responsive trên mobile/desktop, tinh chỉnh animation và mở public demo qua **Synapse Tunnel** (nếu cần).
