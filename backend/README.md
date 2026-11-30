# Nature GO — Backend (`Node.js + Express + TypeScript`)

Tài liệu hướng dẫn độc lập dành cho **Backend Agent**. Triển khai REST API theo kiến trúc **Modular Monolith**, bám sát 100% hợp đồng tại `../docs/API.md` và schema tại `../docs/DATABASE.md`.

## 1. Tech Stack & Ràng Buộc Kiến Trúc
- **Runtime & Framework**: Node.js + Express + TypeScript
- **Architecture**: Modular Monolith (một service duy nhất, chia module theo domain)
- **Validation**: `zod` (validate toàn bộ body, query, params)
- **Logging**: `pino` + `pino-http` (không dùng `console.log`)
- **Database & ORM**: PostgreSQL hoặc MySQL + `prisma`
- **Auth**: `jsonwebtoken` + `bcryptjs` (1 hệ thống auth duy nhất cho `USER` và `ADMIN`)
- **Upload**: `multer` (lưu static tại `/uploads` và trả về URL chuẩn)
- **Testing**: `vitest` + `supertest`
- **Không sử dụng**: Docker, Microservices, Redis, Message Queue, WebSocket.

## 2. Cấu Trúc Modular Monolith
```text
backend/
├── prisma/
│   ├── schema.prisma          # Copy từ ../docs/DATABASE.md
│   └── seed.ts                # Seed admin@naturego.vn + dữ liệu mẫu
├── src/
│   ├── config/
│   │   ├── env.ts             # Validate biến môi trường bằng Zod
│   │   ├── logger.ts          # Cấu hình Pino
│   │   └── prisma.ts          # Singleton PrismaClient
│   ├── middlewares/
│   │   ├── auth.middleware.ts # Verify JWT -> gắn req.user
│   │   ├── role.middleware.ts # requireRole("ADMIN")
│   │   ├── validate.middleware.ts # Validate Zod schema
│   │   └── error.middleware.ts    # Chuẩn hóa JSON error response
│   ├── modules/
│   │   ├── auth/              # register, login, me
│   │   ├── users/             # update profile, my activities
│   │   ├── uploads/           # upload image multipart/form-data
│   │   ├── reports/           # CRUD & filter pollution reports
│   │   ├── campaigns/         # CRUD campaigns + join/leave participation
│   │   ├── outcomes/          # submit cleanup outcome (before/after)
│   │   └── admin/             # dashboard stats + moderation endpoints
│   ├── app.ts                 # Express app setup (CORS, Pino, static /uploads, routes, error handler)
│   └── server.ts              # Khởi động HTTP server từ env.PORT
├── tests/
│   └── e2e-flow.test.ts       # Supertest kiểm thử luồng nghiệp vụ xuyên suốt
├── .env.example
└── package.json
```

## 3. Checklist Nghiệp Vụ Quan Trọng
1. **Phân quyền hiển thị bản đồ (`GET /api/reports`)**:
   - Nếu là Guest hoặc User thường và không truyền filter đặc biệt, chỉ trả về các report có `status` thuộc `["APPROVED", "RESOLVED"]`.
   - Admin có thể lọc tất cả trạng thái kể cả `PENDING` và `REJECTED`.
2. **Tham gia chiến dịch (`POST /api/campaigns/:id/join`)**:
   - Chỉ cho phép tham gia khi `campaign.status === "APPROVED"`.
   - Kiểm tra `participantsCount < maxParticipants`; nếu đầy trả về `400 BAD_REQUEST`.
   - Chống đăng ký trùng lặp (đã có `@@unique([userId, campaignId])` trong DB).
3. **Xác minh kết quả dọn dẹp (`PATCH /api/admin/outcomes/:id/moderate`)**:
   - Dùng `prisma.$transaction`: khi `status === "VERIFIED"`, cập nhật đồng thời `CleanupOutcome.status = "VERIFIED"`, `CleanupCampaign.status = "COMPLETED"`, và nếu `campaign.reportId != null` thì cập nhật `PollutionReport.status = "RESOLVED"`.

## 4. Lệnh Chạy & Kiểm Thử
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
npm run dev        # Chạy dev server (tsx watch src/server.ts)
npm test           # Chạy Vitest + Supertest
npm run build      # Compile TypeScript ra dist/
npm start          # Chạy production (node dist/server.js)
```
