import { useState } from 'react'
import {
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileWarning,
  MapPin,
  Scale,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import {
  useAdminStatsQuery,
  useModerateCampaignMutation,
  useModerateOutcomeMutation,
  useModerateReportMutation,
  useModerationQueueQuery,
} from '../api/hooks'
import { BeforeAfterSlider } from '../components/BeforeAfterSlider'
import { SeverityBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState, ErrorFallback } from '../components/ui/StateFeedback'
import { resolveImageUrl } from '../utils/image'

type AdminTab = 'reports' | 'campaigns' | 'outcomes'

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>('reports')

  const { data: stats, isLoading: isStatsLoading } = useAdminStatsQuery()
  const {
    data: queue,
    isLoading: isQueueLoading,
    isError: isQueueError,
    refetch,
  } = useModerationQueueQuery()

  const moderateReportMutation = useModerateReportMutation()
  const moderateCampaignMutation = useModerateCampaignMutation()
  const moderateOutcomeMutation = useModerateOutcomeMutation()

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6 animate-fade-slide-up">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-sm">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Admin Moderation Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Theo dõi chỉ số cộng đồng và kiểm duyệt báo cáo, chiến dịch, kết quả Trước/Sau.
          </p>
        </div>
      </div>

      {/* KPI Grid */}
      {isStatsLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Card padding="sm">
            <p className="text-xs text-slate-500">Tổng báo cáo</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{stats.totalReports}</p>
          </Card>
          <Card padding="sm" className="border-amber-200 bg-amber-50/40">
            <p className="text-xs text-amber-800">Báo cáo chờ duyệt</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-700">{stats.pendingReports}</p>
          </Card>
          <Card padding="sm" className="border-emerald-200 bg-emerald-50/40">
            <p className="text-xs text-emerald-800">Đã xử lý (Resolved)</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">{stats.resolvedReports}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500">Tổng chiến dịch</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">{stats.totalCampaigns}</p>
          </Card>
          <Card padding="sm" className="border-orange-200 bg-orange-50/40">
            <p className="text-xs text-orange-800">Chiến dịch chờ duyệt</p>
            <p className="mt-1 text-2xl font-extrabold text-orange-700">{stats.pendingCampaigns}</p>
          </Card>
          <Card padding="sm">
            <p className="text-xs text-slate-500">Lượt tham gia</p>
            <p className="mt-1 text-2xl font-extrabold text-teal-700">{stats.totalParticipants}</p>
          </Card>
        </div>
      ) : null}

      {/* Moderation Queue Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={[
            'flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-sm font-semibold transition-all cursor-pointer',
            activeTab === 'reports'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50',
          ].join(' ')}
        >
          <FileWarning className="h-4 w-4" />
          <span>Reports ({queue?.pendingReports.length ?? 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('campaigns')}
          className={[
            'flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-sm font-semibold transition-all cursor-pointer',
            activeTab === 'campaigns'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50',
          ].join(' ')}
        >
          <Users className="h-4 w-4" />
          <span>Campaigns ({queue?.pendingCampaigns.length ?? 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('outcomes')}
          className={[
            'flex flex-1 min-w-[140px] items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-sm font-semibold transition-all cursor-pointer',
            activeTab === 'outcomes'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50',
          ].join(' ')}
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>Outcomes ({queue?.pendingOutcomes.length ?? 0})</span>
        </button>
      </div>

      {/* Tab Content */}
      {isQueueLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
        </div>
      ) : isQueueError || !queue ? (
        <ErrorFallback onRetry={() => refetch()} />
      ) : activeTab === 'reports' ? (
        queue.pendingReports.length === 0 ? (
          <EmptyState
            title="Không còn báo cáo chờ duyệt"
            description="Tất cả báo cáo ô nhiễm mới đều đã được xử lý."
            icon={<CheckCircle2 className="h-6 w-6" />}
          />
        ) : (
          <div className="space-y-3">
            {queue.pendingReports.map((rep) => (
              <Card key={rep.id} className="flex flex-col md:flex-row gap-4 justify-between">
                <div className="flex flex-col sm:flex-row gap-4">
                  <img
                    src={resolveImageUrl(rep.imageUrl)}
                    alt={rep.title}
                    className="h-36 sm:h-28 sm:w-40 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityBadge severity={rep.severity} />
                      <span className="text-xs text-slate-500">
                        Bởi {rep.reporter.fullName}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{rep.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-2">{rep.description}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{rep.address}</span>
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-row md:flex-col justify-end gap-2 shrink-0">
                  <Button
                    size="sm"
                    isLoading={moderateReportMutation.isPending}
                    onClick={() =>
                      moderateReportMutation.mutate({
                        id: rep.id,
                        decision: { status: 'APPROVED' },
                      })
                    }
                    leftIcon={<Check className="h-4 w-4" />}
                  >
                    Duyệt hiển thị
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-rose-600 hover:bg-rose-50 border-rose-200"
                    isLoading={moderateReportMutation.isPending}
                    onClick={() =>
                      moderateReportMutation.mutate({
                        id: rep.id,
                        decision: { status: 'REJECTED', adminNote: 'Thông tin chưa rõ ràng' },
                      })
                    }
                    leftIcon={<X className="h-4 w-4" />}
                  >
                    Từ chối
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : activeTab === 'campaigns' ? (
        queue.pendingCampaigns.length === 0 ? (
          <EmptyState
            title="Không còn chiến dịch chờ duyệt"
            description="Tất cả đề xuất chiến dịch dọn dẹp đều đã được kiểm duyệt."
            icon={<CheckCircle2 className="h-6 w-6" />}
          />
        ) : (
          <div className="space-y-3">
            {queue.pendingCampaigns.map((cmp) => (
              <Card key={cmp.id} className="flex flex-col md:flex-row gap-4 justify-between">
                <div className="flex flex-col sm:flex-row gap-4">
                  <img
                    src={resolveImageUrl(cmp.coverImageUrl)}
                    alt={cmp.title}
                    className="h-36 sm:h-28 sm:w-40 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(cmp.startDate).toLocaleDateString('vi-VN')}
                      </span>
                      <span>• Tối đa {cmp.maxParticipants} người</span>
                      <span>• Bởi {cmp.organizer.fullName}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{cmp.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-2">{cmp.description}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{cmp.locationName}</span>
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-row md:flex-col justify-end gap-2 shrink-0">
                  <Button
                    size="sm"
                    isLoading={moderateCampaignMutation.isPending}
                    onClick={() =>
                      moderateCampaignMutation.mutate({
                        id: cmp.id,
                        decision: { status: 'APPROVED' },
                      })
                    }
                    leftIcon={<Check className="h-4 w-4" />}
                  >
                    Duyệt chiến dịch
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-rose-600 hover:bg-rose-50 border-rose-200"
                    isLoading={moderateCampaignMutation.isPending}
                    onClick={() =>
                      moderateCampaignMutation.mutate({
                        id: cmp.id,
                        decision: { status: 'REJECTED' },
                      })
                    }
                    leftIcon={<X className="h-4 w-4" />}
                  >
                    Từ chối
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : queue.pendingOutcomes.length === 0 ? (
        <EmptyState
          title="Không còn kết quả dọn dẹp chờ xác minh"
          description="Khi tình nguyện viên nộp ảnh Trước/Sau, mục cần xác minh sẽ hiển thị tại đây."
          icon={<CheckCircle2 className="h-6 w-6" />}
        />
      ) : (
        <div className="space-y-4">
          {queue.pendingOutcomes.map((out) => (
            <Card key={out.id} className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {out.campaignTitle || `Chiến dịch #${out.campaignId}`}
                  </h3>
                  <p className="text-sm text-slate-600 mt-0.5">{out.summary}</p>
                </div>
                {out.wasteCollectedKg !== undefined && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200 shrink-0">
                    <Scale className="h-3.5 w-3.5" />
                    {out.wasteCollectedKg} kg rác
                  </span>
                )}
              </div>

              <BeforeAfterSlider
                beforeUrl={out.beforeImageUrl}
                afterUrl={out.afterImageUrl}
              />

              <div className="flex flex-col sm:flex-row justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  className="text-rose-600 hover:bg-rose-50 border-rose-200"
                  isLoading={moderateOutcomeMutation.isPending}
                  onClick={() =>
                    moderateOutcomeMutation.mutate({
                      id: out.id,
                      decision: { status: 'REJECTED', adminNote: 'Ảnh chưa rõ kết quả' },
                    })
                  }
                  leftIcon={<X className="h-4 w-4" />}
                >
                  Từ chối minh chứng
                </Button>
                <Button
                  isLoading={moderateOutcomeMutation.isPending}
                  onClick={() =>
                    moderateOutcomeMutation.mutate({
                      id: out.id,
                      decision: { status: 'VERIFIED' },
                    })
                  }
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  Xác minh & Đánh dấu Đã xử lý
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
