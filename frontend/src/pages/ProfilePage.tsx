import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Camera,
  CheckCircle2,
  FileText,
  Loader2,
  MapPin,
  Save,
  Shield,
  Users,
} from 'lucide-react'
import { ApiClientError } from '../api/client'
import {
  useMyActivitiesQuery,
  useUpdateProfileMutation,
  useUploadImageMutation,
} from '../api/hooks'
import {
  CampaignStatusBadge,
  ReportStatusBadge,
  SeverityBadge,
} from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState, ErrorFallback } from '../components/ui/StateFeedback'
import { useAuth } from '../contexts/AuthContext'
import { resolveImageUrl } from '../utils/image'

type ProfileTab = 'reports' | 'campaigns'

export function ProfilePage() {
  const { user } = useAuth()
  const { data: activities, isLoading, isError, refetch } = useMyActivitiesQuery()
  const updateProfileMutation = useUpdateProfileMutation()
  const uploadMutation = useUploadImageMutation()

  const [fullName, setFullName] = useState(user?.fullName || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null)
  const [activeTab, setActiveTab] = useState<ProfileTab>('reports')
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (user) {
      setFullName(user.fullName)
      setBio(user.bio || '')
      setAvatarUrl(user.avatarUrl)
    }
  }, [user])

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSaveError(null)
    try {
      const uploaded = await uploadMutation.mutateAsync(file)
      setAvatarUrl(uploaded.url)
    } catch (err) {
      setSaveError(err instanceof ApiClientError ? err.message : 'Tải ảnh thất bại.')
    }
  }

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    setSaveMessage(null)
    setSaveError(null)

    if (fullName.trim().length < 2) {
      setSaveError('Họ và tên cần ít nhất 2 ký tự.')
      return
    }

    try {
      await updateProfileMutation.mutateAsync({
        fullName: fullName.trim(),
        bio: bio.trim() || null,
        avatarUrl,
      })
      setSaveMessage('Đã cập nhật hồ sơ thành công!')
    } catch (err) {
      setSaveError(err instanceof ApiClientError ? err.message : 'Cập nhật thất bại.')
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6 animate-fade-slide-up">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Edit Profile Card */}
        <div className="lg:col-span-4">
          <Card padding="lg" className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <label className="relative cursor-pointer group">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarChange}
                  className="sr-only"
                />
                {avatarUrl ? (
                  <img
                    src={resolveImageUrl(avatarUrl)}
                    alt={fullName}
                    className="h-24 w-24 rounded-full object-cover border-4 border-emerald-100"
                  />
                ) : (
                  <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-3xl font-extrabold text-white border-4 border-emerald-100">
                    {(fullName || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-white border border-slate-200 text-slate-700 shadow-sm group-hover:bg-emerald-50">
                  {uploadMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </div>
              </label>

              <h1 className="mt-3 text-lg font-extrabold text-slate-900">
                {user?.fullName}
              </h1>
              <p className="text-xs text-slate-500">{user?.email}</p>
              {user?.role === 'ADMIN' && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 border border-teal-200">
                  <Shield className="h-3.5 w-3.5" />
                  Quản trị viên
                </span>
              )}
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5 pt-2 border-t border-slate-100">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Họ và tên
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Giới thiệu bản thân
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Chia sẻ niềm đam mê bảo vệ môi trường..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              {saveError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {saveError}
                </div>
              )}

              {saveMessage && (
                <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{saveMessage}</span>
                </div>
              )}

              <Button
                type="submit"
                fullWidth
                isLoading={updateProfileMutation.isPending}
                leftIcon={<Save className="h-4 w-4" />}
              >
                Lưu thay đổi
              </Button>
            </form>
          </Card>
        </div>

        {/* Right: Activities Tabs */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('reports')}
              className={[
                'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all cursor-pointer',
                activeTab === 'reports'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50',
              ].join(' ')}
            >
              <FileText className="h-4 w-4" />
              <span>Báo cáo của tôi ({activities?.reports.length ?? 0})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('campaigns')}
              className={[
                'flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all cursor-pointer',
                activeTab === 'campaigns'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-50',
              ].join(' ')}
            >
              <Users className="h-4 w-4" />
              <span>Chiến dịch đã tham gia ({activities?.joinedCampaigns.length ?? 0})</span>
            </button>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : isError || !activities ? (
            <ErrorFallback onRetry={() => refetch()} />
          ) : activeTab === 'reports' ? (
            activities.reports.length === 0 ? (
              <EmptyState
                title="Bạn chưa gửi báo cáo nào"
                description="Khi phát hiện điểm ô nhiễm, hãy chụp ảnh và gửi báo cáo lên Nature GO."
                action={
                  <Link to="/reports/new">
                    <Button>Tạo báo cáo đầu tiên</Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {activities.reports.map((rep) => (
                  <Link key={rep.id} to={`/reports/${rep.id}`} className="block">
                    <Card hoverable className="flex flex-col sm:flex-row gap-4">
                      <img
                        src={resolveImageUrl(rep.imageUrl)}
                        alt={rep.title}
                        className="h-32 sm:h-24 sm:w-32 rounded-xl object-cover shrink-0 bg-slate-100"
                      />
                      <div className="flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <SeverityBadge severity={rep.severity} />
                          <ReportStatusBadge status={rep.status} />
                        </div>
                        <h3 className="font-bold text-slate-900">{rep.title}</h3>
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                          <span>{rep.address}</span>
                        </p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )
          ) : activities.joinedCampaigns.length === 0 ? (
            <EmptyState
              title="Bạn chưa tham gia chiến dịch nào"
              description="Khám phá các chiến dịch dọn dẹp sắp tới để đăng ký tham gia cùng cộng đồng."
              action={
                <Link to="/campaigns">
                  <Button>Xem danh sách chiến dịch</Button>
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {activities.joinedCampaigns.map((cmp) => (
                <Link key={cmp.id} to={`/campaigns/${cmp.id}`} className="block">
                  <Card hoverable className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <CampaignStatusBadge status={cmp.status} />
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(cmp.startDate).toLocaleDateString('vi-VN')}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900">{cmp.title}</h3>
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                        <span>{cmp.locationName}</span>
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 shrink-0">
                      <Users className="h-4 w-4" />
                      <span>
                        {cmp.participantsCount}/{cmp.maxParticipants}
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
