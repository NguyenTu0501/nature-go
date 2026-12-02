import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, PlusCircle, Users } from 'lucide-react'
import { useCampaignsQuery } from '../api/hooks'
import { CampaignStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ReportCardSkeleton } from '../components/ui/Skeleton'
import { EmptyState, ErrorFallback } from '../components/ui/StateFeedback'
import { resolveImageUrl } from '../utils/image'

type CampaignFilter = 'ALL' | 'APPROVED' | 'COMPLETED'

const FILTER_TABS: Array<{ value: CampaignFilter; label: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'APPROVED', label: 'Đang mở đăng ký' },
  { value: 'COMPLETED', label: 'Đã hoàn thành' },
]

export function CampaignListPage() {
  const [filter, setFilter] = useState<CampaignFilter>('ALL')

  const statusParam = filter === 'ALL' ? undefined : filter
  const {
    data: campaigns = [],
    isLoading,
    isError,
    refetch,
  } = useCampaignsQuery({ status: statusParam })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6 animate-fade-slide-up">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Chiến dịch dọn dẹp cộng đồng
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Đăng ký tham gia các hoạt động làm sạch môi trường đang diễn ra tại Đà Nẵng.
          </p>
        </div>
        <Link to="/campaigns/new" className="w-full sm:w-auto">
          <Button fullWidth leftIcon={<PlusCircle className="h-4 w-4" />}>
            Tạo chiến dịch mới
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.value
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={[
                'shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer',
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
              ].join(' ')}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <ReportCardSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <ErrorFallback onRetry={() => refetch()} />
      ) : campaigns.length === 0 ? (
        <EmptyState
          title="Chưa có chiến dịch phù hợp"
          description="Bạn có thể khởi xướng một chiến dịch dọn dẹp mới để kêu gọi mọi người cùng tham gia."
          action={
            <Link to="/campaigns/new">
              <Button leftIcon={<PlusCircle className="h-4 w-4" />}>
                Tạo chiến dịch ngay
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign, idx) => {
            const progress = Math.min(
              100,
              Math.round((campaign.participantsCount / campaign.maxParticipants) * 100),
            )
            return (
              <Link
                key={campaign.id}
                to={`/campaigns/${campaign.id}`}
                className="block group animate-fade-slide-up"
                style={{ animationDelay: `${Math.min(idx * 50, 200)}ms` }}
              >
                <Card hoverable padding="none" className="overflow-hidden h-full flex flex-col">
                  <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                    <img
                      src={resolveImageUrl(campaign.coverImageUrl)}
                      alt={campaign.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <CampaignStatusBadge status={campaign.status} />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 space-y-4">
                    <div>
                      <h3 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                        {campaign.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                        {campaign.description}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1 text-xs text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span className="truncate">{campaign.locationName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span>
                            {new Date(campaign.startDate).toLocaleString('vi-VN', {
                              day: '2-digit',
                              month: '2-digit',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 text-slate-600">
                            <Users className="h-3.5 w-3.5 text-emerald-600" />
                            Tình nguyện viên
                          </span>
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
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
