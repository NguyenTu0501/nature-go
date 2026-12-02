import { useState } from 'react'
import { Link } from 'react-router-dom'
import { List, Map as MapIcon, PlusCircle, Search } from 'lucide-react'
import { useReportsQuery } from '../api/hooks'
import { PollutionMap } from '../components/map/PollutionMap'
import { ReportCard } from '../components/ReportCard'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { EmptyState, ErrorFallback } from '../components/ui/StateFeedback'
import type { SeverityLevel } from '../types/api'

type SeverityFilter = 'ALL' | SeverityLevel

const FILTER_OPTIONS: Array<{ value: SeverityFilter; label: string; dotClass?: string }> = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'CRITICAL', label: 'Nghiêm trọng', dotClass: 'bg-rose-600' },
  { value: 'HIGH', label: 'Cao', dotClass: 'bg-orange-500' },
  { value: 'MEDIUM', label: 'Trung bình', dotClass: 'bg-amber-500' },
  { value: 'LOW', label: 'Thấp', dotClass: 'bg-sky-500' },
]

export function MapPage() {
  const [severity, setSeverity] = useState<SeverityFilter>('ALL')
  const [search, setSearch] = useState('')
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map')

  const {
    data: reports = [],
    isLoading,
    isError,
    refetch,
  } = useReportsQuery({
    severity,
    search,
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 space-y-4">
      {/* Header & Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Bản đồ điểm ô nhiễm
          </h1>
          <p className="text-sm text-slate-600">
            Hiển thị các điểm đã duyệt (APPROVED) và đã xử lý (RESOLVED).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile Map/List toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileView('map')}
              className={[
                'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                mobileView === 'map'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900',
              ].join(' ')}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Bản đồ</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={[
                'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                mobileView === 'list'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900',
              ].join(' ')}
            >
              <List className="h-3.5 w-3.5" />
              <span>Danh sách ({reports.length})</span>
            </button>
          </div>

          <Link to="/reports/new" className="hidden sm:inline-flex">
            <Button size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
              Báo cáo điểm mới
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc địa chỉ..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {FILTER_OPTIONS.map((opt) => {
            const active = severity === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setSeverity(opt.value)}
                className={[
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer',
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                ].join(' ')}
              >
                {opt.dotClass && (
                  <span
                    className={`h-2 w-2 rounded-full ${active ? 'bg-white' : opt.dotClass}`}
                  />
                )}
                <span>{opt.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Map + Split List */}
      {isError ? (
        <ErrorFallback onRetry={() => refetch()} />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Map Area */}
          <div
            className={[
              'lg:col-span-8',
              mobileView === 'map' ? 'block' : 'hidden lg:block',
            ].join(' ')}
          >
            {isLoading ? (
              <Skeleton className="h-[480px] sm:h-[580px] w-full" />
            ) : (
              <PollutionMap
                reports={reports}
                className="h-[480px] sm:h-[580px] w-full shadow-xs"
              />
            )}

            {/* Legend */}
            <div className="mt-2.5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Chú giải:</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-600" />
                Nghiêm trọng
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-orange-500" />
                Cao
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-amber-500" />
                Trung bình
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-sky-500" />
                Thấp
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-green-600" />
                Đã xử lý (RESOLVED)
              </span>
            </div>
          </div>

          {/* Side List (Desktop always visible, Mobile toggleable) */}
          <div
            className={[
              'lg:col-span-4 space-y-3 lg:max-h-[630px] lg:overflow-y-auto lg:pr-1',
              mobileView === 'list' ? 'block' : 'hidden lg:block',
            ].join(' ')}
          >
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-44 w-full" />
              </div>
            ) : reports.length === 0 ? (
              <EmptyState
                title="Không có điểm phù hợp"
                description="Thử thay đổi bộ lọc mức độ hoặc từ khóa tìm kiếm."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSeverity('ALL')
                      setSearch('')
                    }}
                  >
                    Đặt lại bộ lọc
                  </Button>
                }
              />
            ) : (
              reports.map((report, index) => (
                <ReportCard key={report.id} report={report} index={index} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
