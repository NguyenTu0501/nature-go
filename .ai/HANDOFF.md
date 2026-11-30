# HANDOFF — Ghi Chú Bàn Giao Giữa Các AI Agents

## 1. Bối Cảnh Hiện Tại
Bộ khung tài liệu điều phối và hợp đồng giao tiếp (API Contract + Database Schema) cho **Nature GO (Hackathon Edition)** đã được thiết lập đầy đủ. Frontend Agent và Backend Agent có thể bắt đầu code độc lập ngay lập tức.

## 2. Điểm Đồng Bộ Quan Trọng Nhất
1. **API Contract (`docs/API.md`)**:
   - Mọi response đều bọc trong `{ success: boolean, data?: ..., error?: ... }`.
   - Frontend Agent nên tạo một tầng adapter/mock dựa đúng JSON mẫu trong `docs/API.md` để dựng toàn bộ 10 trang giao diện mà không bị block bởi Backend.
2. **Bản đồ tương tác (Interactive Map)**:
   - Chỉ hiển thị các Pollution Report có `status` là `APPROVED` hoặc `RESOLVED`.
   - Tọa độ mặc định khi khởi tạo bản đồ (nếu người dùng chưa cấp quyền GPS): Đà Nẵng (`lat: 16.0544, lng: 108.2022`).
3. **Luồng tự động cập nhật trạng thái khi Admin duyệt Outcome**:
   - Khi Admin gọi `PATCH /api/admin/outcomes/:id/moderate` với `status: "VERIFIED"`, Backend phải đồng thời cập nhật `Campaign.status = "COMPLETED"` và nếu Campaign có gắn `reportId` thì cập nhật `PollutionReport.status = "RESOLVED"`.

## 3. Việc Cần Làm Tiếp Theo
- **Gửi cho Backend Agent**: Đọc `AGENTS.md` và `backend/README.md`, thực hiện lần lượt `BE-01` đến `BE-08`.
- **Gửi cho Frontend Agent**: Đọc `AGENTS.md` và `frontend/README.md`, thực hiện lần lượt `FE-01` đến `FE-08`.
