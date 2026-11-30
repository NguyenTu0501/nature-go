# SYNAPSEONE API & SDK — Hướng Dẫn Tích Hợp Chính Thức

- **API Gateway**: `https://api.synapseone.space` (Local Docker Compose: `http://localhost:8080`)
- **Console & Docs**: `https://cloud.synapseone.space/docs`
- **SDK chính thức**: `npm install @synapseone/sdk`

## 1. Các Dịch Vụ SynapseOne Sử Dụng Cho Nature GO (MVP)
Theo kiến trúc dự án (không Docker, không Queue/Faststore/WebSocket), Nature GO chỉ sử dụng **4 thành phần** của SynapseOne:
1. **IAM & API Keys**: Xác thực Backend với SynapseOne bằng header `X-API-Key: synapseone_...` (sử dụng API Key được BTC phát cho đội).
2. **SynapseBase (`/v1/base`)**: Cơ sở dữ liệu Document & GeoJSON để lưu toàn bộ `users`, `pollution_reports`, `cleanup_campaigns`, `campaign_participants`, `cleanup_outcomes`.
3. **SynapseOCS (`/v1/ocs`)**: Object Cloud Storage (S3-compatible) để lưu hình ảnh hiện trường và ảnh Trước/Sau (`Before/After`).
4. **Synapse Tunnel (`/v1/tunnel` — tùy chọn lúc demo)**: Expose ứng dụng chạy local (`localhost`) ra internet qua outbound WebSocket mà không cần mở port mạng.

> **Scopes cần có trên SynapseOne API Key**: `base:read`, `base:write`, `base:delete`, `storage:read`, `storage:write`, `storage:delete` (hoặc `*`).

---

## 2. Khởi Tạo SDK Trong Backend (`@synapseone/sdk`)

```ts
import { SynapseOneClient } from '@synapseone/sdk';

export const synapse = new SynapseOneClient({
  baseUrl: process.env.SYNAPSEONE_BASE_URL || 'https://api.synapseone.space',
  apiKey: process.env.SYNAPSEONE_API_KEY!,
  timeoutMs: 15000,
  maxAttempts: 3,
});

export const natureDb = synapse.base.database(
  process.env.SYNAPSEONE_BASE_DB || 'nature-go'
);
```

---

## 3. Tham Chiếu SynapseBase (`/v1/base`)

### 3.1. Quản lý Database & Collection
- **Tạo database**: `POST /v1/base/databases` -> `{ "name": "nature-go", "description": "Nature GO MVP" }`
- **Tạo collection**: `POST /v1/base/databases/nature-go/collections` -> `{ "name": "pollution_reports" }`
- **SDK**:
  ```ts
  await synapse.base.createDatabase({ name: 'nature-go' });
  await natureDb.createCollection({ name: 'pollution_reports' });
  ```

### 3.2. CRUD & Query Document
- **Tạo document**: `POST /v1/base/databases/nature-go/collections/:collection/documents`
  - Payload: `{ "id": "rep_01", "data": { ... } }` (Trả về `409 document_exists` nếu trùng `id`).
- **Đọc 1 document**: `GET /v1/base/databases/nature-go/collections/:collection/documents/:id`
- **Cập nhật một phần (Patch)**: `PATCH /v1/base/databases/nature-go/collections/:collection/documents/:id`
  - Payload: `{ "data": { "status": "APPROVED" } }`
- **Truy vấn (Query)**: `POST /v1/base/databases/nature-go/collections/:collection/query`
  - Hỗ trợ toán tử: `eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `in`, `nin`, `contains`, `startsWith`, `endsWith`, `exists`, cùng nhóm logic `and` / `or` / `not`.
  - Ví dụ lấy danh sách báo cáo đã duyệt:
    ```ts
    const page = await natureDb.queryDocuments('pollution_reports', {
      where: { status: { in: ['APPROVED', 'RESOLVED'] } },
      orderBy: [{ field: 'createdAt', direction: 'desc' }],
      limit: 50,
    });
    ```
- **Tăng/giảm số nguyên tử (Atomic Increment)**:
  - `POST /v1/base/databases/nature-go/collections/cleanup_campaigns/documents/:id/increment`
  - Payload: `{ "field": "participantsCount", "by": 1 }`

---

## 4. Tham Chiếu SynapseOCS (`/v1/ocs`) — Lưu Trữ Hình Ảnh

### 4.1. Luồng Upload & Hiển Thị Ảnh
- **Bước 1 — Tạo bucket (1 lần khi seed)**:
  ```ts
  await synapse.ocs.createBucket('nature-go-images', {
    quotaBytes: 1073741824, // 1 GB
  });
  ```
- **Bước 2 — Upload file nhị phân (từ `multer` buffer)**:
  - Route Gateway: `PUT /v1/ocs/buckets/nature-go-images/objects/<key>`
  - SDK:
    ```ts
    await synapse.ocs.putObject('nature-go-images', key, file.buffer, {
      contentType: file.mimetype,
    });
    ```
- **Bước 3 — Tạo Presigned URL để hiển thị trên trình duyệt**:
  - Route Gateway: `POST /v1/ocs/buckets/nature-go-images/presign`
  - Body: `{ "key": "images/photo.jpg", "method": "GET", "expiresIn": 900 }`
  - SDK:
    ```ts
    const signed = await synapse.ocs.presign('nature-go-images', key, {
      method: 'GET',
      expiresIn: 900,
    });
    // signed.url trỏ tới route công khai /v1/ocs/signed/... không cần Authorization header
    ```

---

## 5. Tham Chiếu Synapse Tunnel (`/v1/tunnel` — Tùy Chọn Khi Demo)
Nếu chạy Backend & Frontend trên máy cá nhân và muốn chia sẻ link public cho ban giám khảo chấm điểm:
1. Mở Console SynapseOne -> **Synapse Tunnel** (`/tunnel`) -> tạo tunnel trỏ về local app (ví dụ `http://localhost:5173`).
2. Chạy CLI trên máy local:
   ```bash
   npm install -g @synapseone/cli@latest
   export SYNAPSETUNNEL_CONNECTOR_TOKEN="st_..."
   synapseone tunnel run <connector-id> --server-url https://tunnel.synapseone.space
   ```
