# HANDOFF — Ghi Chú Bàn Giao Giữa Các Thành Viên & AI Agents

## 1. Bối Cảnh Hiện Tại
Bộ khung tài liệu điều phối và hợp đồng giao tiếp (API Contract + SynapseBase Schema + SynapseOCS Storage) cho **Nature GO (Hackathon Edition)** đã được thiết lập đầy đủ dựa trên kiến trúc thực tế của **SynapseOne**. Frontend và Backend có thể code song song ngay lập tức.

## 2. Điểm Đồng Bộ Quan Trọng Nhất
1. **API Contract (`docs/API.md`)**:
   - Mọi response đều bọc trong `{ success: boolean, data?: ..., error?: ... }`.
   - Frontend nên tạo một tầng adapter/mock dựa đúng JSON mẫu trong `docs/API.md` để dựng toàn bộ 10 trang giao diện mà không bị block bởi Backend.
2. **Cách lưu & hiển thị URL ảnh từ SynapseOCS**:
   - Presigned URL của SynapseOCS có thời hạn (`expiresIn`, tối đa 7 ngày).
   - Vì vậy, `POST /api/uploads/image` sẽ lưu ảnh lên SynapseOCS với key `reports/<timestamp>-<name>.jpg` và trả về `data.url = "/api/uploads/file/reports/<timestamp>-<name>.jpg"`.
   - Route công khai `GET /api/uploads/file/*` trên Backend sẽ gọi `synapse.ocs.presign(...)` và `res.redirect(302, signed.url)`. Cách này giúp link ảnh lưu trong database **không bao giờ bị hết hạn**.
3. **Bản đồ tương tác (Interactive Map)**:
   - Chỉ hiển thị các Pollution Report có `status` là `APPROVED` hoặc `RESOLVED`.
   - Tọa độ mặc định khi khởi tạo bản đồ (nếu người dùng chưa cấp quyền GPS): Đà Nẵng (`lat: 16.0544, lng: 108.2022`).
4. **Luồng tự động cập nhật trạng thái khi Admin duyệt Outcome**:
   - Khi Admin gọi `PATCH /api/admin/outcomes/:id/moderate` với `status: "VERIFIED"`, Backend phải đồng thời cập nhật `Campaign.status = "COMPLETED"` và nếu Campaign có gắn `reportId` thì cập nhật `PollutionReport.status = "RESOLVED"`.

## 3. Việc Cần Làm Tiếp Theo
- **Backend**: Đọc `AGENTS.md`, `docs/SYNAPSEONE_API.md`, `docs/DATABASE.md`, `backend/README.md`, thực hiện lần lượt `BE-01` đến `BE-08`.
- **Frontend**: Đọc `AGENTS.md`, `docs/API.md`, `frontend/README.md`, thực hiện lần lượt `FE-01` đến `FE-08`.
