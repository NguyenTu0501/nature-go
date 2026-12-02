import { Link } from 'react-router-dom'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { ArrowRight, MapPin } from 'lucide-react'
import type { PollutionReport } from '../../types/api'
import { resolveImageUrl } from '../../utils/image'
import { ReportStatusBadge, SeverityBadge } from '../ui/Badge'

const DANANG_CENTER: [number, number] = [16.0544, 108.2022]

function createReportMarkerIcon(report: PollutionReport): L.DivIcon {
  const modifier =
    report.status === 'RESOLVED'
      ? 'marker-dot--resolved'
      : `marker-dot--${report.severity.toLowerCase()}`

  return L.divIcon({
    className: 'custom-nature-marker',
    html: `<div class="marker-dot ${modifier}"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -12],
  })
}

interface PollutionMapProps {
  reports: PollutionReport[]
  center?: [number, number]
  zoom?: number
  className?: string
}

export function PollutionMap({
  reports,
  center = DANANG_CENTER,
  zoom = 12,
  className = 'h-[500px] w-full',
}: PollutionMapProps) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {reports.map((report) => (
          <Marker
            key={report.id}
            position={[report.latitude, report.longitude]}
            icon={createReportMarkerIcon(report)}
          >
            <Popup maxWidth={270} minWidth={230}>
              <div className="space-y-2.5 p-0.5 font-sans">
                <div className="h-28 w-full overflow-hidden rounded-xl bg-slate-100">
                  <img
                    src={resolveImageUrl(report.imageUrl)}
                    alt={report.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <SeverityBadge severity={report.severity} />
                  <ReportStatusBadge status={report.status} />
                </div>
                <h4 className="text-sm font-bold leading-snug text-slate-900">
                  {report.title}
                </h4>
                <p className="flex items-start gap-1 text-xs text-slate-600">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{report.address}</span>
                </p>
                <Link
                  to={`/reports/${report.id}`}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  <span>Xem chi tiết</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
