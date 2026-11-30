# AGENTS.md — Hướng Dẫn Chung Cho AI Agents (Nature GO)

Tài liệu này là điểm khởi đầu bắt buộc cho mọi AI Agent (Frontend Agent, Backend Agent, QA/Review Agent) khi tham gia phát triển dự án **Nature GO (Hackathon Edition)** trên nền tảng **SynapseOne**.

## 1. Quy Tắc Đọc Ngữ Cảnh Trước Khi Code
Trước khi viết bất kỳ dòng code nào, Agent **bắt buộc** đọc theo thứ tự:
1. `.ai/PROJECT_CONTEXT.md` — Hiểu bài toán, 3 nhóm quyền và luồng nghiệp vụ cốt lõi.
2. `.ai/HACKATHON_MVP.md` — Nắm rõ phạm vi bắt buộc (9 tính năng, 10 trang UI và những thứ tuyệt đối không làm).
3. `.ai/ARCHITECTURE.md` — Tuân thủ kiến trúc Modular Monolith, tech stack và nguyên tắc thiết kế.
4. `.ai/DEVELOPMENT_RULES.md` — Quy ước code, validation (Zod), logging (Pino), responsive & animation.
5. `docs/API.md` & `docs/DATABASE.md` — **Nguồn chân lý duy nhất (Single Source of Truth)** về dữ liệu và API để Frontend và Backend làm song song không cần đợi nhau.
6. `docs/SYNAPSEONE_API.md` — Hướng dẫn kết nối **SynapseBase** (Database), **SynapseOCS** (Lưu ảnh) và **Synapse Tunnel** qua `@synapseone/sdk`.
7. `.ai/TASKS.md` & `.ai/PROGRESS.md` — Kiểm tra task được giao và cập nhật trạng thái sau mỗi phiên làm việc.

## 2. Phân Chia Vai Trò & Không Gian Làm Việc
- **Frontend Agent**: Chỉ thao tác trong thư mục `frontend/` (xem `frontend/README.md`). Sử dụng mock data hoặc API client bám sát 100% schema trong `docs/API.md`.
- **Backend Agent**: Chỉ thao tác trong thư mục `backend/` (xem `backend/README.md`). Triển khai REST API đúng contract `docs/API.md`, lưu dữ liệu vào **SynapseBase** và ảnh vào **SynapseOCS** theo `docs/DATABASE.md` và `docs/SYNAPSEONE_API.md`.
- **Không tự ý phá vỡ Contract**: Nếu cần thay đổi field/endpoint trong `docs/API.md`, phải cập nhật tài liệu trước và ghi chú vào `.ai/HANDOFF.md`.

## 3. Nguyên Tắc Vàng (Hackathon MVP)
- **Đơn giản & Xuyên suốt**: Ưu tiên hoàn thành luồng E2E từ đầu đến cuối trước khi tối ưu tiểu tiết.
- **Không Over-engineering**: Không Docker, không Microservices, không Redis/Faststore, không Message Queue/SynapseQueue, không WebSocket.
- **Tận dụng tối đa SynapseOne**: Dùng `SynapseBase` (hỗ trợ sẵn JSON Document + GeoJSON tọa độ) và `SynapseOCS` (Object Storage S3-compatible) thông qua `@synapseone/sdk` để không phải cài đặt hay vận hành database/storage rời.
- **Mobile-First & Tinh tế**: Giao diện bắt buộc responsive (vì người dùng báo cáo ô nhiễm ngoài hiện trường bằng điện thoại) và có micro-animations nhẹ nhàng, mượt mà.
