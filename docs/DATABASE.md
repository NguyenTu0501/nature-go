# DATABASE SCHEMA — Nature GO trên SynapseBase

Hệ thống sử dụng **SynapseBase** (Document & GeoJSON Database của SynapseOne) thông qua `@synapseone/sdk` (`client.base.database('nature-go')`), không cần cài đặt PostgreSQL/MySQL rời.

## 1. Tổ Chức Namespace & Collections
- **Database name**: `nature-go`
- **5 Collections chính**:
  1. `users`
  2. `pollution_reports`
  3. `cleanup_campaigns`
  4. `campaign_participants`
  5. `cleanup_outcomes`

```text
Database: "nature-go"
 ├── Collection: "users"
 ├── Collection: "pollution_reports"
 ├── Collection: "cleanup_campaigns"
 ├── Collection: "campaign_participants"  (document id = "<campaignId>_<userId>" để chống trùng lặp tự nhiên)
 └── Collection: "cleanup_outcomes"       (document id = "<campaignId>" để đảm bảo 1 campaign = 1 outcome)
```

## 2. Cấu Trúc JSON Document Từng Collection

### 2.1. Collection `users`
- **Document ID**: `usr_<cuid/nanoid>`
```json
{
  "id": "usr_admin_01",
  "fullName": "Quản Trị Viên Nature GO",
  "email": "admin@naturego.vn",
  "passwordHash": "$2b$10$...",
  "role": "ADMIN",
  "avatarUrl": null,
  "bio": "Điều phối viên cộng đồng xanh Đà Nẵng",
  "createdAt": "2026-11-30T06:00:00.000Z",
  "updatedAt": "2026-11-30T06:00:00.000Z"
}
```

### 2.2. Collection `pollution_reports`
- **Document ID**: `rep_<cuid/nanoid>`
```json
{
  "id": "rep_01",
  "title": "Bãi rác tự phát ven kênh Hòa Quý",
  "description": "Nhiều túi nilon, hộp xốp và phế thải xây dựng dọc bờ kênh.",
  "severity": "HIGH",
  "status": "APPROVED",
  "latitude": 16.0123,
  "longitude": 108.2456,
  "address": "Phường Hòa Quý, Quận Ngũ Hành Sơn, Đà Nẵng",
  "imageUrl": "/api/uploads/file/seed/report-1.jpg",
  "reporterId": "usr_user_01",
  "reporterName": "Nguyễn Minh Quân",
  "adminNote": null,
  "createdAt": "2026-11-30T06:00:00.000Z",
  "updatedAt": "2026-11-30T06:00:00.000Z"
}
```
> *Mẹo mở rộng*: Có thể đồng bộ thêm feature vào endpoint GeoJSON của SynapseBase (`/v1/base/databases/nature-go/collections/pollution_reports/geo/features`) với `Point([longitude, latitude])` để truy vấn bán kính `near` trong tương lai.

### 2.3. Collection `cleanup_campaigns`
- **Document ID**: `cmp_<cuid/nanoid>`
```json
{
  "id": "cmp_01",
  "title": "Chủ nhật xanh: Làm sạch kênh Hòa Quý",
  "description": "Tập trung lúc 7h00, phát bao tay và túi phân loại rác.",
  "status": "APPROVED",
  "startDate": "2026-12-06T00:00:00.000Z",
  "endDate": "2026-12-06T03:30:00.000Z",
  "locationName": "Bờ kênh Hòa Quý, Ngũ Hành Sơn, Đà Nẵng",
  "latitude": 16.0123,
  "longitude": 108.2456,
  "maxParticipants": 30,
  "participantsCount": 1,
  "coverImageUrl": "/api/uploads/file/seed/campaign-1.jpg",
  "reportId": "rep_01",
  "organizerId": "usr_user_01",
  "organizerName": "Nguyễn Minh Quân",
  "adminNote": null,
  "createdAt": "2026-11-30T06:30:00.000Z",
  "updatedAt": "2026-11-30T06:30:00.000Z"
}
```
> *Atomic Counter*: Khi user join/leave chiến dịch, dùng `db.incrementDocument('cleanup_campaigns', campaignId, { field: 'participantsCount', by: 1 })` (hoặc `-1`) để tránh race condition.

### 2.4. Collection `campaign_participants`
- **Document ID**: `<campaignId>_<userId>` (SynapseBase tự động từ chối `409 document_exists` nếu user bấm join 2 lần!)
```json
{
  "id": "cmp_01_usr_user_02",
  "campaignId": "cmp_01",
  "campaignTitle": "Chủ nhật xanh: Làm sạch kênh Hòa Quý",
  "userId": "usr_user_02",
  "userFullName": "Trần Thu Hà",
  "userAvatarUrl": null,
  "joinedAt": "2026-11-30T07:00:00.000Z"
}
```

### 2.5. Collection `cleanup_outcomes`
- **Document ID**: `<campaignId>` (Đảm bảo mỗi chiến dịch chỉ nộp 1 báo cáo kết quả)
```json
{
  "id": "cmp_01",
  "campaignId": "cmp_01",
  "campaignTitle": "Chủ nhật xanh: Làm sạch kênh Hòa Quý",
  "reportId": "rep_01",
  "summary": "Đã thu gom 18 bao rác nhựa và khơi thông 50m dòng chảy.",
  "wasteCollectedKg": 52.0,
  "beforeImageUrl": "/api/uploads/file/seed/before-1.jpg",
  "afterImageUrl": "/api/uploads/file/seed/after-1.jpg",
  "status": "PENDING",
  "submittedById": "usr_user_01",
  "submittedByName": "Nguyễn Minh Quân",
  "adminNote": null,
  "createdAt": "2026-12-06T04:00:00.000Z",
  "updatedAt": "2026-12-06T04:00:00.000Z"
}
```

## 3. Dữ Liệu Seed Mẫu Bắt Buộc (`src/scripts/seed.ts`)
Script seed gọi SDK SynapseOne để khởi tạo database `nature-go`, 5 collections, bucket `nature-go-images`, và chèn sẵn:
1. **1 Admin**: `admin@naturego.vn` / `Admin@123` (`role: "ADMIN"`).
2. **2 Users**: `user1@naturego.vn` / `User@123`, `user2@naturego.vn` / `User@123`.
3. **4 Pollution Reports** quanh Đà Nẵng (Mỹ Khê, Kênh Hòa Quý, Bán đảo Sơn Trà, Cầu Rồng — gồm `APPROVED`, `RESOLVED`, `PENDING`).
4. **2 Cleanup Campaigns** (1 `APPROVED`, 1 `COMPLETED` kèm `CleanupOutcome` đã `VERIFIED`).
