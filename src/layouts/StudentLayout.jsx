import {
  Award,
  Calendar,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Ticket,
  UserCircle,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/registrations', label: 'My Registrations', icon: Ticket },
  { to: '/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/profile-setup', label: 'Profile', icon: UserCircle },
]

export default function StudentLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen text-slate-900 flex flex-col">
      <header className="sticky top-3 z-40 px-3 sm:px-6">
        <div className="glass-bar mx-auto max-w-7xl rounded-2xl border px-2 sm:px-3">
          <div className="flex items-center justify-between px-2 py-2.5 sm:px-3">
            <BrandLogo to="/dashboard" inverse />

            <nav className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-xl border border-transparent px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive ? 'glass-nav-active' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-semibold text-white">{user?.full_name}</div>
                <div className="text-[11px] text-slate-400">{user?.college_name || 'Student'}</div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="lg:hidden rounded-xl p-2 text-slate-200 hover:bg-white/10 hover:text-white"
              aria-label="Toggle student menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {open && (
            <div className="glass-bar-menu lg:hidden mb-2 rounded-xl border px-3 py-3 space-y-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl border border-transparent px-3 py-2.5 text-sm font-medium ${
                      isActive ? 'glass-nav-active' : 'text-slate-200 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-400/10"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
