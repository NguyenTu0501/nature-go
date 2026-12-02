import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Calendar,
  Compass,
  Leaf,
  LogIn,
  LogOut,
  Map as MapIcon,
  PlusCircle,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { Button } from '../components/ui/Button'

function NavItem({
  to,
  label,
  icon,
}: {
  to: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        [
          'inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150',
          isActive
            ? 'bg-emerald-50 text-emerald-700 font-semibold'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
        ].join(' ')
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  )
}

function MobileBottomNavItem({
  to,
  label,
  icon,
}: {
  to: string
  label: string
  icon: React.ReactNode
}) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        [
          'flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors',
          isActive ? 'text-emerald-700 font-semibold' : 'text-slate-500',
        ].join(' ')
      }
    >
      {icon}
      <span>{label}</span>
    </NavLink>
  )
}

export function MainLayout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f6faf7]">
      {/* Sticky Desktop & Mobile Top Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-100/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="text-base font-extrabold tracking-tight text-slate-900">
                Nature <span className="text-emerald-600">GO</span>
              </span>
              <span className="hidden sm:block text-[11px] font-medium text-slate-500">
                Hành động xanh Đà Nẵng
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <NavItem to="/" label="Khám phá" icon={<Compass className="h-4 w-4" />} />
            <NavItem to="/map" label="Bản đồ" icon={<MapIcon className="h-4 w-4" />} />
            <NavItem
              to="/campaigns"
              label="Chiến dịch"
              icon={<Calendar className="h-4 w-4" />}
            />
            {isAdmin && (
              <NavItem
                to="/admin"
                label="Quản trị"
                icon={<ShieldCheck className="h-4 w-4" />}
              />
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Link to="/reports/new" className="hidden sm:inline-flex">
              <Button size="sm" leftIcon={<PlusCircle className="h-4 w-4" />}>
                Báo cáo ô nhiễm
              </Button>
            </Link>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline max-w-[120px] truncate">
                    {user.fullName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Đăng xuất"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <Link to="/auth">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<LogIn className="h-4 w-4" />}
                >
                  Đăng nhập
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-10">
        <Outlet />
      </main>

      {/* Desktop Footer */}
      <footer className="hidden md:block border-t border-emerald-100 bg-white py-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4 text-emerald-600" />
            <span>Nature GO — Kết nối cộng đồng hành động vì môi trường xanh.</span>
          </div>
          <span>Hackathon MVP • SynapseOne</span>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar (375px+) */}
      <nav
        aria-label="Điều hướng di động"
        className="fixed bottom-0 inset-x-0 z-30 flex md:hidden items-center justify-around border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe"
      >
        <MobileBottomNavItem
          to="/"
          label="Khám phá"
          icon={<Compass className="h-5 w-5" />}
        />
        <MobileBottomNavItem
          to="/map"
          label="Bản đồ"
          icon={<MapIcon className="h-5 w-5" />}
        />
        <Link
          to="/reports/new"
          className="flex flex-col items-center justify-center -mt-4"
          aria-label="Báo cáo điểm ô nhiễm"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 active:scale-95 transition-transform">
            <PlusCircle className="h-6 w-6" />
          </div>
          <span className="mt-0.5 text-[10px] font-semibold text-emerald-700">
            Báo cáo
          </span>
        </Link>
        <MobileBottomNavItem
          to="/campaigns"
          label="Chiến dịch"
          icon={<Calendar className="h-5 w-5" />}
        />
        <MobileBottomNavItem
          to={isAuthenticated ? '/profile' : '/auth'}
          label={isAuthenticated ? 'Hồ sơ' : 'Đăng nhập'}
          icon={<UserIcon className="h-5 w-5" />}
        />
      </nav>
    </div>
  )
}
