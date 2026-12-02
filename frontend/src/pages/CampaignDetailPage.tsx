import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  Scale,
  Send,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react'
import { ApiClientError } from '../api/client'
import {
  useCampaignDetailQuery,
  useJoinCampaignMutation,
  useLeaveCampaignMutation,
  useSubmitOutcomeMutation,
  useUploadImageMutation,
} from '../api/hooks'
import { BeforeAfterSlider } from '../components/BeforeAfterSlider'
import { PollutionMap } from '../components/map/PollutionMap'
import { CampaignStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { ErrorFallback } from '../components/ui/StateFeedback'
import { useAuth } from '../contexts/AuthContext'
import type { OutcomeStatus } from '../types/api'
import { resolveImageUrl } from '../utils/image'

const OUTCOME_STATUS_META: Record<OutcomeStatus, { label: string; classes: string }> = {
  PENDING: {
    label: 'Đang chờ Admin xác minh',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  VERIFIED: {
    label: 'Đã xác minh kết quả',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  REJECTED: {
    label: 'Bị từ chối',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
}

export function CampaignDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()

  const { data: campaign, isLoading, isError, refetch } = useCampaignDetailQuery(id)
  const joinMutation = useJoinCampaignMutation(id)
  const leaveMutation = useLeaveCampaignMutation(id)
  const uploadMutation = useUploadImageMutation()
  const submitOutcomeMutation = useSubmitOutcomeMutation(id)

  const [actionError, setActionError] = useState<string | null>(null)
  const [summary, setSummary] = useState('')
  const [wasteCollectedKg, setWasteCollectedKg] = useState('')
  const [beforeImageUrl, setBeforeImageUrl] = useState('')
  const [afterImageUrl, setAfterImageUrl] = useState('')
  const [uploadingSlot, setUploadingSlot] = useState<'before' | 'after' | null>(null)
  const [outcomeError, setOutcomeError] = useState<string | null>(null)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-5">
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    )
  }

  if (isError || !campaign) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <ErrorFallback
          title="Không tìm thấy chiến dịch"
          message="Chiến dịch này không tồn tại hoặc đã bị gỡ."
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  const isFull = campaign.participantsCount >= campaign.maxParticipants
  const canJoin = campaign.status === 'APPROVED' && !isFull
  const isOrganizerOrParticipant =
    Boolean(user) && (campaign.organizer.id === user?.id || campaign.isJoined)
  const progress = Math.min(
    100,
    Math.round((campaign.participantsCount / campaign.maxParticipants) * 100),
  )

  const handleJoinLeave = async () => {
    if (!isAuthenticated) {
      navigate('/auth', { state: { from: { pathname: `/campaigns/${id}` } } })
      return
    }
    setActionError(null)
    try {
      if (campaign.isJoined) {
        await leaveMutation.mutateAsync()
      } else {
        await joinMutation.mutateAsync()
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setActionError(err.message)
      } else {
        setActionError('Không thể cập nhật trạng thái tham gia.')
      }
    }
  }

  const handleOutcomeImage = async (
    slot: 'before' | 'after',
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    setOutcomeError(null)
    setUploadingSlot(slot)
    try {
      const uploaded = await uploadMutation.mutateAsync(file)
      if (slot === 'before') setBeforeImageUrl(uploaded.url)
      else setAfterImageUrl(uploaded.url)
    } catch (err) {
      setOutcomeError(
        err instanceof ApiClientError ? err.message : 'Tải ảnh thất bại.',
      )
    } finally {
      setUploadingSlot(null)
    }
  }

  const handleOutcomeSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setOutcomeError(null)
    if (summary.trim().length < 10) {
      setOutcomeError('Vui lòng mô tả kết quả chiến dịch (tối thiểu 10 ký tự).')
      return
    }
    if (!beforeImageUrl || !afterImageUrl) {
      setOutcomeError('Vui lòng tải lên đủ cả ảnh Trước và ảnh Sau khi dọn dẹp.')
      return
    }

    const kgNum = wasteCollectedKg ? Number(wasteCollectedKg) : undefined
    if (kgNum !== undefined && (Number.isNaN(kgNum) || kgNum < 0)) {
      setOutcomeError('Khối lượng rác không hợp lệ.')
      return
    }

    try {
      await submitOutcomeMutation.mutateAsync({
        summary: summary.trim(),
        wasteCollectedKg: kgNum,
        beforeImageUrl,
        afterImageUrl,
      })
    } catch (err) {
      setOutcomeError(
        err instanceof ApiClientError ? err.message : 'Không thể gửi báo cáo kết quả.',
      )
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6 animate-fade-slide-up">
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/campaigns"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Danh sách chiến dịch</span>
        </Link>

        {campaign.reportId && (
          <Link
            to={`/reports/${campaign.reportId}`}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Xem điểm ô nhiễm liên quan →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Main Info + Outcome */}
        <div className="lg:col-span-7 space-y-6">
          <Card padding="none" className="overflow-hidden">
            <div className="aspect-video w-full overflow-hidden bg-slate-100">
              <img
                src={resolveImageUrl(campaign.coverImageUrl)}
                alt={campaign.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <CampaignStatusBadge status={campaign.status} />
                <span className="text-xs text-slate-500">
                  Tổ chức bởi <strong className="text-slate-700">{campaign.organizer.fullName}</strong>
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {campaign.title}
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
                {campaign.description}
              </p>

              <div className="grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{campaign.locationName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>
                    {new Date(campaign.startDate).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <Clock className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>
                    {new Date(campaign.startDate).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    –{' '}
                    {new Date(campaign.endDate).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Cleanup Outcome Section */}
          <Card padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                Minh chứng kết quả (Trước & Sau)
              </h2>
              {campaign.outcome && (
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    OUTCOME_STATUS_META[campaign.outcome.status].classes
                  }`}
                >
                  {OUTCOME_STATUS_META[campaign.outcome.status].label}
                </span>
              )}
            </div>

            {campaign.outcome ? (
              <div className="space-y-4">
                <BeforeAfterSlider
                  beforeUrl={campaign.outcome.beforeImageUrl}
                  afterUrl={campaign.outcome.afterImageUrl}
                />
                <div className="rounded-xl bg-emerald-50/70 p-4 space-y-2 border border-emerald-100">
                  <p className="text-sm text-slate-800">{campaign.outcome.summary}</p>
                  {campaign.outcome.wasteCollectedKg !== undefined && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <Scale className="h-4 w-4" />
                      <span>
                        Khối lượng rác thu gom: {campaign.outcome.wasteCollectedKg} kg
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : isOrganizerOrParticipant && campaign.status === 'APPROVED' ? (
              <form onSubmit={handleOutcomeSubmit} className="space-y-4">
                <p className="text-sm text-slate-600">
                  Sau khi hoàn thành buổi dọn dẹp, hãy tải lên ảnh Trước & Sau để Admin xác minh và cập nhật điểm ô nhiễm thành <strong>Đã xử lý</strong>.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(['before', 'after'] as const).map((slot) => {
                    const url = slot === 'before' ? beforeImageUrl : afterImageUrl
                    const label = slot === 'before' ? 'Ảnh Trước khi dọn' : 'Ảnh Sau khi dọn'
                    return (
                      <label
                        key={slot}
                        className="flex min-h-36 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-3 text-center hover:border-emerald-400"
                      >
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleOutcomeImage(slot, e)}
                          className="sr-only"
                        />
                        {uploadingSlot === slot ? (
                          <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
                        ) : url ? (
                          <img
                            src={resolveImageUrl(url)}
                            alt={label}
                            className="h-32 w-full rounded-lg object-cover"
                          />
                        ) : (
                          <div className="space-y-1 text-slate-600">
                            <ImagePlus className="mx-auto h-6 w-6 text-emerald-600" />
                            <p className="text-xs font-semibold">{label}</p>
                          </div>
                        )}
                      </label>
                    )
                  })}
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tóm tắt kết quả
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Ví dụ: Đã thu gom 15 bao rác thải nhựa và phát quang bụi rậm..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Khối lượng rác ước tính (kg, tùy chọn)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={wasteCollectedKg}
                    onChange={(e) => setWasteCollectedKg(e.target.value)}
                    placeholder="45.5"
                    className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                {outcomeError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {outcomeError}
                  </div>
                )}

                <Button
                  type="submit"
                  isLoading={submitOutcomeMutation.isPending}
                  leftIcon={<Send className="h-4 w-4" />}
                >
                  Gửi báo cáo kết quả
                </Button>
              </form>
            ) : (
              <p className="text-sm text-slate-500">
                Chưa có báo cáo kết quả cho chiến dịch này. Tham gia chiến dịch để có thể nộp minh chứng Trước/Sau.
              </p>
            )}
          </Card>
        </div>

        {/* Right: Join/Leave + Participants + Mini Map */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Users className="h-4 w-4 text-emerald-600" />
                Số lượng tình nguyện viên
              </span>
              <span className="text-base font-extrabold text-emerald-700">
                {campaign.participantsCount}/{campaign.maxParticipants}
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {actionError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {actionError}
              </div>
            )}

            {campaign.status === 'COMPLETED' ? (
              <div className="flex items-center justify-center gap-2 rounded-xl bg-teal-50 py-3 text-sm font-semibold text-teal-800">
                <CheckCircle2 className="h-4 w-4" />
                <span>Chiến dịch đã hoàn thành</span>
              </div>
            ) : campaign.isJoined ? (
              <Button
                variant="outline"
                fullWidth
                size="lg"
                isLoading={leaveMutation.isPending}
                onClick={handleJoinLeave}
                leftIcon={<UserMinus className="h-4 w-4" />}
              >
                Hủy tham gia chiến dịch
              </Button>
            ) : (
              <Button
                fullWidth
                size="lg"
                disabled={!canJoin}
                isLoading={joinMutation.isPending}
                onClick={handleJoinLeave}
                leftIcon={<UserPlus className="h-4 w-4" />}
              >
                {campaign.status !== 'APPROVED'
                  ? 'Đang chờ Admin duyệt'
                  : isFull
                    ? 'Đã đủ số lượng'
                    : 'Tham gia chiến dịch'}
              </Button>
            )}
          </Card>

          {/* Participants List */}
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">
              Thành viên đã đăng ký ({campaign.participants.length})
            </h2>
            {campaign.participants.length === 0 ? (
              <p className="text-sm text-slate-500">Chưa có tình nguyện viên nào.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {campaign.participants.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                        {p.fullName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{p.fullName}</p>
                        <p className="text-[11px] text-slate-400">
                          Tham gia {new Date(p.joinedAt).toLocaleDateString('vi-VN')}
                        </p>
                      </div>
                    </div>
                    <UserCheck className="h-4 w-4 text-emerald-500" />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Mini Map */}
          <Card className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">Địa điểm tập trung</h2>
            <PollutionMap
              reports={[
                {
                  id: campaign.reportId || campaign.id,
                  title: campaign.title,
                  description: campaign.description,
                  severity: 'MEDIUM',
                  status: campaign.status === 'COMPLETED' ? 'RESOLVED' : 'APPROVED',
                  latitude: campaign.latitude,
                  longitude: campaign.longitude,
                  address: campaign.locationName,
                  imageUrl: campaign.coverImageUrl,
                  reporter: campaign.organizer,
                  createdAt: campaign.createdAt,
                },
              ]}
              center={[campaign.latitude, campaign.longitude]}
              zoom={14}
              className="h-52 w-full"
            />
          </Card>
        </div>
      </div>
    </div>
  )
}
