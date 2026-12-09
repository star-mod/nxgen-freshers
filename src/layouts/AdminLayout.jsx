import {
  Award,
  BarChart3,
  Bell,
  CalendarCog,
  LogOut,
  Menu,
  MessageSquareText,
  QrCode,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const isAdmin = user?.role === 'admin'

  const navItems = [
    ...(isAdmin ? [{ to: '/admin', label: 'Overview & Analytics', icon: BarChart3, end: true }] : []),
    ...(isAdmin ? [{ to: '/admin/events', label: 'Events & Registrations', icon: CalendarCog }] : []),
    { to: '/admin/attendance', label: 'Attendance & Registrations', icon: QrCode },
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
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b border-white/60 bg-white/65 px-4 py-3 backdrop-blur-2xl">
        <BrandLogo to={isAdmin ? '/admin' : '/admin/attendance'} />
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl p-2 text-slate-700 hover:bg-white/70"
          aria-label="Toggle admin sidebar"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <aside
        className={`${
          open ? 'block' : 'hidden'
        } lg:block w-full lg:w-68 shrink-0 border-b lg:border-b-0 lg:border-r border-white/70 bg-white/55 backdrop-blur-2xl p-5 flex flex-col justify-between`}
      >
        <div>
          <div className="hidden lg:block mb-8">
            <BrandLogo to={isAdmin ? '/admin' : '/admin/attendance'} />
          </div>

          <div className="mb-5 rounded-2xl border border-white/80 bg-white/70 p-3 shadow-sm">
            <div className="text-xs font-semibold text-slate-900">{user?.full_name}</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-orange-600">
              {user?.role} Portal
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/90 text-orange-700 border border-white shadow-sm'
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
          className="mt-6 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-white/60 px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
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
