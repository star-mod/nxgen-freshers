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
      <header className="lg:hidden sticky top-3 z-40 px-3">
        <div className="glass-bar flex items-center justify-between rounded-2xl border px-3 py-2.5">
          <BrandLogo to={isAdmin ? '/admin' : '/admin/attendance'} inverse />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl p-2 text-slate-200 hover:bg-white/10 hover:text-white"
            aria-label="Toggle admin sidebar"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <aside
        className={`${
          open ? 'block' : 'hidden'
        } glass-bar mx-3 mb-3 lg:mx-5 lg:my-5 lg:ml-5 lg:mb-5 lg:sticky lg:top-5 lg:h-[calc(100vh-2.5rem)] lg:w-72 w-auto shrink-0 rounded-2xl lg:rounded-3xl border p-4 lg:p-5 flex flex-col justify-between`}
      >
        <div>
          <div className="hidden lg:block mb-8">
            <BrandLogo to={isAdmin ? '/admin' : '/admin/attendance'} inverse />
          </div>

          <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-3 shadow-inner shadow-white/5">
            <div className="text-xs font-semibold text-white">{user?.full_name}</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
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
                  `flex items-center gap-3 rounded-xl border border-transparent px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'glass-nav-active'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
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
          className="mt-6 flex items-center gap-2.5 rounded-xl border border-rose-200/15 bg-rose-300/5 px-3.5 py-2.5 text-sm font-medium text-rose-200 hover:bg-rose-300/10"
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
