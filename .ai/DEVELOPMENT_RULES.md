# DEVELOPMENT RULES — Quy Tắc Lập Trình & UI/UX

## 1. Quy Tắc Backend (Node.js + Express + TypeScript)
- **Strict TypeScript**: Không dùng `any` bừa bãi; định nghĩa rõ DTO/Interface khớp `docs/API.md` và `docs/DATABASE.md`.
- **Validation bắt buộc bằng Zod**: Mọi `req.body`, `req.query`, `req.params` đều đi qua middleware `validate(schema)` trước khi vào controller.
- **Logging bằng Pino**: Tuyệt đối không dùng `console.log` trong business logic; sử dụng `logger.info` / `logger.error` từ Pino.
- **Chuẩn hóa Response & Error**:
  - Thành công: `{ "success": true, "data": ..., "message": "..." }`
  - Lỗi: `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": ... } }`
- **Giao tiếp SynapseOne qua `@synapseone/sdk`**:
  - Khởi tạo 1 instance `SynapseOneClient` dùng chung trong `src/config/synapse.ts` với `SYNAPSEONE_BASE_URL` và `SYNAPSEONE_API_KEY`.
  - Mọi thao tác dữ liệu gọi qua `synapse.base.database(env.SYNAPSEONE_BASE_DB)`.
  - Mọi thao tác ảnh gọi qua `synapse.ocs` với bucket `env.SYNAPSEONE_OCS_BUCKET`.
- **Tách `app.ts` và `server.ts`**: `app.ts` chỉ export instance `express()` để Supertest có thể import trực tiếp mà không mở port mạng khi chạy test.

## 2. Quy Tắc Frontend (React + TypeScript + Vite)
- **Server State bằng TanStack Query**: Không dùng `useEffect` thủ công để fetch API; mọi thao tác đọc/ghi dữ liệu dùng `useQuery` và `useMutation` kèm `queryClient.invalidateQueries`.
- **Bản đồ tương tác**: Sử dụng `leaflet` + `react-leaflet` với tile OpenStreetMap miễn phí (không tốn phí API key, chạy ổn định ngay trên hackathon).
- **Responsive Design (Mobile-First)**:
  - Thiết kế ưu tiên màn hình điện thoại (`375px+`) trước, sau đó mở rộng lên tablet (`768px`) và desktop (`1280px`).
  - Navigation bar tự động chuyển thành bottom bar hoặc drawer gọn gàng trên mobile.
  - Các nút thao tác chính (Báo cáo ngay, Tham gia chiến dịch) dễ bấm bằng một tay.
- **Animation tinh tế (Không lạm dụng)**:
  - Sử dụng transition mượt mà (`150ms - 300ms`, `ease-out`) cho hover card, mở modal/drawer, chuyển tab.
  - Có hiệu ứng fade-in/slide-up nhẹ khi load danh sách thẻ báo cáo/chiến dịch và hiệu ứng pulse nhẹ cho marker ô nhiễm mức độ `CRITICAL`/`HIGH` trên bản đồ.
  - Đảm bảo tôn trọng `prefers-reduced-motion` và giữ 60fps trên mobile.
- **Trạng thái giao diện đầy đủ**: Mọi trang fetch dữ liệu phải có Skeleton loading, Empty state thân thiện (kèm nút CTA) và Error fallback rõ ràng.
