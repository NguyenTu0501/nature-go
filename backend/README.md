# Nature GO — Backend (`Node.js + Express + TypeScript`)

Tài liệu hướng dẫn độc lập dành cho **Backend Dev & Backend AI Agent**. Triển khai REST API theo kiến trúc **Modular Monolith**, bám sát 100% hợp đồng tại `../docs/API.md`, schema tại `../docs/DATABASE.md` và SDK tại `../docs/SYNAPSEONE_API.md`.

## 1. Tech Stack & Ràng Buộc Kiến Trúc
- **Runtime & Framework**: Node.js + Express + TypeScript
- **Architecture**: Modular Monolith (một service duy nhất, chia module theo domain)
- **SynapseOne SDK**: `@synapseone/sdk` (kết nối **SynapseBase** lưu dữ liệu & **SynapseOCS** lưu ảnh)
- **Validation**: `zod` (validate toàn bộ body, query, params)
- **Logging**: `pino` + `pino-http` (không dùng `console.log`)
- **Auth**: `jsonwebtoken` + `bcryptjs` (1 hệ thống auth duy nhất cho `USER` và `ADMIN` của Nature GO)
- **Upload**: `multer` (`memoryStorage()`, giới hạn 5MB, chỉ nhận JPG/PNG/WEBP -> đẩy lên SynapseOCS)
- **Testing**: `vitest` + `supertest`
- **Không sử dụng**: Docker, Microservices, PostgreSQL/MySQL rời, Redis/Faststore, Message Queue/SynapseQueue, WebSocket.

## 2. Cấu Trúc Modular Monolith
```text
backend/
├── src/
│   ├── config/
│   │   ├── env.ts             # Validate biến môi trường bằng Zod
│   │   ├── logger.ts          # Cấu hình Pino
│   │   └── synapse.ts         # Singleton SynapseOneClient, natureDb & ocsBucket
│   ├── middlewares/
│   │   ├── auth.middleware.ts # Verify JWT -> gắn req.user
│   │   ├── role.middleware.ts # requireRole("ADMIN")
│   │   ├── validate.middleware.ts # Validate Zod schema
│   │   └── error.middleware.ts    # Chuẩn hóa JSON error response
│   ├── modules/
│   │   ├── auth/              # register, login, me
│   │   ├── users/             # update profile, my activities
│   │   ├── uploads/           # upload image lên SynapseOCS & redirect presigned URL
│   │   ├── reports/           # CRUD & filter pollution reports trên SynapseBase
│   │   ├── campaigns/         # CRUD campaigns + join/leave participation
│   │   ├── outcomes/          # submit cleanup outcome (before/after)
│   │   └── admin/             # dashboard stats + moderation endpoints
│   ├── scripts/
│   │   └── seed.ts            # Khởi tạo database, collections, bucket & dữ liệu mẫu
│   ├── app.ts                 # Express app setup (CORS, Pino, routes, error handler)
│   └── server.ts              # Khởi động HTTP server từ env.PORT
├── tests/
│   └── e2e-flow.test.ts       # Supertest kiểm thử luồng nghiệp vụ xuyên suốt
├── .env.example
└── package.json
```

## 3. Biến Môi Trường (`.env.example`)
```env
NODE_ENV=development
PORT=4000
CORS_ORIGIN="http://localhost:5173"

# JWT cho người dùng Nature GO
JWT_SECRET="change-me-nature-go-secret-key"
JWT_EXPIRES_IN="7d"

# SynapseOne Platform (https://api.synapseone.space)
SYNAPSEONE_BASE_URL="https://api.synapseone.space"
SYNAPSEONE_API_KEY="synapseone_your_team_api_key"
SYNAPSEONE_BASE_DB="nature-go"
SYNAPSEONE_OCS_BUCKET="nature-go-images"
```

## 4. Checklist Nghiệp Vụ Quan Trọng
1. **Phân quyền hiển thị bản đồ (`GET /api/reports`)**:
   - Nếu là Guest hoặc User thường, chỉ query các report có `status` thuộc `["APPROVED", "RESOLVED"]`.
   - Admin có thể lọc tất cả trạng thái kể cả `PENDING` và `REJECTED`.
2. **Tham gia chiến dịch (`POST /api/campaigns/:id/join`)**:
   - Chỉ cho phép tham gia khi `campaign.status === "APPROVED"`.
   - Tạo document trong `campaign_participants` với ID `<campaignId>_<userId>` (nếu lỗi `409 document_exists` thì báo user đã tham gia rồi).
   - Dùng `natureDb.incrementDocument('cleanup_campaigns', id, { field: 'participantsCount', by: 1 })` để tăng bộ đếm an toàn.
3. **Xác minh kết quả dọn dẹp (`PATCH /api/admin/outcomes/:id/moderate`)**:
   - Khi `status === "VERIFIED"`, cập nhật đồng thời `cleanup_outcomes` (`status: "VERIFIED"`), `cleanup_campaigns` (`status: "COMPLETED"`), và nếu chiến dịch có `reportId` thì cập nhật `pollution_reports` (`status: "RESOLVED"`).

## 5. Lệnh Chạy & Kiểm Thử
```bash
npm install
npm run seed       # Tạo collections trên SynapseBase, bucket trên SynapseOCS & dữ liệu mẫu
npm run dev        # Chạy dev server (tsx watch src/server.ts)
npm test           # Chạy Vitest + Supertest
npm run build      # Compile TypeScript ra dist/
npm start          # Chạy production (node dist/server.js)
```
