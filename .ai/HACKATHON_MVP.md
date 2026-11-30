# HACKATHON MVP — Phạm Vi Triển Khai Bắt Buộc

## 1. Danh Sách 9 Tính Năng Cốt Lõi
1. **Authentication**: Đăng ký, đăng nhập (JWT), lấy thông tin user hiện tại, cập nhật thông tin cá nhân cơ bản.
2. **Pollution Reports**: Tạo báo cáo ô nhiễm (tiêu đề, mô tả, ảnh, mức độ `LOW | MEDIUM | HIGH | CRITICAL`, tọa độ `lat/lng`, địa chỉ), xem danh sách & chi tiết.
3. **Interactive Map**: Bản đồ tương tác hiển thị các điểm ô nhiễm đã duyệt (`APPROVED` / `RESOLVED`), phân biệt màu marker theo mức độ/trạng thái, lọc theo mức độ và xem popup tóm tắt.
4. **Cleanup Campaigns**: Tạo chiến dịch dọn dẹp (tên, mô tả, thời gian, địa điểm, số lượng tình nguyện viên tối đa, liên kết tùy chọn tới `reportId`), danh sách & chi tiết chiến dịch.
5. **Campaign Participation**: Đăng ký tham gia (`join`) hoặc hủy tham gia (`leave`) chiến dịch, kiểm tra giới hạn số người tham gia.
6. **Cleanup Outcomes**: Gửi báo cáo kết quả sau chiến dịch gồm mô tả kết quả, khối lượng rác thu gom ước tính (tùy chọn), ảnh trước (`beforeImageUrl`) và ảnh sau (`afterImageUrl`).
7. **Admin Moderation**: Duyệt/từ chối báo cáo ô nhiễm, duyệt/từ chối chiến dịch, xác minh/từ chối kết quả dọn dẹp.
8. **Admin Dashboard**: Thống kê tổng quan (tổng báo cáo, báo cáo chờ duyệt, báo cáo đã xử lý, tổng chiến dịch, tổng lượt tham gia) + danh sách hàng chờ kiểm duyệt.
9. **User Profile**: Xem & sửa tên/avatar/khu vực, xem tab "Báo cáo của tôi" và "Chiến dịch đã tham gia".

## 2. Danh Sách 10 Trang Giao Diện Bắt Buộc
Mọi route và phân quyền truy cập phải khớp chính xác bảng sau:

| STT | Trang giao diện | Route đề xuất | Quyền truy cập | Ghi chú chức năng chính |
|---|---|---|---|---|
| 1 | **Home / Explore** | `/` | `Guest, User` | Hero banner, thống kê tác động, báo cáo & chiến dịch nổi bật |
| 2 | **Interactive Map** | `/map` | `Guest, User` | Bản đồ toàn màn hình/split-view, filter mức độ, marker popup |
| 3 | **Report Detail** | `/reports/:id` | `Guest, User` | Chi tiết điểm ô nhiễm, ảnh, bản đồ mini, chiến dịch liên quan |
| 4 | **Create Report** | `/reports/new` | `User` | Form báo cáo, upload ảnh, chọn vị trí trên bản đồ / GPS |
| 5 | **Campaign List** | `/campaigns` | `Guest, User` | Danh sách chiến dịch, lọc theo trạng thái (Sắp diễn ra / Đã xong) |
| 6 | **Campaign Detail** | `/campaigns/:id` | `Guest, User` | Thông tin chiến dịch, nút Tham gia/Hủy, danh sách thành viên, form/hiển thị Cleanup Outcome (Before/After) |
| 7 | **Create Campaign** | `/campaigns/new` | `User` | Form tạo chiến dịch (hỗ trợ pre-fill từ `?reportId=...`) |
| 8 | **User Profile** | `/profile` | `User` | Thông tin cá nhân, lịch sử báo cáo & chiến dịch đã đăng ký |
| 9 | **Admin Dashboard** | `/admin` | `Admin` | Thẻ KPI tổng quan + 3 tab kiểm duyệt (Reports, Campaigns, Outcomes) |
| 10 | **Login / Register** | `/auth` (hoặc `/login`, `/register`) | `Guest` | Chuyển đổi mượt mà giữa Đăng nhập và Đăng ký |

## 3. Ngoài Phạm Vi MVP (Out of Scope — Không Làm)
- Không làm chat realtime, thông báo push/WebSocket.
- Không làm hệ thống gamification phức tạp (đổi quà, bảng xếp hạng đa cấp, huy hiệu động).
- Không làm OAuth nhiều nhà cung cấp (Google/Facebook) — chỉ dùng Email + Password JWT chuẩn.
- Không làm thanh toán / quyên góp tiền.
- Không dùng Docker, Redis, Message Queue hay Microservices.
