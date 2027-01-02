import {
  Award,
  BarChart3,
  Bell,
  CalendarCog,
  LogOut,
  MessageSquareText,
  QrCode,
} from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const isAdmin = user?.role === 'admin'

  const navItems = [
    ...(isAdmin ? [{ to: '/admin', label: 'Overview & Analytics', icon: BarChart3, end: true }] : []),
    ...(isAdmin ? [{ to: '/admin/events', label: 'Events & Registrations', icon: CalendarCog }] : []),
    { to: '/admin/attendance', label: 'QR Attendance Scanner', icon: QrCode },
    ...(isAdmin ? [{ to: '/admin/feedback', label: 'Feedback Reports', icon: MessageSquareText }] : []),
    ...(isAdmin ? [{ to: '/admin/certificates', label: 'Certificates', icon: Award }] : []),
    ...(isAdmin ? [{ to: '/admin/notifications', label: 'Notifications', icon: Bell }] : []),
  ]

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen text-slate-900 flex flex-col lg:flex-row">
      <header className="glass-bar lg:hidden sticky top-3 z-40 mx-3 flex items-center justify-between rounded-2xl border px-4 py-3">
        <BrandLogo to={isAdmin ? '/admin' : '/admin/attendance'} />
      </header>

      <nav
        aria-label="Admin pages"
        className="glass-bar lg:hidden sticky top-20 z-30 mx-3 mt-2 overflow-x-auto rounded-2xl border p-2"
      >
        <div className="flex w-max items-center gap-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border border-white bg-white/95 text-slate-800 shadow-sm'
                    : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <aside className="glass-bar hidden lg:sticky lg:top-5 lg:my-5 lg:ml-5 lg:h-[calc(100vh-2.5rem)] lg:flex lg:w-68 shrink-0 rounded-3xl border p-5 flex-col justify-between">
        <div>
          <div className="hidden lg:block mb-8">
            <BrandLogo to={isAdmin ? '/admin' : '/admin/attendance'} />
          </div>

          <div className="mb-5 rounded-2xl border border-white/80 bg-white/70 p-3 shadow-sm">
            <div className="text-xs font-semibold text-slate-900">{user?.full_name}</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
              {user?.role} Portal
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/90 text-slate-800 border border-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/60 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 flex items-center gap-2.5 rounded-xl border border-blue-200 bg-white/65 px-3.5 py-2.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </aside>

      <main className="flex-1 p-5 sm:p-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  )
}
