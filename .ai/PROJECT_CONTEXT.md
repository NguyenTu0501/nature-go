# PROJECT CONTEXT — Nature GO

## 1. Tổng Quan Sản Phẩm
**Nature GO** là nền tảng kết nối cộng đồng trong các hoạt động bảo vệ môi trường tại địa phương, giúp người dân phát hiện, báo cáo các điểm ô nhiễm và cùng nhau tổ chức/tham gia các chiến dịch dọn dẹp thực tế.

- **Sứ mệnh**: Biến nhận thức môi trường thành hành động thực tế có thể đo lường được thông qua bản đồ tương tác và minh chứng trước – sau (Before/After).
- **Bối cảnh sử dụng thực tế**: Người dùng nhìn thấy bãi rác tự phát/điểm ô nhiễm ngoài đường -> mở điện thoại chụp ảnh, gắn vị trí -> Admin duyệt lên bản đồ -> Cộng đồng tạo chiến dịch dọn dẹp tại điểm đó -> Tình nguyện viên tham gia và cập nhật ảnh kết quả sau khi dọn sạch.

## 2. Nhóm Người Dùng & Phân Quyền (Roles)
1. **Guest (Khách vãng lai)**:
   - Xem trang chủ giới thiệu & số liệu tác động cộng đồng.
   - Xem bản đồ tương tác (chỉ hiển thị các điểm ô nhiễm đã được Admin phê duyệt `APPROVED` hoặc đã xử lý `RESOLVED`).
   - Xem danh sách và chi tiết báo cáo ô nhiễm, chiến dịch dọn dẹp.
   - Đăng ký / Đăng nhập tài khoản.
2. **User (Thành viên đã đăng nhập)**:
   - Tất cả quyền của Guest.
   - Gửi báo cáo điểm ô nhiễm mới (mô tả, hình ảnh, mức độ nghiêm trọng, tọa độ/địa chỉ).
   - Tạo chiến dịch dọn dẹp mới (có thể gắn với một báo cáo ô nhiễm đã duyệt hoặc tạo độc lập).
   - Đăng ký tham gia / Hủy tham gia chiến dịch.
   - Gửi báo cáo kết quả sau chiến dịch (Cleanup Outcome) kèm hình ảnh Trước & Sau khi dọn dẹp.
   - Quản lý hồ sơ cá nhân, theo dõi lịch sử báo cáo và chiến dịch đã tham gia.
3. **Admin (Quản trị viên)**:
   - Truy cập Admin Dashboard xem thống kê tổng quan.
   - Kiểm duyệt báo cáo ô nhiễm (`PENDING` -> `APPROVED` hoặc `REJECTED`).
   - Kiểm duyệt chiến dịch dọn dẹp (`PENDING` -> `APPROVED` hoặc `REJECTED`).
   - Xác minh kết quả dọn dẹp (`PENDING` -> `VERIFIED` hoặc `REJECTED`); khi xác minh thành công, cập nhật trạng thái điểm ô nhiễm liên quan thành `RESOLVED`.

## 3. Luồng Nghiệp Vụ Xuyên Suốt (Core E2E Flow)
```text
[User] Upload ảnh (SynapseOCS) & Tạo Pollution Report (PENDING trong SynapseBase)
   │
   ▼
[Admin] Kiểm duyệt báo cáo ──(REJECTED)──> Ẩn khỏi bản đồ
   │
   └──(APPROVED)──> Hiển thị marker trên Interactive Map
         │
         ▼
[User/Organizer] Tạo Cleanup Campaign gắn với Report (PENDING -> Admin APPROVED)
         │
         ▼
[Users] Xem Campaign Detail & bấm Tham gia (Join)
         │
         ▼
[Organizer/User] Hoàn thành dọn dẹp & gửi Cleanup Outcome (Ảnh Trước/Sau)
         │
         ▼
[Admin] Xác minh Outcome (VERIFIED) ──> Cập nhật Report thành RESOLVED (Xanh lá trên bản đồ)
```
