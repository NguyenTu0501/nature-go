import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, ImagePlus, Loader2, MapPin, Send } from 'lucide-react'
import { ApiClientError } from '../api/client'
import {
  useCreateCampaignMutation,
  useReportDetailQuery,
  useUploadImageMutation,
} from '../api/hooks'
import { LocationPickerMap } from '../components/map/LocationPickerMap'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { resolveImageUrl } from '../utils/image'

export function CreateCampaignPage() {
  const [searchParams] = useSearchParams()
  const reportId = searchParams.get('reportId') || ''
  const navigate = useNavigate()

  const { data: linkedReport } = useReportDetailQuery(reportId)
  const uploadMutation = useUploadImageMutation()
  const createMutation = useCreateCampaignMutation()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('2026-12-10T07:30')
  const [endDate, setEndDate] = useState('2026-12-10T10:30')
  const [locationName, setLocationName] = useState('')
  const [latitude, setLatitude] = useState(16.0544)
  const [longitude, setLongitude] = useState(108.2022)
  const [maxParticipants, setMaxParticipants] = useState('25')
  const [coverImageUrl, setCoverImageUrl] = useState('/api/uploads/file/campaigns/campaign-1.jpg')
  const [formError, setFormError] = useState<string | null>(null)
  const [createdId, setCreatedId] = useState<string | null>(null)

  useEffect(() => {
    if (linkedReport) {
      setTitle((prev) => prev || `Dọn sạch: ${linkedReport.title}`)
      setLocationName((prev) => prev || linkedReport.address)
      setLatitude(linkedReport.latitude)
      setLongitude(linkedReport.longitude)
    }
  }, [linkedReport])

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFormError(null)
    try {
      const uploaded = await uploadMutation.mutateAsync(file)
      setCoverImageUrl(uploaded.url)
    } catch (err) {
      setFormError(err instanceof ApiClientError ? err.message : 'Tải ảnh thất bại.')
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (title.trim().length < 5) {
      setFormError('Tên chiến dịch cần ít nhất 5 ký tự.')
      return
    }
    if (description.trim().length < 10) {
      setFormError('Vui lòng mô tả kế hoạch dọn dẹp (tối thiểu 10 ký tự).')
      return
    }
    if (!locationName.trim()) {
      setFormError('Vui lòng nhập địa điểm tập trung.')
      return
    }
    const maxNum = Number(maxParticipants)
    if (!Number.isFinite(maxNum) || maxNum < 2) {
      setFormError('Số lượng tình nguyện viên tối đa phải từ 2 trở lên.')
      return
    }

    try {
      const created = await createMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        locationName: locationName.trim(),
        latitude,
        longitude,
        maxParticipants: maxNum,
        coverImageUrl,
        reportId: reportId || null,
      })
      setCreatedId(created.id)
    } catch (err) {
      setFormError(err instanceof ApiClientError ? err.message : 'Tạo chiến dịch thất bại.')
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 animate-fade-slide-up">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Tạo chiến dịch dọn dẹp mới
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {linkedReport
            ? `Chiến dịch này được gắn với báo cáo: "${linkedReport.title}".`
            : 'Kêu gọi tình nguyện viên cùng tham gia dọn dẹp điểm ô nhiễm.'}
        </p>
      </div>

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Ảnh bìa chiến dịch
            </label>
            <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/40 p-3 text-center hover:border-emerald-400">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="sr-only"
              />
              {uploadMutation.isPending ? (
                <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
              ) : coverImageUrl ? (
                <div className="w-full space-y-1.5">
                  <img
                    src={resolveImageUrl(coverImageUrl)}
                    alt="Ảnh bìa chiến dịch"
                    className="h-44 w-full rounded-xl object-cover"
                  />
                  <span className="text-xs font-semibold text-emerald-700">
                    Nhấn để đổi ảnh bìa khác
                  </span>
                </div>
              ) : (
                <div className="space-y-1 text-slate-600">
                  <ImagePlus className="mx-auto h-7 w-7 text-emerald-600" />
                  <p className="text-sm font-semibold">Chọn ảnh bìa chiến dịch</p>
                </div>
              )}
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Tên chiến dịch *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Chủ nhật xanh dọn sạch kênh Hòa Quý"
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Kế hoạch & dụng cụ chuẩn bị *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Trang bị bao tay, bao tải, phân loại rác tại nguồn..."
              className="w-full rounded-xl border border-slate-200 p-3.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                Thời gian bắt đầu
              </label>
              <input
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                Thời gian kết thúc
              </label>
              <input
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Số lượng tình nguyện viên tối đa
            </label>
            <input
              type="number"
              min="2"
              max="500"
              value={maxParticipants}
              onChange={(e) => setMaxParticipants(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-800">
              Vị trí tập trung trên bản đồ *
            </label>
            <LocationPickerMap
              latitude={latitude}
              longitude={longitude}
              onChange={(lat, lng) => {
                setLatitude(lat)
                setLongitude(lng)
              }}
            />
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Tên địa điểm tập trung (VD: Kênh Hòa Quý, Đà Nẵng)"
                className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-3.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Link to="/campaigns" className="w-full sm:w-auto">
              <Button type="button" variant="outline" fullWidth>
                Hủy bỏ
              </Button>
            </Link>
            <Button
              type="submit"
              size="lg"
              isLoading={createMutation.isPending}
              leftIcon={<Send className="h-4 w-4" />}
            >
              Tạo chiến dịch
            </Button>
          </div>
        </form>
      </Card>

      <Modal
        isOpen={Boolean(createdId)}
        onClose={() => navigate('/campaigns')}
        title="Đã tạo chiến dịch!"
      >
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-sm text-slate-600">
            Chiến dịch của bạn đang ở trạng thái <strong>Chờ duyệt (PENDING)</strong> và sẽ mở đăng ký ngay sau khi Admin phê duyệt.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="outline"
              fullWidth
              onClick={() => navigate(`/campaigns/${createdId}`)}
            >
              Xem chiến dịch
            </Button>
            <Button fullWidth onClick={() => navigate('/campaigns')}>
              Về danh sách
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
