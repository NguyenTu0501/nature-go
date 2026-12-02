const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:4000'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const mockImageStore = new Map<string, string>()

function makeSvgPlaceholder(title: string, bgTop: string, bgBottom: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <circle cx="640" cy="110" r="80" fill="${accent}" fill-opacity="0.22"/>
    <circle cx="140" cy="390" r="110" fill="${accent}" fill-opacity="0.16"/>
    <path d="M0 390 Q 220 310 420 380 T 800 350 L 800 500 L 0 500 Z" fill="${accent}" fill-opacity="0.28"/>
    <rect x="44" y="44" rx="14" ry="14" width="170" height="36" fill="#ffffff" fill-opacity="0.2"/>
    <text x="64" y="68" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="#ffffff">NATURE GO</text>
    <text x="48" y="255" font-family="system-ui, sans-serif" font-size="28" font-weight="700" fill="#ffffff">${title}</text>
    <text x="48" y="292" font-family="system-ui, sans-serif" font-size="16" fill="#ffffff" fill-opacity="0.88">Minh chứng hiện trường • Đà Nẵng</text>
  </svg>`
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

const DEFAULT_MOCK_IMAGES: Record<string, string> = {
  '/api/uploads/file/reports/sample-1.jpg': makeSvgPlaceholder(
    'Bãi rác tự phát ven kênh',
    '#0f766e',
    '#134e4a',
    '#34d399',
  ),
  '/api/uploads/file/reports/sample-2.jpg': makeSvgPlaceholder(
    'Rác thải nhựa bãi biển Mỹ Khê',
    '#b45309',
    '#78350f',
    '#fbbf24',
  ),
  '/api/uploads/file/reports/sample-3.jpg': makeSvgPlaceholder(
    'Điểm tập kết xà bần Liên Chiểu',
    '#be123c',
    '#881337',
    '#fb7185',
  ),
  '/api/uploads/file/reports/sample-4.jpg': makeSvgPlaceholder(
    'Kênh thoát nước đã được dọn sạch',
    '#15803d',
    '#14532d',
    '#4ade80',
  ),
  '/api/uploads/file/campaigns/campaign-1.jpg': makeSvgPlaceholder(
    'Dọn sạch điểm ô nhiễm ven kênh',
    '#047857',
    '#064e3b',
    '#6ee7b7',
  ),
  '/api/uploads/file/campaigns/campaign-2.jpg': makeSvgPlaceholder(
    'Chủ nhật xanh bãi biển Mỹ Khê',
    '#0284c7',
    '#0c4a6e',
    '#38bdf8',
  ),
  '/api/uploads/file/outcomes/before-1.jpg': makeSvgPlaceholder(
    'TRƯỚC DỌN DẸP • Rác thải ven kênh',
    '#b91c1c',
    '#7f1d1d',
    '#fca5a5',
  ),
  '/api/uploads/file/outcomes/after-1.jpg': makeSvgPlaceholder(
    'SAU DỌN DẸP • Bờ kênh xanh sạch',
    '#15803d',
    '#14532d',
    '#86efac',
  ),
}

export function registerMockUploadUrl(apiPath: string, dataUrl: string): void {
  mockImageStore.set(apiPath, dataUrl)
}

export function resolveImageUrl(url: string | null | undefined): string {
  if (!url) {
    return makeSvgPlaceholder('Nature GO', '#059669', '#065f46', '#6ee7b7')
  }
  if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  if (USE_MOCK) {
    if (mockImageStore.has(url)) {
      return mockImageStore.get(url)!
    }
    if (DEFAULT_MOCK_IMAGES[url]) {
      return DEFAULT_MOCK_IMAGES[url]
    }
    return makeSvgPlaceholder('Ảnh hiện trường', '#0d9488', '#115e59', '#5eead4')
  }
  if (url.startsWith('/api/')) {
    return `${API_ORIGIN}${url}`
  }
  return url
}
