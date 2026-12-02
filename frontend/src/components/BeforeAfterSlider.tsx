import { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { resolveImageUrl } from '../utils/image'

interface BeforeAfterSliderProps {
  beforeUrl: string
  afterUrl: string
  beforeLabel?: string
  afterLabel?: string
}

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  beforeLabel = 'Trước dọn dẹp',
  afterLabel = 'Sau dọn dẹp',
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50)

  return (
    <div className="space-y-2">
      <div className="relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        {/* After Image (Full background) */}
        <img
          src={resolveImageUrl(afterUrl)}
          alt={afterLabel}
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        {/* Before Image (Clipped by slider position) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={resolveImageUrl(beforeUrl)}
            alt={beforeLabel}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-slate-900/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-emerald-700/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
          {afterLabel}
        </span>

        {/* Divider Line & Handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-md"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-emerald-600 text-white shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Interactive Range Input */}
        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Thanh trượt so sánh ảnh trước và sau"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
      <p className="text-center text-xs text-slate-500">
        Kéo thanh trượt sang trái/phải để so sánh hiện trạng Trước và Sau khi dọn dẹp
      </p>
    </div>
  )
}
