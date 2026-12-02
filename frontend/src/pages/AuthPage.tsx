import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Leaf, Lock, Mail, Sparkles, User as UserIcon } from 'lucide-react'
import { ApiClientError } from '../api/client'
import { useLoginMutation, useRegisterMutation } from '../api/hooks'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'

type AuthMode = 'login' | 'register'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/'

  const loginMutation = useLoginMutation()
  const registerMutation = useRegisterMutation()
  const isSubmitting = loginMutation.isPending || registerMutation.isPending

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setFormError(null)
  }

  const validate = (): string | null => {
    if (mode === 'register' && fullName.trim().length < 2) {
      return 'Họ và tên cần có ít nhất 2 ký tự.'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Vui lòng nhập địa chỉ email hợp lệ.'
    }
    if (password.length < 6) {
      return 'Mật khẩu phải có ít nhất 6 ký tự.'
    }
    return null
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)

    const validationError = validate()
    if (validationError) {
      setFormError(validationError)
      return
    }

    try {
      if (mode === 'login') {
        await loginMutation.mutateAsync({ email: email.trim(), password })
      } else {
        await registerMutation.mutateAsync({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        })
      }
      navigate(redirectTo, { replace: true })
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message)
      } else {
        setFormError('Không thể xác thực tài khoản. Vui lòng thử lại.')
      }
    }
  }

  const fillDemoAccount = (demoEmail: string) => {
    setMode('login')
    setEmail(demoEmail)
    setPassword('Password123')
    setFormError(null)
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md flex-col justify-center px-4 py-8 animate-fade-slide-up">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/20">
          <Leaf className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {mode === 'login' ? 'Chào mừng trở lại' : 'Tham gia Nature GO'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          {mode === 'login'
            ? 'Đăng nhập để báo cáo điểm ô nhiễm và tham gia chiến dịch xanh.'
            : 'Tạo tài khoản miễn phí để chung tay bảo vệ môi trường địa phương.'}
        </p>
      </div>

      <Card padding="lg" className="border-emerald-100">
        {/* Smooth Mode Switcher */}
        <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={[
              'rounded-lg py-2 text-sm font-semibold transition-all duration-200 cursor-pointer',
              mode === 'login'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            ].join(' ')}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={[
              'rounded-lg py-2 text-sm font-semibold transition-all duration-200 cursor-pointer',
              mode === 'register'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            ].join(' ')}
          >
            Đăng ký
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {mode === 'register' && (
            <div className="animate-fade-slide-up">
              <label
                htmlFor="fullName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Họ và tên
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Mật khẩu
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-900 outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                required
              />
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {formError}
            </div>
          )}

          <Button type="submit" fullWidth size="lg" isLoading={isSubmitting}>
            {mode === 'login' ? 'Đăng nhập ngay' : 'Tạo tài khoản'}
          </Button>
        </form>

        {USE_MOCK && (
          <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Tài khoản dùng thử nhanh (Mock Mode)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('user@example.com')}
                className="rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                User: user@example.com
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@naturego.vn')}
                className="rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs font-medium text-teal-800 hover:bg-teal-100 transition-colors cursor-pointer"
              >
                Admin: admin@naturego.vn
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
