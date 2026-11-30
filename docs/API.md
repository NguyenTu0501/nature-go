# API CONTRACT — Nature GO REST API (v1.0 MVP)

> **Mục đích**: Tài liệu hợp đồng chung giữa Frontend và Backend. Cả hai bên bám sát 100% cấu trúc request/response dưới đây để phát triển song song không cần đợi nhau.

## 1. Quy Ước Chung
- **Base URL**: `/api` (Local: `http://localhost:4000/api`)
- **Authentication**: Header `Authorization: Bearer <access_token>` (JWT của ứng dụng Nature GO)
- **Response Thành Công**:
```json
{
  "success": true,
  "data": {},
  "message": "Optional success message"
}
```
- **Response Lỗi**:
```json
{
  "success": false,
  "error": {
    "code": "BAD_REQUEST | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | VALIDATION_ERROR | INTERNAL_ERROR",
    "message": "Mô tả lỗi ngắn gọn dễ hiểu",
    "details": []
  }
}
```

## 2. Enums Dùng Chung
- `UserRole`: `"USER" | "ADMIN"`
- `SeverityLevel`: `"LOW" | "MEDIUM" | "HIGH" | "CRITICAL"`
- `ReportStatus`: `"PENDING" | "APPROVED" | "REJECTED" | "RESOLVED"`
- `CampaignStatus`: `"PENDING" | "APPROVED" | "REJECTED" | "COMPLETED"`
- `OutcomeStatus`: `"PENDING" | "VERIFIED" | "REJECTED"`

---

## 3. Endpoints Chi Tiết

### 3.1. Authentication & Users
#### `POST /api/auth/register` (Guest)
- **Request Body**:
```json
{
  "fullName": "Nguyễn Văn A",
  "email": "user@example.com",
  "password": "Password123"
}
```
- **Response `201`**:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "usr_01",
      "fullName": "Nguyễn Văn A",
      "email": "user@example.com",
      "role": "USER",
      "avatarUrl": null,
      "bio": null,
      "createdAt": "2026-11-30T06:00:00.000Z"
    }
  }
}
```

#### `POST /api/auth/login` (Guest)
- **Request Body**: `{ "email": "user@example.com", "password": "Password123" }`
- **Response `200`**: Trả về `{ token, user }` giống `/register`.

#### `GET /api/auth/me` (User, Admin)
- **Response `200`**: Trả về `{ user }` hiện tại.

#### `PATCH /api/users/me` (User, Admin)
- **Request Body**:
```json
{
  "fullName": "Nguyễn Văn A",
  "avatarUrl": "/api/uploads/file/avatars/usr_01.jpg",
  "bio": "Yêu môi trường xanh tại Đà Nẵng"
}
```
- **Response `200`**: Trả về `{ user }` đã cập nhật.

#### `GET /api/users/me/activities` (User, Admin)
- **Response `200`**:
```json
{
  "success": true,
  "data": {
    "reports": [
      {
        "id": "rep_01",
        "title": "Rác thải nhựa ven bãi biển Mỹ Khê",
        "severity": "HIGH",
        "status": "APPROVED",
        "address": "Ngũ Hành Sơn, Đà Nẵng",
        "imageUrl": "/api/uploads/file/reports/sample-1.jpg",
        "createdAt": "2026-11-30T06:00:00.000Z"
      }
    ],
    "joinedCampaigns": [
      {
        "id": "cmp_01",
        "title": "Chủ nhật xanh dọn sạch bãi biển",
        "status": "APPROVED",
        "startDate": "2026-12-06T07:30:00.000Z",
        "locationName": "Bãi biển Mỹ Khê",
        "participantsCount": 14,
        "maxParticipants": 30
      }
    ]
  }
}
```

---

### 3.2. Uploads (SynapseOCS Proxy)
#### `POST /api/uploads/image` (User, Admin)
- **Content-Type**: `multipart/form-data` với field `file` (JPG/PNG/WEBP, tối đa 5MB).
- **Hành vi Backend**: Upload file lên **SynapseOCS** (`nature-go-images` bucket) và trả về đường dẫn proxy ổn định.
- **Response `201`**:
```json
{
  "success": true,
  "data": {
    "key": "images/1732948200-beach-trash.jpg",
    "url": "/api/uploads/file/images/1732948200-beach-trash.jpg"
  }
}
```

#### `GET /api/uploads/file/*` (Public — không cần auth header để thẻ `<img>` tải trực tiếp)
- **Hành vi Backend**: Gọi `synapse.ocs.presign(bucket, key, { method: 'GET', expiresIn: 900 })` và trả về `302 Redirect` sang `signed.url`.

---

### 3.3. Pollution Reports
#### `GET /api/reports` (Guest, User, Admin)
- **Query Params**:
  - `status` (optional): mặc định với Guest/User chỉ trả về `APPROVED,RESOLVED`; Admin có thể truyền `PENDING` hoặc `ALL`.
  - `severity` (optional): `LOW | MEDIUM | HIGH | CRITICAL`
  - `search` (optional): từ khóa tìm kiếm theo tiêu đề/địa chỉ.
- **Response `200`**:
```json
{
  "success": true,
  "data": [
    {
      "id": "rep_01",
      "title": "Bãi rác tự phát ven kênh",
      "description": "Nhiều túi nilon và xà bần gây tắc dòng chảy.",
      "severity": "HIGH",
      "status": "APPROVED",
      "latitude": 16.0544,
      "longitude": 108.2022,
      "address": "Đường Lê Văn Hiến, Ngũ Hành Sơn, Đà Nẵng",
      "imageUrl": "/api/uploads/file/reports/sample-1.jpg",
      "reporter": {
        "id": "usr_01",
        "fullName": "Nguyễn Văn A"
      },
      "createdAt": "2026-11-30T06:00:00.000Z"
    }
  ]
}
```

#### `GET /api/reports/:id` (Guest, User, Admin)
- **Response `200`**: Chi tiết `PollutionReport` kèm danh sách `campaigns` liên quan tới báo cáo này.

#### `POST /api/reports` (User, Admin)
- **Request Body**:
```json
{
  "title": "Bãi rác tự phát ven kênh",
  "description": "Mô tả chi tiết hiện trạng ô nhiễm...",
  "severity": "HIGH",
  "latitude": 16.0544,
  "longitude": 108.2022,
  "address": "Ngũ Hành Sơn, Đà Nẵng",
  "imageUrl": "/api/uploads/file/images/1732948200-beach-trash.jpg"
}
```
- **Response `201`**: Trả về report mới tạo với `status: "PENDING"`.

---

### 3.4. Cleanup Campaigns & Participation
#### `GET /api/campaigns` (Guest, User, Admin)
- **Query Params**: `status` (mặc định trả về `APPROVED,COMPLETED`; Admin có thể truyền `PENDING` hoặc `ALL`), `reportId` (optional).
- **Response `200`**:
```json
{
  "success": true,
  "data": [
    {
      "id": "cmp_01",
      "title": "Dọn sạch điểm ô nhiễm ven kênh",
      "description": "Trang bị bao tay, bao tải và phân loại rác tại nguồn.",
      "status": "APPROVED",
      "startDate": "2026-12-05T07:00:00.000Z",
      "endDate": "2026-12-05T10:30:00.000Z",
      "locationName": "Kênh Hòa Quý, Đà Nẵng",
      "latitude": 16.0123,
      "longitude": 108.2456,
      "maxParticipants": 25,
      "participantsCount": 12,
      "coverImageUrl": "/api/uploads/file/campaigns/campaign-1.jpg",
      "reportId": "rep_01",
      "organizer": {
        "id": "usr_01",
        "fullName": "Nguyễn Văn A"
      },
      "createdAt": "2026-11-30T06:30:00.000Z"
    }
  ]
}
```

#### `GET /api/campaigns/:id` (Guest, User, Admin)
- **Response `200`**: Chi tiết chiến dịch kèm:
  - `participants`: danh sách `{ id, fullName, avatarUrl, joinedAt }`
  - `isJoined`: `boolean` (tính theo token người dùng hiện tại, `false` nếu Guest)
  - `outcome`: object `CleanupOutcome` nếu đã nộp, hoặc `null`.

#### `POST /api/campaigns` (User, Admin)
- **Request Body**:
```json
{
  "title": "Dọn sạch điểm ô nhiễm ven kênh",
  "description": "Chi tiết kế hoạch dọn dẹp...",
  "startDate": "2026-12-05T07:00:00.000Z",
  "endDate": "2026-12-05T10:30:00.000Z",
  "locationName": "Kênh Hòa Quý, Đà Nẵng",
  "latitude": 16.0123,
  "longitude": 108.2456,
  "maxParticipants": 25,
  "coverImageUrl": "/api/uploads/file/campaigns/campaign-1.jpg",
  "reportId": "rep_01"
}
```
- **Response `201`**: Trả về campaign mới tạo với `status: "PENDING"`.

#### `POST /api/campaigns/:id/join` (User, Admin)
- **Response `200`**: `{ "joined": true, "participantsCount": 13 }` (Lỗi `400` nếu đã đủ `maxParticipants` hoặc campaign chưa `APPROVED`).

#### `DELETE /api/campaigns/:id/leave` (User, Admin)
- **Response `200`**: `{ "joined": false, "participantsCount": 12 }`.

---

### 3.5. Cleanup Outcomes
#### `POST /api/campaigns/:id/outcome` (User, Admin — người tạo hoặc thành viên chiến dịch)
- **Request Body**:
```json
{
  "summary": "Đã thu gom 15 bao rác thải nhựa và phát quang bụi rậm.",
  "wasteCollectedKg": 45.5,
  "beforeImageUrl": "/api/uploads/file/outcomes/before-1.jpg",
  "afterImageUrl": "/api/uploads/file/outcomes/after-1.jpg"
}
```
- **Response `201`**: Trả về outcome mới tạo với `status: "PENDING"`.

---

### 3.6. Admin Dashboard & Moderation
#### `GET /api/admin/stats` (Admin)
- **Response `200`**:
```json
{
  "success": true,
  "data": {
    "totalReports": 24,
    "pendingReports": 4,
    "resolvedReports": 11,
    "totalCampaigns": 9,
    "pendingCampaigns": 2,
    "pendingOutcomes": 1,
    "totalParticipants": 148
  }
}
```

#### `GET /api/admin/moderation-queue` (Admin)
- **Response `200`**: Trả về `{ pendingReports: [...], pendingCampaigns: [...], pendingOutcomes: [...] }` để Admin Dashboard tải gọn trong 1 request.

#### `PATCH /api/admin/reports/:id/moderate` (Admin)
- **Request Body**: `{ "status": "APPROVED | REJECTED", "adminNote": "Ghi chú tùy chọn" }`
- **Response `200`**: Trả về report đã cập nhật trạng thái.

#### `PATCH /api/admin/campaigns/:id/moderate` (Admin)
- **Request Body**: `{ "status": "APPROVED | REJECTED", "adminNote": "Ghi chú tùy chọn" }`
- **Response `200`**: Trả về campaign đã cập nhật trạng thái.

#### `PATCH /api/admin/outcomes/:id/moderate` (Admin)
- **Request Body**: `{ "status": "VERIFIED | REJECTED", "adminNote": "Ghi chú tùy chọn" }`
- **Side Effect bắt buộc**: Nếu `status === "VERIFIED"`, cập nhật `Campaign.status = "COMPLETED"` và cập nhật `PollutionReport.status = "RESOLVED"` (nếu chiến dịch gắn với `reportId`).
- **Response `200`**: Trả về outcome đã cập nhật.
