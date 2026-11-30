# SYNAPSEONE PAAS — Tài Liệu Tích Hợp & Triển Khai

- **Trang tài liệu chính thức**: `https://cloud.synapseone.space/docs`
- **Mục tiêu**: Triển khai **Nature GO** (Frontend React/Vite + Backend Node.js/Express + Managed Database) lên nền tảng **SynapseOne PaaS** mà **không sử dụng Docker**.

## 1. Kiến Trúc Triển Khai Trên SynapseOne PaaS
Theo cấu hình dự án:
- **Container**: Không sử dụng Docker (sử dụng Buildpack / Node.js Runtime trực tiếp của SynapseOne).
- **Thành phần dịch vụ trên SynapseOne**:
  1. **Backend Service (Node.js Web Service)**:
     - Root Directory: `backend`
     - Build Command: `npm install && npx prisma generate && npm run build`
     - Start Command: `npx prisma migrate deploy && npm start`
     - Port: Đọc động từ biến môi trường `process.env.PORT`
  2. **Frontend Service (Static Site / Web Service)**:
     - Root Directory: `frontend`
     - Build Command: `npm install && npm run build`
     - Publish / Output Directory: `dist`
     - Biến môi trường lúc build: `VITE_API_BASE_URL=https://<backend-domain>.synapseone.space/api`
  3. **Managed Database (PostgreSQL / MySQL)**:
     - Khởi tạo 1 instance database trên SynapseOne và gắn chuỗi kết nối `DATABASE_URL` vào Backend Service.

## 2. Biến Môi Trường Chuẩn Trên SynapseOne
### Backend Environment Variables
```env
NODE_ENV=production
PORT=4000
DATABASE_URL="postgresql://user:pass@host:5432/nature_go"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="https://<frontend-domain>.synapseone.space"
UPLOAD_DIR="uploads"
```

### Frontend Environment Variables
```env
VITE_API_BASE_URL="https://<backend-domain>.synapseone.space/api"
```

## 3. Tham Chiếu SynapseOne Platform API (`https://cloud.synapseone.space/docs`)
> **Lưu ý cho Agent/Developer**: Khi cần tự động hóa deploy, quản lý project, database hoặc storage qua API của SynapseOne, hãy đối chiếu thông số token và endpoint từ `https://cloud.synapseone.space/docs` và điền vào bảng dưới đây:

| Nhóm API | Mục đích sử dụng | Header / Auth | Ghi chú Endpoint (Từ `cloud.synapseone.space/docs`) |
|---|---|---|---|
| **Authentication** | Xác thực API Token quản trị tài nguyên SynapseOne | `Authorization: Bearer <SYNAPSEONE_API_TOKEN>` | Kiểm tra mục Auth trong docs |
| **Projects / Apps** | Tạo & cấu hình Web Service (Node.js) và Static App | `Authorization: Bearer <SYNAPSEONE_API_TOKEN>` | Cấu hình repo Git, branch, build & start command |
| **Deployments** | Kích hoạt build/deploy mới & xem build logs | `Authorization: Bearer <SYNAPSEONE_API_TOKEN>` | Trigger deploy sau khi push code |
| **Environment Variables** | Đồng bộ `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN` | `Authorization: Bearer <SYNAPSEONE_API_TOKEN>` | Cập nhật biến môi trường cho service |
| **Databases** | Lấy connection string & trạng thái database | `Authorization: Bearer <SYNAPSEONE_API_TOKEN>` | Kết nối vào Prisma `DATABASE_URL` |

## 4. Lưu Ý Quan Trọng Khi Deploy Không Dùng Docker
1. **Static Uploads Persistence**: Nếu SynapseOne PaaS dùng ephemeral filesystem cho web service, hãy cấu hình thư mục lưu trữ persistent volume (nếu SynapseOne hỗ trợ) hoặc lưu ảnh qua Object Storage / Cloudinary để ảnh báo cáo ô nhiễm không bị mất sau mỗi lần redeploy.
2. **SPA Fallback Routing**: Trên dịch vụ Frontend Static của SynapseOne, cần bật rule rewrite mọi route (`/*` -> `/index.html`) để React Router không bị lỗi `404` khi người dùng F5 ở các trang như `/map` hoặc `/campaigns/123`.
