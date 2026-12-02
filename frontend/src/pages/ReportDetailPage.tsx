import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  MapPin,
  PlusCircle,
  User as UserIcon,
  Users,
} from 'lucide-react'
import { useReportDetailQuery } from '../api/hooks'
import { PollutionMap } from '../components/map/PollutionMap'
import {
  CampaignStatusBadge,
  ReportStatusBadge,
  SeverityBadge,
} from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState, ErrorFallback } from '../components/ui/StateFeedback'
import { resolveImageUrl } from '../utils/image'

export function ReportDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const {
    data: report,
    isLoading,
    isError,
    refetch,
  } = useReportDetailQuery(id)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-5">
        <Skeleton className="h-8 w-40" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="h-72 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
          <div className="lg:col-span-5 space-y-4">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (isError || !report) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <ErrorFallback
          title="Không tìm thấy báo cáo"
          message="Điểm báo cáo này không tồn tại hoặc chưa được công khai."
          onRetry={() => refetch()}
        />
      </div>
    )
  }

  const formattedDate = new Date(report.createdAt).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6 animate-fade-slide-up">
      <div>
        <Link
          to="/map"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại bản đồ</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Image & Description */}
        <div className="lg:col-span-7 space-y-5">
          <Card padding="none" className="overflow-hidden">
            <div className="aspect-video w-full overflow-hidden bg-slate-100">
              <img
                src={resolveImageUrl(report.imageUrl)}
                alt={report.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={report.severity} />
                <ReportStatusBadge status={report.status} />
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                {report.title}
              </h1>

              <p className="text-sm sm:text-base leading-relaxed text-slate-700 whitespace-pre-line">
                {report.description}
              </p>

              <div className="grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 text-sm text-slate-600 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{report.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserIcon className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>Người báo cáo: {report.reporter.fullName}</span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>Ghi nhận lúc {formattedDate}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Related Campaigns */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900">
                Chiến dịch dọn dẹp liên quan ({report.campaigns.length})
              </h2>
            </div>

            {report.campaigns.length === 0 ? (
              <EmptyState
                title="Chưa có chiến dịch nào tại điểm này"
                description="Hãy khởi xướng một chiến dịch dọn dẹp để kêu gọi tình nguyện viên cùng hành động."
                action={
                  <Link to={`/campaigns/new?reportId=${report.id}`}>
                    <Button leftIcon={<PlusCircle className="h-4 w-4" />}>
                      Tạo chiến dịch dọn dẹp tại đây
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {report.campaigns.map((cmp) => (
                  <Link key={cmp.id} to={`/campaigns/${cmp.id}`} className="block">
                    <Card hoverable className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <CampaignStatusBadge status={cmp.status} />
                          <span className="text-xs text-slate-500">
                            {new Date(cmp.startDate).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900">{cmp.title}</h3>
                        <p className="text-xs text-slate-600">{cmp.locationName}</p>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700 shrink-0">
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

        {/* Right: Mini Map & Primary Action */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Vị trí trên bản đồ</h2>
              <p className="text-xs text-slate-500">
                Tọa độ: {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
              </p>
            </div>

            <PollutionMap
              reports={[report]}
              center={[report.latitude, report.longitude]}
              zoom={15}
              className="h-64 w-full"
            />

            <Link to={`/campaigns/new?reportId=${report.id}`} className="block">
              <Button
                fullWidth
                size="lg"
                leftIcon={<PlusCircle className="h-5 w-5" />}
              >
                Tạo chiến dịch dọn dẹp tại đây
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
