import type { CampaignStatus, ReportStatus, SeverityLevel } from '../../types/api'

const SEVERITY_META: Record<
  SeverityLevel,
  { label: string; classes: string; dotClass: string }
> = {
  LOW: {
    label: 'Thấp',
    classes: 'bg-sky-50 text-sky-700 border-sky-200',
    dotClass: 'bg-sky-500',
  },
  MEDIUM: {
    label: 'Trung bình',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  HIGH: {
    label: 'Cao',
    classes: 'bg-orange-50 text-orange-800 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  CRITICAL: {
    label: 'Nghiêm trọng',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-600',
  },
}

const REPORT_STATUS_META: Record<ReportStatus, { label: string; classes: string }> = {
  PENDING: {
    label: 'Chờ duyệt',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  APPROVED: {
    label: 'Đã duyệt',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  REJECTED: {
    label: 'Từ chối',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  RESOLVED: {
    label: 'Đã xử lý',
    classes: 'bg-green-100 text-green-800 border-green-300',
  },
}

const CAMPAIGN_STATUS_META: Record<CampaignStatus, { label: string; classes: string }> = {
  PENDING: {
    label: 'Chờ duyệt',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  APPROVED: {
    label: 'Đang mở',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  REJECTED: {
    label: 'Từ chối',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  COMPLETED: {
    label: 'Đã hoàn thành',
    classes: 'bg-teal-50 text-teal-800 border-teal-200',
  },
}

export function SeverityBadge({ severity }: { severity: SeverityLevel }) {
  const meta = SEVERITY_META[severity]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  )
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const meta = REPORT_STATUS_META[status]
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      {meta.label}
    </span>
  )
}

export function CampaignStatusBadge({ status }: { status: CampaignStatus }) {
  const meta = CAMPAIGN_STATUS_META[status]
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.classes}`}
    >
      {meta.label}
    </span>
  )
}
