import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiClient, getStoredToken } from './client'
import type {
  CreateCampaignInput,
  CreateOutcomeInput,
  CreateReportInput,
  LoginInput,
  ModerateDecisionInput,
  RegisterInput,
  ReportsQueryParams,
  UpdateProfileInput,
} from '../types/api'

export const queryKeys = {
  me: ['auth', 'me'] as const,
  activities: ['users', 'me', 'activities'] as const,
  reports: (params: ReportsQueryParams = {}) => ['reports', params] as const,
  report: (id: string) => ['reports', id] as const,
  campaigns: (params: { status?: string; reportId?: string } = {}) => ['campaigns', params] as const,
  campaign: (id: string) => ['campaigns', id] as const,
  adminStats: ['admin', 'stats'] as const,
  adminQueue: ['admin', 'moderation-queue'] as const,
}

export function useCurrentUserQuery() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => apiClient.getMe(),
    enabled: Boolean(getStoredToken()),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })
}

export function useLoginMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: LoginInput) => apiClient.login(input),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me, { user: data.user })
    },
  })
}

export function useRegisterMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: RegisterInput) => apiClient.register(input),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me, { user: data.user })
    },
  })
}

export function useReportsQuery(params: ReportsQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.reports(params),
    queryFn: () => apiClient.getReports(params),
  })
}

export function useReportDetailQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.report(id),
    queryFn: () => apiClient.getReportById(id),
    enabled: Boolean(id),
  })
}

export function useUploadImageMutation() {
  return useMutation({
    mutationFn: (file: File) => apiClient.uploadImage(file),
  })
}

export function useCreateReportMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateReportInput) => apiClient.createReport(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
  })
}

export function useCampaignsQuery(params: { status?: string; reportId?: string } = {}) {
  return useQuery({
    queryKey: queryKeys.campaigns(params),
    queryFn: () => apiClient.getCampaigns(params),
  })
}

export function useCampaignDetailQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.campaign(id),
    queryFn: () => apiClient.getCampaignById(id),
    enabled: Boolean(id),
  })
}

export function useCreateCampaignMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateCampaignInput) => apiClient.createCampaign(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.activities })
      queryClient.invalidateQueries({ queryKey: ['admin'] })
    },
  })
}

export function useJoinCampaignMutation(campaignId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient.joinCampaign(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaign(campaignId) })
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.activities })
    },
  })
}

export function useLeaveCampaignMutation(campaignId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiClient.leaveCampaign(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaign(campaignId) })
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.activities })
    },
  })
}

export function useSubmitOutcomeMutation(campaignId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateOutcomeInput) => apiClient.submitOutcome(campaignId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaign(campaignId) })
      queryClient.invalidateQueries({ queryKey: ['admin'] })
    },
  })
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => apiClient.updateProfile(input),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me, { user: data.user })
    },
  })
}

export function useMyActivitiesQuery() {
  return useQuery({
    queryKey: queryKeys.activities,
    queryFn: () => apiClient.getMyActivities(),
    enabled: Boolean(getStoredToken()),
  })
}

export function useAdminStatsQuery() {
  return useQuery({
    queryKey: queryKeys.adminStats,
    queryFn: () => apiClient.getAdminStats(),
  })
}

export function useModerationQueueQuery() {
  return useQuery({
    queryKey: queryKeys.adminQueue,
    queryFn: () => apiClient.getModerationQueue(),
  })
}

export function useModerateReportMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      decision,
    }: {
      id: string
      decision: ModerateDecisionInput<'APPROVED' | 'REJECTED'>
    }) => apiClient.moderateReport(id, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] })
      queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
  })
}

export function useModerateCampaignMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      decision,
    }: {
      id: string
      decision: ModerateDecisionInput<'APPROVED' | 'REJECTED'>
    }) => apiClient.moderateCampaign(id, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] })
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
    },
  })
}

export function useModerateOutcomeMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      decision,
    }: {
      id: string
      decision: ModerateDecisionInput<'VERIFIED' | 'REJECTED'>
    }) => apiClient.moderateOutcome(id, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] })
      queryClient.invalidateQueries({ queryKey: ['campaigns'] })
      queryClient.invalidateQueries({ queryKey: ['reports'] })
    },
  })
}
