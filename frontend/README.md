# Nature GO — Frontend (`React + TypeScript + Vite`)

Tài liệu hướng dẫn độc lập dành cho **Frontend Dev & Frontend AI Agent**. Bạn có thể xây dựng hoàn chỉnh toàn bộ 10 trang giao diện MVP mà **không cần đợi Backend** bằng cách bám sát API Contract tại `../docs/API.md`.

## 1. Tech Stack Bắt Buộc
- **Core**: React 18+, TypeScript, Vite
- **Routing**: `react-router-dom`
- **Server State**: `@tanstack/react-query`
- **Styling & Animation**: Tailwind CSS + CSS transitions / `framer-motion` (nhẹ, tinh tế)
- **Maps**: `leaflet` + `react-leaflet` (OpenStreetMap tiles — không cần API key)
- **Icons**: `lucide-react`

## 2. Danh Sách 10 Trang Giao Diện & Phân Quyền
| Trang | Route | Quyền truy cập | Yêu cầu UI/UX chính |
|---|---|---|---|
| **Home / Explore** | `/` | `Guest, User` | Hero xanh hiện đại, số liệu tác động (báo cáo đã xử lý, tình nguyện viên), danh sách báo cáo & chiến dịch nổi bật |
| **Interactive Map** | `/map` | `Guest, User` | Bản đồ tương tác hiển thị các điểm `APPROVED` & `RESOLVED`, bộ lọc theo mức độ (`LOW/MEDIUM/HIGH/CRITICAL`), popup xem nhanh & link tới Report Detail |
| **Report Detail** | `/reports/:id` | `Guest, User` | Hình ảnh hiện trạng, badge mức độ, mô tả, vị trí mini-map, nút "Tạo chiến dịch dọn dẹp tại đây" |
| **Create Report** | `/reports/new` | `User` | Form gửi báo cáo: tiêu đề, mô tả, chọn mức độ, upload ảnh có preview, click chọn tọa độ trên bản đồ hoặc lấy GPS hiện tại |
| **Campaign List** | `/campaigns` | `Guest, User` | Grid thẻ chiến dịch responsive, thanh tiến độ số người tham gia (`12/25`), lọc trạng thái |
| **Campaign Detail** | `/campaigns/:id` | `Guest, User` | Chi tiết chiến dịch, nút **Tham gia / Hủy tham gia**, danh sách thành viên, khu vực nộp/hiển thị **Cleanup Outcome (So sánh ảnh Trước & Sau)** |
| **Create Campaign** | `/campaigns/new` | `User` | Form tạo chiến dịch (tự động điền tọa độ/địa chỉ nếu đi từ `?reportId=...`) |
| **User Profile** | `/profile` | `User` | Cập nhật hồ sơ (tên, avatar, bio) + 2 tab: "Báo cáo đã gửi" & "Chiến dịch đã tham gia" |
| **Admin Dashboard** | `/admin` | `Admin` | 4-6 thẻ KPI tổng quan + 3 tab kiểm duyệt: `Reports`, `Campaigns`, `Outcomes` (nút Duyệt / Từ chối nhanh) |
| **Login / Register** | `/auth` | `Guest` | Form chuyển đổi mượt mà Đăng nhập / Đăng ký, hiển thị lỗi validation rõ ràng |

## 3. Yêu Cầu Responsive, Hiển Thị Ảnh & Animation
- **Mobile-First**:
  - Mọi trang hiển thị chuẩn từ `375px` (điện thoại) đến `1440px` (desktop).
  - Trên mobile, Navbar thu gọn thành menu drawer hoặc bottom navigation bar dễ thao tác bằng ngón cái.
- **Xử lý URL Ảnh (`resolveImageUrl`)**:
  - API upload trả về dạng `/api/uploads/file/...`. Hãy tạo helper `resolveImageUrl(url)` tự động nối `VITE_API_ORIGIN` (ví dụ `http://localhost:4000`) nếu `url` bắt đầu bằng `/api/`.
- **Animation Tinh Tế**:
  - Card hover nâng nhẹ (`translateY(-2px)` + shadow mượt).
  - Hiệu ứng fade-in/stagger nhẹ khi danh sách báo cáo/chiến dịch xuất hiện.
  - Marker mức độ `CRITICAL` trên bản đồ có vòng pulse nhẹ thu hút chú ý.
  - Thanh so sánh ảnh Trước/Sau (Before/After) mượt mà ở trang Campaign Detail.

## 4. Chiến Lược Làm Việc Không Cần Đợi Backend
1. Tạo `src/types/api.ts` khớp 100% với các model và response trong `../docs/API.md`.
2. Tạo `src/api/client.ts` (Axios/Fetch tự động gắn `Authorization: Bearer <token>` từ `localStorage`).
3. Hỗ trợ biến môi trường `VITE_USE_MOCK=true` trong giai đoạn đầu: nếu bật mock, trả về dữ liệu mẫu theo đúng cấu trúc `docs/API.md`; khi Backend sẵn sàng, chỉ cần chuyển `VITE_USE_MOCK=false` là chạy thật ngay lập tức.

## 5. Lệnh Chạy Dự Án
```bash
npm install
npm run dev      # Chạy local tại http://localhost:5173
npm run build    # Build production ra thư mục dist/
```
