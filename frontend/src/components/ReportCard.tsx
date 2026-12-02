import { Link } from 'react-router-dom'
import { Calendar, MapPin, User as UserIcon } from 'lucide-react'
import type { PollutionReport } from '../types/api'
import { resolveImageUrl } from '../utils/image'
import { Card } from './ui/Card'
import { ReportStatusBadge, SeverityBadge } from './ui/Badge'

interface ReportCardProps {
  report: PollutionReport
  index?: number
}

export function ReportCard({ report, index = 0 }: ReportCardProps) {
  const formattedDate = new Date(report.createdAt).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  return (
    <Link
      to={`/reports/${report.id}`}
      className="block group animate-fade-slide-up"
      style={{ animationDelay: `${Math.min(index * 50, 250)}ms` }}
    >
      <Card hoverable padding="none" className="overflow-hidden h-full flex flex-col">
        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
          <img
            src={resolveImageUrl(report.imageUrl)}
            alt={report.title}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            <SeverityBadge severity={report.severity} />
          </div>
          <div className="absolute top-3 right-3">
            <ReportStatusBadge status={report.status} />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <h3 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
              {report.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
              {report.description}
            </p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
              <span className="truncate">{report.address}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 truncate">
                <UserIcon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                {report.reporter.fullName}
              </span>
              <span className="inline-flex items-center gap-1 shrink-0">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {formattedDate}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  )
}
