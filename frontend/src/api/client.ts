import {
  INITIAL_MOCK_CAMPAIGNS,
  INITIAL_MOCK_OUTCOMES,
  INITIAL_MOCK_PARTICIPANTS,
  INITIAL_MOCK_REPORTS,
  MOCK_USERS,
} from './mockData'
import { registerMockUploadUrl } from '../utils/image'
import type {
  AdminStats,
  ApiErrorResponse,
  ApiSuccessResponse,
  AuthData,
  Campaign,
  CampaignDetail,
  CampaignParticipant,
  CleanupOutcome,
  CreateCampaignInput,
  CreateOutcomeInput,
  CreateReportInput,
  JoinLeaveResponse,
  LoginInput,
  ModerateDecisionInput,
  ModerationQueueData,
  PollutionReport,
  PollutionReportDetail,
  RegisterInput,
  ReportsQueryParams,
  UpdateProfileInput,
  UploadImageData,
  User,
  UserActivitiesData,
} from '../types/api'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const TOKEN_STORAGE_KEY = 'nature_go_token'
const MOCK_USER_STORAGE_KEY = 'nature_go_mock_user'

export class ApiClientError extends Error {
  code: string
  status: number
  details?: unknown[]

  constructor(message: string, code = 'BAD_REQUEST', status = 400, details?: unknown[]) {
    super(message)
    this.name = 'ApiClientError'
    this.code = code
    this.status = status
    this.details = details
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(MOCK_USER_STORAGE_KEY)
  }
}

// In-memory mock store for session
let mockUsers = [...MOCK_USERS]
let mockReports: PollutionReport[] = [...INITIAL_MOCK_REPORTS]
let mockCampaigns: Campaign[] = [...INITIAL_MOCK_CAMPAIGNS]
let mockParticipants: Record<string, CampaignParticipant[]> = { ...INITIAL_MOCK_PARTICIPANTS }
let mockOutcomes: CleanupOutcome[] = [...INITIAL_MOCK_OUTCOMES]

function delay(ms = 260): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function getMockCurrentUser(): User | null {
  const token = getStoredToken()
  if (!token) return null
  const saved = localStorage.getItem(MOCK_USER_STORAGE_KEY)
  if (saved) {
    try {
      return JSON.parse(saved) as User
    } catch {
      return null
    }
  }
  return null
}

function saveMockUserSession(user: User): string {
  const token = `mock-jwt-${user.id}-${Date.now()}`
  setStoredToken(token)
  localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(user))
  return token
}

function toPublicUser(user: User & { password?: string }): User {
  const { password: _removed, ...rest } = user
  return rest
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(options.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const payload = (await response.json()) as ApiSuccessResponse<T> | ApiErrorResponse

  if (!response.ok || !payload.success) {
    const errPayload = !payload.success ? payload.error : undefined
    throw new ApiClientError(
      errPayload?.message || 'Đã có lỗi xảy ra khi kết nối máy chủ.',
      errPayload?.code || 'INTERNAL_ERROR',
      response.status,
      errPayload?.details,
    )
  }

  return payload.data
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'))
    reader.readAsDataURL(file)
  })
}

export const apiClient = {
  async register(input: RegisterInput): Promise<AuthData> {
    if (!USE_MOCK) {
      const data = await request<AuthData>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(input),
      })
      setStoredToken(data.token)
      return data
    }

    await delay(300)
    const exists = mockUsers.some(
      (u) => u.email.toLowerCase() === input.email.trim().toLowerCase(),
    )
    if (exists) {
      throw new ApiClientError('Email này đã được đăng ký.', 'BAD_REQUEST', 400)
    }

    const newUser: User & { password: string } = {
      id: `usr_${String(mockUsers.length + 1).padStart(2, '0')}`,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      role: 'USER',
      avatarUrl: null,
      bio: null,
      createdAt: new Date().toISOString(),
    }
    mockUsers = [...mockUsers, newUser]
    const publicUser = toPublicUser(newUser)
    const token = saveMockUserSession(publicUser)
    return { token, user: publicUser }
  },

  async login(input: LoginInput): Promise<AuthData> {
    if (!USE_MOCK) {
      const data = await request<AuthData>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(input),
      })
      setStoredToken(data.token)
      return data
    }

    await delay(300)
    const found = mockUsers.find(
      (u) =>
        u.email.toLowerCase() === input.email.trim().toLowerCase() &&
        u.password === input.password,
    )
    if (!found) {
      throw new ApiClientError(
        'Email hoặc mật khẩu không chính xác.',
        'UNAUTHORIZED',
        401,
      )
    }
    const publicUser = toPublicUser(found)
    const token = saveMockUserSession(publicUser)
    return { token, user: publicUser }
  },

  async getMe(): Promise<{ user: User }> {
    if (!USE_MOCK) {
      return request<{ user: User }>('/auth/me')
    }

    await delay(150)
    const user = getMockCurrentUser()
    if (!user) {
      throw new ApiClientError('Phiên đăng nhập đã hết hạn.', 'UNAUTHORIZED', 401)
    }
    return { user }
  },

  async uploadImage(file: File): Promise<UploadImageData> {
    if (!USE_MOCK) {
      const formData = new FormData()
      formData.append('file', file)
      return request<UploadImageData>('/uploads/image', {
        method: 'POST',
        body: formData,
      })
    }

    await delay(350)
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      throw new ApiClientError(
        'Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WEBP.',
        'VALIDATION_ERROR',
        400,
      )
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new ApiClientError('Kích thước ảnh tối đa là 5MB.', 'VALIDATION_ERROR', 400)
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
    const key = `images/${Date.now()}-${safeName}`
    const url = `/api/uploads/file/${key}`
    const dataUrl = await readFileAsDataUrl(file)
    registerMockUploadUrl(url, dataUrl)
    return { key, url }
  },

  async getReports(params: ReportsQueryParams = {}): Promise<PollutionReport[]> {
    if (!USE_MOCK) {
      const searchParams = new URLSearchParams()
      if (params.status && params.status !== 'ALL') searchParams.set('status', params.status)
      if (params.severity && params.severity !== 'ALL') searchParams.set('severity', params.severity)
      if (params.search?.trim()) searchParams.set('search', params.search.trim())
      const qs = searchParams.toString()
      return request<PollutionReport[]>(`/reports${qs ? `?${qs}` : ''}`)
    }

    await delay(260)
    let list = [...mockReports]

    if (!params.status) {
      list = list.filter((r) => r.status === 'APPROVED' || r.status === 'RESOLVED')
    } else if (params.status !== 'ALL') {
      const allowed = params.status.split(',')
      list = list.filter((r) => allowed.includes(r.status))
    }

    if (params.severity && params.severity !== 'ALL') {
      list = list.filter((r) => r.severity === params.severity)
    }

    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase()
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.address.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q),
      )
    }

    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  },

  async getReportById(id: string): Promise<PollutionReportDetail> {
    if (!USE_MOCK) {
      return request<PollutionReportDetail>(`/reports/${id}`)
    }

    await delay(220)
    const report = mockReports.find((r) => r.id === id)
    if (!report) {
      throw new ApiClientError('Không tìm thấy báo cáo ô nhiễm.', 'NOT_FOUND', 404)
    }
    const relatedCampaigns = mockCampaigns.filter(
      (c) => c.reportId === id && (c.status === 'APPROVED' || c.status === 'COMPLETED'),
    )
    return {
      ...report,
      campaigns: relatedCampaigns,
    }
  },

  async createReport(input: CreateReportInput): Promise<PollutionReport> {
    if (!USE_MOCK) {
      return request<PollutionReport>('/reports', {
        method: 'POST',
        body: JSON.stringify(input),
      })
    }

    await delay(320)
    const user = getMockCurrentUser()
    if (!user) {
      throw new ApiClientError('Vui lòng đăng nhập để gửi báo cáo.', 'UNAUTHORIZED', 401)
    }

    const newReport: PollutionReport = {
      id: `rep_${String(mockReports.length + 1).padStart(2, '0')}`,
      title: input.title.trim(),
      description: input.description.trim(),
      severity: input.severity,
      status: 'PENDING',
      latitude: input.latitude,
      longitude: input.longitude,
      address: input.address.trim(),
      imageUrl: input.imageUrl,
      reporter: {
        id: user.id,
        fullName: user.fullName,
      },
      createdAt: new Date().toISOString(),
    }
    mockReports = [newReport, ...mockReports]
    return newReport
  },

  async getCampaigns(params: { status?: string; reportId?: string } = {}): Promise<Campaign[]> {
    if (!USE_MOCK) {
      const searchParams = new URLSearchParams()
      if (params.status) searchParams.set('status', params.status)
      if (params.reportId) searchParams.set('reportId', params.reportId)
      const qs = searchParams.toString()
      return request<Campaign[]>(`/campaigns${qs ? `?${qs}` : ''}`)
    }

    await delay(220)
    let list = [...mockCampaigns]
    if (!params.status) {
      list = list.filter((c) => c.status === 'APPROVED' || c.status === 'COMPLETED')
    } else if (params.status !== 'ALL') {
      const allowed = params.status.split(',')
      list = list.filter((c) => allowed.includes(c.status))
    }
    if (params.reportId) {
      list = list.filter((c) => c.reportId === params.reportId)
    }
    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  },

  async getCampaignById(id: string): Promise<CampaignDetail> {
    if (!USE_MOCK) {
      return request<CampaignDetail>(`/campaigns/${id}`)
    }

    await delay(220)
    const campaign = mockCampaigns.find((c) => c.id === id)
    if (!campaign) {
      throw new ApiClientError('Không tìm thấy chiến dịch.', 'NOT_FOUND', 404)
    }
    const currentUser = getMockCurrentUser()
    const participants = mockParticipants[id] ?? []
    const isJoined = currentUser
      ? participants.some((p) => p.id === currentUser.id)
      : false
    const outcome = mockOutcomes.find((o) => o.campaignId === id) ?? null

    return {
      ...campaign,
      participants,
      isJoined,
      outcome,
    }
  },

  async createCampaign(input: CreateCampaignInput): Promise<Campaign> {
    if (!USE_MOCK) {
      return request<Campaign>('/campaigns', {
        method: 'POST',
        body: JSON.stringify(input),
      })
    }

    await delay(300)
    const user = getMockCurrentUser()
    if (!user) {
      throw new ApiClientError('Vui lòng đăng nhập để tạo chiến dịch.', 'UNAUTHORIZED', 401)
    }

    const newCampaign: Campaign = {
      id: `cmp_${String(mockCampaigns.length + 1).padStart(2, '0')}`,
      title: input.title.trim(),
      description: input.description.trim(),
      status: 'PENDING',
      startDate: input.startDate,
      endDate: input.endDate,
      locationName: input.locationName.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      maxParticipants: input.maxParticipants,
      participantsCount: 1,
      coverImageUrl: input.coverImageUrl,
      reportId: input.reportId ?? null,
      organizer: {
        id: user.id,
        fullName: user.fullName,
      },
      createdAt: new Date().toISOString(),
    }

    mockCampaigns = [newCampaign, ...mockCampaigns]
    mockParticipants[newCampaign.id] = [
      {
        id: user.id,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        joinedAt: new Date().toISOString(),
      },
    ]
    return newCampaign
  },

  async joinCampaign(id: string): Promise<JoinLeaveResponse> {
    if (!USE_MOCK) {
      return request<JoinLeaveResponse>(`/campaigns/${id}/join`, {
        method: 'POST',
      })
    }

    await delay(220)
    const user = getMockCurrentUser()
    if (!user) {
      throw new ApiClientError('Vui lòng đăng nhập để tham gia.', 'UNAUTHORIZED', 401)
    }
    const idx = mockCampaigns.findIndex((c) => c.id === id)
    if (idx === -1) {
      throw new ApiClientError('Không tìm thấy chiến dịch.', 'NOT_FOUND', 404)
    }
    const campaign = mockCampaigns[idx]
    if (campaign.status !== 'APPROVED') {
      throw new ApiClientError('Chiến dịch chưa ở trạng thái mở đăng ký.', 'BAD_REQUEST', 400)
    }
    const list = mockParticipants[id] ?? []
    if (list.some((p) => p.id === user.id)) {
      return { joined: true, participantsCount: campaign.participantsCount }
    }
    if (campaign.participantsCount >= campaign.maxParticipants) {
      throw new ApiClientError('Chiến dịch đã đủ số lượng tình nguyện viên.', 'BAD_REQUEST', 400)
    }

    mockParticipants[id] = [
      ...list,
      {
        id: user.id,
        fullName: user.fullName,
        avatarUrl: user.avatarUrl,
        joinedAt: new Date().toISOString(),
      },
    ]
    const updatedCount = campaign.participantsCount + 1
    mockCampaigns[idx] = { ...campaign, participantsCount: updatedCount }
    return { joined: true, participantsCount: updatedCount }
  },

  async leaveCampaign(id: string): Promise<JoinLeaveResponse> {
    if (!USE_MOCK) {
      return request<JoinLeaveResponse>(`/campaigns/${id}/leave`, {
        method: 'DELETE',
      })
    }

    await delay(220)
    const user = getMockCurrentUser()
    if (!user) {
      throw new ApiClientError('Vui lòng đăng nhập.', 'UNAUTHORIZED', 401)
    }
    const idx = mockCampaigns.findIndex((c) => c.id === id)
    if (idx === -1) {
      throw new ApiClientError('Không tìm thấy chiến dịch.', 'NOT_FOUND', 404)
    }
    const campaign = mockCampaigns[idx]
    const list = mockParticipants[id] ?? []
    const wasJoined = list.some((p) => p.id === user.id)
    if (!wasJoined) {
      return { joined: false, participantsCount: campaign.participantsCount }
    }
    mockParticipants[id] = list.filter((p) => p.id !== user.id)
    const updatedCount = Math.max(0, campaign.participantsCount - 1)
    mockCampaigns[idx] = { ...campaign, participantsCount: updatedCount }
    return { joined: false, participantsCount: updatedCount }
  },

  async submitOutcome(campaignId: string, input: CreateOutcomeInput): Promise<CleanupOutcome> {
    if (!USE_MOCK) {
      return request<CleanupOutcome>(`/campaigns/${campaignId}/outcome`, {
        method: 'POST',
        body: JSON.stringify(input),
      })
    }

    await delay(300)
    const user = getMockCurrentUser()
    if (!user) {
      throw new ApiClientError('Vui lòng đăng nhập.', 'UNAUTHORIZED', 401)
    }
    const newOutcome: CleanupOutcome = {
      id: `out_${String(mockOutcomes.length + 1).padStart(2, '0')}`,
      campaignId,
      summary: input.summary.trim(),
      wasteCollectedKg: input.wasteCollectedKg,
      beforeImageUrl: input.beforeImageUrl,
      afterImageUrl: input.afterImageUrl,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    }
    mockOutcomes = [newOutcome, ...mockOutcomes.filter((o) => o.campaignId !== campaignId)]
    return newOutcome
  },

  async updateProfile(input: UpdateProfileInput): Promise<{ user: User }> {
    if (!USE_MOCK) {
      return request<{ user: User }>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify(input),
      })
    }

    await delay(250)
    const currentUser = getMockCurrentUser()
    if (!currentUser) {
      throw new ApiClientError('Vui lòng đăng nhập.', 'UNAUTHORIZED', 401)
    }
    const updated: User = {
      ...currentUser,
      fullName: input.fullName?.trim() || currentUser.fullName,
      bio: input.bio !== undefined ? input.bio : currentUser.bio,
      avatarUrl: input.avatarUrl !== undefined ? input.avatarUrl : currentUser.avatarUrl,
    }
    mockUsers = mockUsers.map((u) => (u.id === updated.id ? { ...u, ...updated } : u))
    localStorage.setItem(MOCK_USER_STORAGE_KEY, JSON.stringify(updated))
    return { user: updated }
  },

  async getMyActivities(): Promise<UserActivitiesData> {
    if (!USE_MOCK) {
      return request<UserActivitiesData>('/users/me/activities')
    }

    await delay(220)
    const currentUser = getMockCurrentUser()
    if (!currentUser) {
      throw new ApiClientError('Vui lòng đăng nhập.', 'UNAUTHORIZED', 401)
    }

    const reports = mockReports
      .filter((r) => r.reporter.id === currentUser.id)
      .map((r) => ({
        id: r.id,
        title: r.title,
        severity: r.severity,
        status: r.status,
        address: r.address,
        imageUrl: r.imageUrl,
        createdAt: r.createdAt,
      }))

    const joinedCampaigns = mockCampaigns
      .filter((c) => (mockParticipants[c.id] ?? []).some((p) => p.id === currentUser.id))
      .map((c) => ({
        id: c.id,
        title: c.title,
        status: c.status,
        startDate: c.startDate,
        locationName: c.locationName,
        participantsCount: c.participantsCount,
        maxParticipants: c.maxParticipants,
      }))

    return { reports, joinedCampaigns }
  },

  async getAdminStats(): Promise<AdminStats> {
    if (!USE_MOCK) {
      return request<AdminStats>('/admin/stats')
    }

    await delay(200)
    return {
      totalReports: mockReports.length,
      pendingReports: mockReports.filter((r) => r.status === 'PENDING').length,
      resolvedReports: mockReports.filter((r) => r.status === 'RESOLVED').length,
      totalCampaigns: mockCampaigns.length,
      pendingCampaigns: mockCampaigns.filter((c) => c.status === 'PENDING').length,
      pendingOutcomes: mockOutcomes.filter((o) => o.status === 'PENDING').length,
      totalParticipants: mockCampaigns.reduce((s, c) => s + c.participantsCount, 0),
    }
  },

  async getModerationQueue(): Promise<ModerationQueueData> {
    if (!USE_MOCK) {
      return request<ModerationQueueData>('/admin/moderation-queue')
    }

    await delay(220)
    return {
      pendingReports: mockReports.filter((r) => r.status === 'PENDING'),
      pendingCampaigns: mockCampaigns.filter((c) => c.status === 'PENDING'),
      pendingOutcomes: mockOutcomes
        .filter((o) => o.status === 'PENDING')
        .map((o) => ({
          ...o,
          campaignTitle: mockCampaigns.find((c) => c.id === o.campaignId)?.title,
        })),
    }
  },

  async moderateReport(
    id: string,
    input: ModerateDecisionInput<'APPROVED' | 'REJECTED'>,
  ): Promise<PollutionReport> {
    if (!USE_MOCK) {
      return request<PollutionReport>(`/admin/reports/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      })
    }

    await delay(220)
    const idx = mockReports.findIndex((r) => r.id === id)
    if (idx === -1) {
      throw new ApiClientError('Không tìm thấy báo cáo.', 'NOT_FOUND', 404)
    }
    mockReports[idx] = {
      ...mockReports[idx],
      status: input.status,
      adminNote: input.adminNote,
    }
    return mockReports[idx]
  },

  async moderateCampaign(
    id: string,
    input: ModerateDecisionInput<'APPROVED' | 'REJECTED'>,
  ): Promise<Campaign> {
    if (!USE_MOCK) {
      return request<Campaign>(`/admin/campaigns/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      })
    }

    await delay(220)
    const idx = mockCampaigns.findIndex((c) => c.id === id)
    if (idx === -1) {
      throw new ApiClientError('Không tìm thấy chiến dịch.', 'NOT_FOUND', 404)
    }
    mockCampaigns[idx] = {
      ...mockCampaigns[idx],
      status: input.status,
    }
    return mockCampaigns[idx]
  },

  async moderateOutcome(
    id: string,
    input: ModerateDecisionInput<'VERIFIED' | 'REJECTED'>,
  ): Promise<CleanupOutcome> {
    if (!USE_MOCK) {
      return request<CleanupOutcome>(`/admin/outcomes/${id}/moderate`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      })
    }

    await delay(240)
    const idx = mockOutcomes.findIndex((o) => o.id === id)
    if (idx === -1) {
      throw new ApiClientError('Không tìm thấy kết quả chiến dịch.', 'NOT_FOUND', 404)
    }
    const updatedOutcome: CleanupOutcome = {
      ...mockOutcomes[idx],
      status: input.status,
      adminNote: input.adminNote,
    }
    mockOutcomes[idx] = updatedOutcome

    // Side effect per docs/API.md: VERIFIED updates Campaign -> COMPLETED and linked Report -> RESOLVED
    if (input.status === 'VERIFIED') {
      const cmpIdx = mockCampaigns.findIndex((c) => c.id === updatedOutcome.campaignId)
      if (cmpIdx !== -1) {
        mockCampaigns[cmpIdx] = { ...mockCampaigns[cmpIdx], status: 'COMPLETED' }
        const reportId = mockCampaigns[cmpIdx].reportId
        if (reportId) {
          const repIdx = mockReports.findIndex((r) => r.id === reportId)
          if (repIdx !== -1) {
            mockReports[repIdx] = { ...mockReports[repIdx], status: 'RESOLVED' }
          }
        }
      }
    }

    return updatedOutcome
  },
}
