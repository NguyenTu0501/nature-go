import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Crosshair,
  ImagePlus,
  Loader2,
  MapPin,
  Send,
} from 'lucide-react'
import { ApiClientError } from '../api/client'
import { useCreateReportMutation, useUploadImageMutation } from '../api/hooks'
import { LocationPickerMap } from '../components/map/LocationPickerMap'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import type { SeverityLevel } from '../types/api'
import { resolveImageUrl } from '../utils/image'

const SEVERITY_OPTIONS: Array<{
  value: SeverityLevel
  label: string
  hint: string
  activeClass: string
}> = [
  {
    value: 'LOW',
    label: 'Thấp',
    hint: 'Rác rải rác, dễ thu gom',
    activeClass: 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-500/20',
  },
  {
    value: 'MEDIUM',
    label: 'Trung bình',
    hint: 'Tích tụ cục bộ, cần nhóm nhỏ',
    activeClass: 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20',
  },
  {
    value: 'HIGH',
    label: 'Cao',
    hint: 'Bãi rác lớn, ảnh hưởng sinh hoạt',
    activeClass: 'border-orange-500 bg-orange-50 text-orange-900 ring-2 ring-orange-500/20',
  },
  {
    value: 'CRITICAL',
    label: 'Nghiêm trọng',
    hint: 'Rác thải độc hại / tắc dòng chảy',
    activeClass: 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-500/20',
  },
]

export function CreateReportPage() {
  const navigate = useNavigate()
  const uploadMutation = useUploadImageMutation()
  const createMutation = useCreateReportMutation()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<SeverityLevel>('HIGH')
  const [address, setAddress] = useState('')
  const [latitude, setLatitude] = useState(16.0544)
  const [longitude, setLongitude] = useState(108.2022)
  const [imageUrl, setImageUrl] = useState('')

  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [createdReportId, setCreatedReportId] = useState<string | null>(null)

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFormError(null)
    try {
      const uploaded = await uploadMutation.mutateAsync(file)
      setImageUrl(uploaded.url)
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message)
      } else {
        setFormError('Không thể tải ảnh lên. Vui lòng thử lại.')
      }
    }
  }

  const handleGetCurrentGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Trình duyệt không hỗ trợ định vị GPS.')
      return
    }
    setGpsLoading(true)
    setGpsError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(Number(pos.coords.latitude.toFixed(6)))
        setLongitude(Number(pos.coords.longitude.toFixed(6)))
        setGpsLoading(false)
      },
      () => {
        setGpsError('Không thể lấy tọa độ GPS. Bạn có thể chạm trực tiếp lên bản đồ.')
        setGpsLoading(false)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (title.trim().length < 5) {
      setFormError('Tiêu đề cần có ít nhất 5 ký tự.')
      return
    }
    if (description.trim().length < 10) {
      setFormError('Vui lòng mô tả hiện trạng chi tiết hơn (tối thiểu 10 ký tự).')
      return
    }
    if (address.trim().length < 4) {
      setFormError('Vui lòng nhập địa chỉ hoặc tên khu vực.')
      return
    }
    if (!imageUrl) {
      setFormError('Vui lòng tải lên ít nhất 1 ảnh hiện trường.')
      return
    }

    try {
      const created = await createMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        severity,
        latitude,
        longitude,
        address: address.trim(),
        imageUrl,
      })
      setCreatedReportId(created.id)
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message)
      } else {
        setFormError('Gửi báo cáo thất bại. Vui lòng thử lại.')
      }
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 animate-fade-slide-up">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Báo cáo điểm ô nhiễm mới
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Thông tin của bạn sẽ được Admin kiểm duyệt trước khi hiển thị công khai trên bản đồ.
        </p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Image Upload */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              1. Ảnh hiện trường <span className="text-rose-500">*</span>
            </label>
            <label className="group relative flex min-h-48 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-4 text-center transition-colors hover:border-emerald-400 hover:bg-emerald-50">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
              {uploadMutation.isPending ? (
                <div className="flex flex-col items-center gap-2 text-emerald-700">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="text-sm font-medium">Đang tải ảnh lên...</span>
                </div>
              ) : imageUrl ? (
                <div className="w-full space-y-2">
                  <img
                    src={resolveImageUrl(imageUrl)}
                    alt="Xem trước ảnh báo cáo"
                    className="mx-auto max-h-60 w-full rounded-xl object-cover"
                  />
                  <span className="inline-block text-xs font-semibold text-emerald-700">
                    Nhấn vào đây để chọn ảnh khác
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-600">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 transition-transform group-hover:scale-105">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    Chụp hoặc chọn ảnh từ thiết bị
                  </p>
                  <p className="text-xs text-slate-500">Hỗ trợ JPG, PNG, WEBP tối đa 5MB</p>
                </div>
              )}
            </label>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="report-title"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              2. Tiêu đề điểm ô nhiễm <span className="text-rose-500">*</span>
            </label>
            <input
              id="report-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Bãi rác tự phát ven kênh Lê Văn Hiến"
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Severity */}
          <div>
            <span className="mb-2 block text-sm font-semibold text-slate-800">
              3. Mức độ nghiêm trọng
            </span>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SEVERITY_OPTIONS.map((opt) => {
                const isSelected = severity === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSeverity(opt.value)}
                    className={[
                      'rounded-xl border p-3 text-left transition-all duration-150 cursor-pointer',
                      isSelected
                        ? opt.activeClass
                        : 'border-slate-200 bg-white hover:bg-slate-50',
                    ].join(' ')}
                  >
                    <div className="text-sm font-bold">{opt.label}</div>
                    <div className="text-xs opacity-80">{opt.hint}</div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="report-desc"
              className="mb-1.5 block text-sm font-semibold text-slate-800"
            >
              4. Mô tả hiện trạng <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="report-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả loại rác, phạm vi ảnh hưởng, đường tiếp cận..."
              className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Location Picker */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold text-slate-800">
                5. Vị trí trên bản đồ <span className="text-rose-500">*</span>
              </label>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                isLoading={gpsLoading}
                onClick={handleGetCurrentGps}
                leftIcon={<Crosshair className="h-4 w-4" />}
              >
                Lấy GPS hiện tại
              </Button>
            </div>

            <LocationPickerMap
              latitude={latitude}
              longitude={longitude}
              onChange={(lat, lng) => {
                setLatitude(lat)
                setLongitude(lng)
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Chạm vào bản đồ để ghim chính xác điểm ô nhiễm</span>
              <span className="font-mono font-medium text-slate-700">
                {latitude.toFixed(5)}, {longitude.toFixed(5)}
              </span>
            </div>

            {gpsError && (
              <p className="text-xs text-amber-700">{gpsError}</p>
            )}

            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Địa chỉ cụ thể (VD: Đường Lê Văn Hiến, Ngũ Hành Sơn, Đà Nẵng)"
                className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              {formError}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Link to="/map" className="w-full sm:w-auto">
              <Button type="button" variant="outline" fullWidth>
                Hủy bỏ
              </Button>
            </Link>
            <Button
              type="submit"
              size="lg"
              isLoading={createMutation.isPending}
              leftIcon={<Send className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              Gửi báo cáo
            </Button>
          </div>
        </form>
      </Card>

      <Modal
        isOpen={Boolean(createdReportId)}
        onClose={() => navigate('/map')}
        title="Gửi báo cáo thành công!"
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-sm text-slate-600">
            Cảm ơn bạn đã chung tay vì môi trường! Báo cáo của bạn đang ở trạng thái{' '}
            <strong className="text-slate-900">Chờ duyệt (PENDING)</strong> và sẽ hiển thị
            lên bản đồ ngay sau khi Admin xác minh.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Button
              variant="outline"
              fullWidth
              onClick={() => navigate(`/reports/${createdReportId}`)}
            >
              Xem chi tiết báo cáo
            </Button>
            <Button fullWidth onClick={() => navigate('/map')}>
              Về bản đồ tương tác
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
