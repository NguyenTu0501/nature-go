import type {
  Campaign,
  CampaignParticipant,
  CleanupOutcome,
  PollutionReport,
  User,
} from '../types/api'

export const MOCK_USERS: Array<User & { password: string }> = [
  {
    id: 'usr_01',
    fullName: 'Nguyễn Văn A',
    email: 'user@example.com',
    password: 'Password123',
    role: 'USER',
    avatarUrl: null,
    bio: 'Yêu môi trường xanh tại Đà Nẵng',
    createdAt: '2026-11-30T06:00:00.000Z',
  },
  {
    id: 'adm_01',
    fullName: 'Quản trị viên Nature GO',
    email: 'admin@naturego.vn',
    password: 'Password123',
    role: 'ADMIN',
    avatarUrl: null,
    bio: 'Điều phối kiểm duyệt & chiến dịch cộng đồng Đà Nẵng',
    createdAt: '2026-11-28T04:00:00.000Z',
  },
]

export const INITIAL_MOCK_REPORTS: PollutionReport[] = [
  {
    id: 'rep_01',
    title: 'Bãi rác tự phát ven kênh',
    description:
      'Nhiều túi nilon, chai nhựa và xà bần tích tụ dọc bờ kênh gây tắc dòng chảy và bốc mùi vào giờ nắng nóng. Cần cộng đồng hỗ trợ thu gom và phân loại sớm.',
    severity: 'HIGH',
    status: 'APPROVED',
    latitude: 16.0544,
    longitude: 108.2022,
    address: 'Đường Lê Văn Hiến, Ngũ Hành Sơn, Đà Nẵng',
    imageUrl: '/api/uploads/file/reports/sample-1.jpg',
    reporter: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-11-30T06:00:00.000Z',
  },
  {
    id: 'rep_02',
    title: 'Rác thải nhựa dạt vào bãi biển Mỹ Khê',
    description:
      'Sau đợt triều cường, nhiều lưới đánh cá cũ, hộp xốp và chai nhựa dạt vào đoạn bờ cát gần công viên Biển Đông.',
    severity: 'MEDIUM',
    status: 'APPROVED',
    latitude: 16.0604,
    longitude: 108.2468,
    address: 'Bãi biển Mỹ Khê, Sơn Trà, Đà Nẵng',
    imageUrl: '/api/uploads/file/reports/sample-2.jpg',
    reporter: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-11-29T14:20:00.000Z',
  },
  {
    id: 'rep_03',
    title: 'Điểm đổ trộm rác thải công nghiệp nhẹ',
    description:
      'Khu vực đất trống gần đường Nguyễn Tất Thành xuất hiện nhiều bao tải chứa vật liệu nhựa và sơn thải, có nguy cơ rò rỉ xuống cống thoát nước.',
    severity: 'CRITICAL',
    status: 'APPROVED',
    latitude: 16.0785,
    longitude: 108.1652,
    address: 'Phường Hòa Minh, Liên Chiểu, Đà Nẵng',
    imageUrl: '/api/uploads/file/reports/sample-3.jpg',
    reporter: {
      id: 'usr_02',
      fullName: 'Trần Minh Khôi',
    },
    createdAt: '2026-11-28T09:15:00.000Z',
  },
  {
    id: 'rep_04',
    title: 'Kênh thoát nước khu vực Hòa Quý',
    description:
      'Điểm tập kết rác sinh hoạt cũ bên bờ kênh đã được nhóm tình nguyện viên thu gom sạch sẽ và lắp biển nhắc nhở giữ gìn vệ sinh.',
    severity: 'LOW',
    status: 'RESOLVED',
    latitude: 16.0123,
    longitude: 108.2456,
    address: 'Kênh Hòa Quý, Ngũ Hành Sơn, Đà Nẵng',
    imageUrl: '/api/uploads/file/reports/sample-4.jpg',
    reporter: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-11-25T07:45:00.000Z',
  },
  {
    id: 'rep_05',
    title: 'Túi nilon tồn đọng quanh công viên Thanh Niên',
    description:
      'Khu vực bãi cỏ phía sau sân bóng có nhiều vỏ chai nhựa và túi nilon sau cuối tuần.',
    severity: 'MEDIUM',
    status: 'PENDING',
    latitude: 16.0341,
    longitude: 108.2194,
    address: 'Công viên Thanh Niên, Cẩm Lệ, Đà Nẵng',
    imageUrl: '/api/uploads/file/reports/sample-2.jpg',
    reporter: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-12-01T10:00:00.000Z',
  },
]

export const INITIAL_MOCK_CAMPAIGNS: Campaign[] = [
  {
    id: 'cmp_01',
    title: 'Dọn sạch điểm ô nhiễm ven kênh',
    description: 'Trang bị bao tay, bao tải và phân loại rác tại nguồn.',
    status: 'APPROVED',
    startDate: '2026-12-05T07:00:00.000Z',
    endDate: '2026-12-05T10:30:00.000Z',
    locationName: 'Kênh Hòa Quý, Đà Nẵng',
    latitude: 16.0123,
    longitude: 108.2456,
    maxParticipants: 25,
    participantsCount: 12,
    coverImageUrl: '/api/uploads/file/campaigns/campaign-1.jpg',
    reportId: 'rep_01',
    organizer: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-11-30T06:30:00.000Z',
  },
  {
    id: 'cmp_02',
    title: 'Chủ nhật xanh dọn sạch bãi biển',
    description: 'Thu gom rác thải nhựa dọc bãi biển Mỹ Khê vào sáng cuối tuần.',
    status: 'APPROVED',
    startDate: '2026-12-06T07:30:00.000Z',
    endDate: '2026-12-06T10:00:00.000Z',
    locationName: 'Bãi biển Mỹ Khê, Sơn Trà, Đà Nẵng',
    latitude: 16.0604,
    longitude: 108.2468,
    maxParticipants: 30,
    participantsCount: 14,
    coverImageUrl: '/api/uploads/file/campaigns/campaign-2.jpg',
    reportId: 'rep_02',
    organizer: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-11-29T16:00:00.000Z',
  },
  {
    id: 'cmp_03',
    title: 'Thu gom rác thải nhựa khu vực Liên Chiểu',
    description: 'Huy động sinh viên và người dân dọn dẹp khu đất trống gần Nguyễn Tất Thành.',
    status: 'PENDING',
    startDate: '2026-12-12T07:00:00.000Z',
    endDate: '2026-12-12T10:00:00.000Z',
    locationName: 'Phường Hòa Minh, Liên Chiểu, Đà Nẵng',
    latitude: 16.0785,
    longitude: 108.1652,
    maxParticipants: 20,
    participantsCount: 1,
    coverImageUrl: '/api/uploads/file/campaigns/campaign-1.jpg',
    reportId: 'rep_03',
    organizer: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-12-01T11:20:00.000Z',
  },
  {
    id: 'cmp_04',
    title: 'Làm sạch kênh thoát nước Hòa Quý',
    description: 'Chiến dịch đã hoàn tất thu gom 15 bao rác nhựa và phát quang bụi rậm.',
    status: 'COMPLETED',
    startDate: '2026-11-26T07:00:00.000Z',
    endDate: '2026-11-26T10:30:00.000Z',
    locationName: 'Kênh Hòa Quý, Ngũ Hành Sơn, Đà Nẵng',
    latitude: 16.0123,
    longitude: 108.2456,
    maxParticipants: 20,
    participantsCount: 18,
    coverImageUrl: '/api/uploads/file/reports/sample-4.jpg',
    reportId: 'rep_04',
    organizer: {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
    },
    createdAt: '2026-11-25T09:00:00.000Z',
  },
]

export const INITIAL_MOCK_PARTICIPANTS: Record<string, CampaignParticipant[]> = {
  cmp_01: [
    {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
      avatarUrl: null,
      joinedAt: '2026-11-30T07:00:00.000Z',
    },
    {
      id: 'usr_02',
      fullName: 'Trần Minh Khôi',
      avatarUrl: null,
      joinedAt: '2026-11-30T08:15:00.000Z',
    },
  ],
  cmp_02: [
    {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
      avatarUrl: null,
      joinedAt: '2026-11-30T09:00:00.000Z',
    },
  ],
  cmp_04: [
    {
      id: 'usr_01',
      fullName: 'Nguyễn Văn A',
      avatarUrl: null,
      joinedAt: '2026-11-25T10:00:00.000Z',
    },
  ],
}

export const INITIAL_MOCK_OUTCOMES: CleanupOutcome[] = [
  {
    id: 'out_01',
    campaignId: 'cmp_04',
    summary: 'Đã thu gom 15 bao rác thải nhựa và phát quang bụi rậm ven kênh.',
    wasteCollectedKg: 45.5,
    beforeImageUrl: '/api/uploads/file/outcomes/before-1.jpg',
    afterImageUrl: '/api/uploads/file/outcomes/after-1.jpg',
    status: 'VERIFIED',
    createdAt: '2026-11-26T11:00:00.000Z',
  },
  {
    id: 'out_02',
    campaignId: 'cmp_02',
    summary: 'Đã thu gom rác nhựa dọc 500m bờ biển Mỹ Khê, phân loại 12 bao tải.',
    wasteCollectedKg: 38.0,
    beforeImageUrl: '/api/uploads/file/outcomes/before-1.jpg',
    afterImageUrl: '/api/uploads/file/outcomes/after-1.jpg',
    status: 'PENDING',
    createdAt: '2026-12-01T15:00:00.000Z',
  },
]
