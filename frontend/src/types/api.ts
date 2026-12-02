export type UserRole = 'USER' | 'ADMIN'

export type SeverityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export type ReportStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESOLVED'

export type CampaignStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED'

export type OutcomeStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

export interface ApiSuccessResponse<T> {
  success: true
  data: T
  message?: string
}

export interface ApiErrorResponse {
  success: false
  error: {
    code:
      | 'BAD_REQUEST'
      | 'UNAUTHORIZED'
      | 'FORBIDDEN'
      | 'NOT_FOUND'
      | 'VALIDATION_ERROR'
      | 'INTERNAL_ERROR'
    message: string
    details?: unknown[]
  }
}

export interface User {
  id: string
  fullName: string
  email: string
  role: UserRole
  avatarUrl: string | null
  bio: string | null
  createdAt: string
}

export interface AuthData {
  token: string
  user: User
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  fullName: string
  email: string
  password: string
}

export interface UpdateProfileInput {
  fullName?: string
  avatarUrl?: string | null
  bio?: string | null
}

export interface UserReportSummary {
  id: string
  title: string
  severity: SeverityLevel
  status: ReportStatus
  address: string
  imageUrl: string
  createdAt: string
}

export interface UserCampaignSummary {
  id: string
  title: string
  status: CampaignStatus
  startDate: string
  locationName: string
  participantsCount: number
  maxParticipants: number
}

export interface UserActivitiesData {
  reports: UserReportSummary[]
  joinedCampaigns: UserCampaignSummary[]
}

export interface UploadImageData {
  key: string
  url: string
}

export interface ReporterSummary {
  id: string
  fullName: string
}

export interface PollutionReport {
  id: string
  title: string
  description: string
  severity: SeverityLevel
  status: ReportStatus
  latitude: number
  longitude: number
  address: string
  imageUrl: string
  reporter: ReporterSummary
  createdAt: string
  adminNote?: string
}

export interface Campaign {
  id: string
  title: string
  description: string
  status: CampaignStatus
  startDate: string
  endDate: string
  locationName: string
  latitude: number
  longitude: number
  maxParticipants: number
  participantsCount: number
  coverImageUrl: string
  reportId: string | null
  organizer: ReporterSummary
  createdAt: string
}

export interface PollutionReportDetail extends PollutionReport {
  campaigns: Campaign[]
}

export interface CreateReportInput {
  title: string
  description: string
  severity: SeverityLevel
  latitude: number
  longitude: number
  address: string
  imageUrl: string
}

export interface ReportsQueryParams {
  status?: string
  severity?: SeverityLevel | 'ALL'
  search?: string
}

export interface CampaignParticipant {
  id: string
  fullName: string
  avatarUrl: string | null
  joinedAt: string
}

export interface CleanupOutcome {
  id: string
  campaignId: string
  summary: string
  wasteCollectedKg?: number
  beforeImageUrl: string
  afterImageUrl: string
  status: OutcomeStatus
  adminNote?: string
  createdAt: string
}

export interface CampaignDetail extends Campaign {
  participants: CampaignParticipant[]
  isJoined: boolean
  outcome: CleanupOutcome | null
}

export interface AdminStats {
  totalReports: number
  pendingReports: number
  resolvedReports: number
  totalCampaigns: number
  pendingCampaigns: number
  pendingOutcomes: number
  totalParticipants: number
}

export interface CreateCampaignInput {
  title: string
  description: string
  startDate: string
  endDate: string
  locationName: string
  latitude: number
  longitude: number
  maxParticipants: number
  coverImageUrl: string
  reportId?: string | null
}

export interface JoinLeaveResponse {
  joined: boolean
  participantsCount: number
}

export interface CreateOutcomeInput {
  summary: string
  wasteCollectedKg?: number
  beforeImageUrl: string
  afterImageUrl: string
}

export interface ModerationQueueData {
  pendingReports: PollutionReport[]
  pendingCampaigns: Campaign[]
  pendingOutcomes: Array<CleanupOutcome & { campaignTitle?: string }>
}

export interface ModerateDecisionInput<TStatus extends string> {
  status: TStatus
  adminNote?: string
}
