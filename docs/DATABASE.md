# DATABASE SCHEMA — Nature GO (MVP)

Hệ thống sử dụng **một cơ sở dữ liệu quan hệ duy nhất** (PostgreSQL hoặc MySQL trên SynapseOne PaaS), quản lý thông qua **Prisma ORM**.

## 1. Sơ Đồ Quan Hệ (ERD Tổng Quan)
```text
User (1) ──────< (N) PollutionReport (1) ──────< (N) CleanupCampaign
 │                                                      │
 ├──────< (N) CampaignParticipant >─────────────────────┤
 │                                                      │
 └──────< (N) CleanupOutcome (1) ───────────────────────┘
```

## 2. Prisma Schema Chuẩn (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql" // Đổi sang "mysql" nếu dùng MySQL trên SynapseOne
  url      = env("DATABASE_URL")
}

enum UserRole {
  USER
  ADMIN
}

enum SeverityLevel {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum ReportStatus {
  PENDING
  APPROVED
  REJECTED
  RESOLVED
}

enum CampaignStatus {
  PENDING
  APPROVED
  REJECTED
  COMPLETED
}

enum OutcomeStatus {
  PENDING
  VERIFIED
  REJECTED
}

model User {
  id           String   @id @default(cuid())
  fullName     String
  email        String   @unique
  passwordHash String
  role         UserRole @default(USER)
  avatarUrl    String?
  bio          String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  reports            PollutionReport[]
  organizedCampaigns CleanupCampaign[]     @relation("CampaignOrganizer")
  participations     CampaignParticipant[]
  submittedOutcomes  CleanupOutcome[]
}

model PollutionReport {
  id          String        @id @default(cuid())
  title       String
  description String        @db.Text
  severity    SeverityLevel @default(MEDIUM)
  status      ReportStatus  @default(PENDING)
  latitude    Float
  longitude   Float
  address     String
  imageUrl    String
  adminNote   String?
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt

  reporterId String
  reporter   User   @relation(fields: [reporterId], references: [id], onDelete: Cascade)

  campaigns CleanupCampaign[]

  @@index([status, severity])
}

model CleanupCampaign {
  id              String         @id @default(cuid())
  title           String
  description     String         @db.Text
  status          CampaignStatus @default(PENDING)
  startDate       DateTime
  endDate         DateTime
  locationName    String
  latitude        Float
  longitude       Float
  maxParticipants Int            @default(20)
  coverImageUrl   String?
  adminNote       String?
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  organizerId String
  organizer   User   @relation("CampaignOrganizer", fields: [organizerId], references: [id], onDelete: Cascade)

  reportId String?
  report   PollutionReport? @relation(fields: [reportId], references: [id], onDelete: SetNull)

  participants CampaignParticipant[]
  outcome      CleanupOutcome?

  @@index([status, startDate])
}

model CampaignParticipant {
  id         String   @id @default(cuid())
  joinedAt   DateTime @default(now())

  userId     String
  user       User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  campaignId String
  campaign   CleanupCampaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)

  @@unique([userId, campaignId])
}

model CleanupOutcome {
  id               String        @id @default(cuid())
  summary          String        @db.Text
  wasteCollectedKg Float?
  beforeImageUrl   String
  afterImageUrl    String
  status           OutcomeStatus @default(PENDING)
  adminNote        String?
  createdAt        DateTime      @default(now())
  updatedAt        DateTime      @updatedAt

  campaignId  String          @unique
  campaign    CleanupCampaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)

  submittedById String
  submittedBy   User          @relation(fields: [submittedById], references: [id], onDelete: Cascade)
}
```

## 3. Dữ Liệu Seed Mẫu Bắt Buộc (`prisma/seed.ts`)
Để demo hackathon thuận tiện, script seed nên tạo sẵn:
1. **1 tài khoản Admin**: `admin@naturego.vn` / `Admin@123` (`role: ADMIN`).
2. **2 tài khoản User**: `user1@naturego.vn` / `User@123`, `user2@naturego.vn` / `User@123`.
3. **4-5 Pollution Reports** quanh khu vực Đà Nẵng (3 `APPROVED`, 1 `RESOLVED`, 1 `PENDING`) để bản đồ tương tác có ngay điểm hiển thị đẹp mắt.
4. **2 Cleanup Campaigns** (1 `APPROVED` đang mở đăng ký, 1 `COMPLETED` kèm `CleanupOutcome` đã `VERIFIED` có ảnh Trước/Sau).
