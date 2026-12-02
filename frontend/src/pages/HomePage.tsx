import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Map as MapIcon,
  MapPin,
  PlusCircle,
  Sparkles,
  Users,
} from 'lucide-react'
import { useCampaignsQuery, useReportsQuery } from '../api/hooks'
import { ReportCard } from '../components/ReportCard'
import { CampaignStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ReportCardSkeleton, Skeleton } from '../components/ui/Skeleton'
import { EmptyState, ErrorFallback } from '../components/ui/StateFeedback'
import { resolveImageUrl } from '../utils/image'

export function HomePage() {
  const {
    data: reports,
    isLoading: isReportsLoading,
    isError: isReportsError,
    refetch: refetchReports,
  } = useReportsQuery()

  const { data: campaigns, isLoading: isCampaignsLoading } = useCampaignsQuery()

  const resolvedCount = reports?.filter((r) => r.status === 'RESOLVED').length ?? 0
  const totalReportsCount = reports?.length ?? 0
  const totalCampaignsCount = campaigns?.length ?? 0
  const totalVolunteersCount =
    campaigns?.reduce((sum, c) => sum + c.participantsCount, 0) ?? 0

  return (
    <div className="space-y-10 pb-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-teal-300/15 blur-2xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
          <div className="max-w-2xl animate-fade-slide-up">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-emerald-200" />
              <span>Cộng đồng hành động vì môi trường Đà Nẵng</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
              Phát hiện điểm ô nhiễm, cùng nhau dọn sạch thiên nhiên
            </h1>
            <p className="mt-4 text-sm sm:text-base text-emerald-50/90 leading-relaxed">
              Chụp ảnh hiện trường ngay trên điện thoại, ghim vị trí lên bản đồ
              tương tác và kết nối tình nguyện viên tổ chức chiến dịch dọn dẹp thực tế.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link to="/reports/new" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  fullWidth
                  className="bg-white text-emerald-800 hover:bg-emerald-50 shadow-lg"
                  leftIcon={<PlusCircle className="h-5 w-5" />}
                >
                  Báo cáo điểm ô nhiễm
                </Button>
              </Link>
              <Link to="/map" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  fullWidth
                  variant="ghost"
                  className="border border-white/30 bg-white/10 text-white hover:bg-white/20"
                  leftIcon={<MapIcon className="h-5 w-5" />}
                >
                  Xem bản đồ tương tác
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="mx-auto -mt-12 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          <Card className="border-emerald-100 animate-fade-slide-up">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {totalReportsCount}
                </p>
                <p className="text-xs text-slate-500">Điểm đã ghi nhận</p>
              </div>
            </div>
          </Card>

          <Card
            className="border-emerald-100 animate-fade-slide-up"
            style={{ animationDelay: '50ms' }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {resolvedCount}
                </p>
                <p className="text-xs text-slate-500">Điểm đã làm sạch</p>
              </div>
            </div>
          </Card>

          <Card
            className="border-emerald-100 animate-fade-slide-up"
            style={{ animationDelay: '100ms' }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {totalCampaignsCount}
                </p>
                <p className="text-xs text-slate-500">Chiến dịch xanh</p>
              </div>
            </div>
          </Card>

          <Card
            className="border-emerald-100 animate-fade-slide-up"
            style={{ animationDelay: '150ms' }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-extrabold text-slate-900">
                  {totalVolunteersCount}
                </p>
                <p className="text-xs text-slate-500">Tình nguyện viên</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Featured Pollution Reports */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Điểm ô nhiễm cần chung tay
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Các báo cáo đã được cộng đồng xác minh trên địa bàn.
            </p>
          </div>
          <Link
            to="/map"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800 shrink-0"
          >
            <span>Mở bản đồ</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isReportsLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ReportCardSkeleton key={i} />
            ))}
          </div>
        ) : isReportsError ? (
          <ErrorFallback onRetry={() => refetchReports()} />
        ) : !reports || reports.length === 0 ? (
          <EmptyState
            title="Chưa có báo cáo nào"
            description="Hãy là người đầu tiên chia sẻ điểm ô nhiễm cần dọn dẹp tại khu vực của bạn."
            action={
              <Link to="/reports/new">
                <Button leftIcon={<PlusCircle className="h-4 w-4" />}>
                  Tạo báo cáo ngay
                </Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reports.slice(0, 4).map((report, index) => (
              <ReportCard key={report.id} report={report} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* Featured Campaigns */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Chiến dịch dọn dẹp sắp tới
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Đăng ký tham gia cùng tình nguyện viên địa phương.
            </p>
          </div>
          <Link
            to="/campaigns"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800 shrink-0"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isCampaignsLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-44 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : campaigns && campaigns.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {campaigns.slice(0, 2).map((campaign) => {
              const progress = Math.min(
                100,
                Math.round((campaign.participantsCount / campaign.maxParticipants) * 100),
              )
              return (
                <Link key={campaign.id} to={`/campaigns/${campaign.id}`} className="block group">
                  <Card hoverable padding="none" className="overflow-hidden sm:flex">
                    <div className="h-40 sm:h-auto sm:w-44 shrink-0 overflow-hidden bg-slate-100">
                      <img
                        src={resolveImageUrl(campaign.coverImageUrl)}
                        alt={campaign.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <CampaignStatusBadge status={campaign.status} />
                          <span className="text-xs text-slate-500">
                            {new Date(campaign.startDate).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                          {campaign.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span className="truncate">{campaign.locationName}</span>
                        </p>
                      </div>

                      <div className="mt-4">
                        <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
                          <span>Tình nguyện viên</span>
                          <span className="font-bold text-emerald-700">
                            {campaign.participantsCount}/{campaign.maxParticipants}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        ) : (
          <EmptyState
            title="Chưa có chiến dịch nào"
            description="Bạn có thể tạo chiến dịch dọn dẹp từ một điểm báo cáo ô nhiễm."
          />
        )}
      </section>
    </div>
  )
}
