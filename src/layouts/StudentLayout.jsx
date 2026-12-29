import {
  Award,
  Calendar,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Ticket,
  UserCircle,
} from 'lucide-react'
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
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen text-slate-900 flex flex-col">
      <header className="glass-bar sticky top-3 z-40 mx-3 max-w-7xl rounded-2xl border sm:mx-auto">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <BrandLogo to="/dashboard" />

          <nav className="hidden lg:flex items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-white/90 text-slate-800 border border-white shadow-sm'
                      : 'text-slate-700 hover:bg-white/60 hover:text-slate-900'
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
              <div className="text-xs font-semibold text-slate-900">{user?.full_name}</div>
              <div className="text-[11px] text-slate-500">{user?.college_name || 'Student'}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/60 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="lg:hidden inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/60 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>

        <nav aria-label="Student pages" className="lg:hidden overflow-x-auto border-t border-white/60 px-2 py-2">
          <div className="flex w-max items-center gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-transparent px-3 py-2.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border border-white bg-white/90 text-slate-800 shadow-sm'
                      : 'text-slate-700 hover:bg-white/60 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-7 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
