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
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/registrations', label: 'My Registrations', icon: Ticket },
  { to: '/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/certificates', label: 'Certificates', icon: Award },
  { to: '/profile-setup', label: 'Profile', icon: UserCircle },
]

function StudentNavLink({ to, label, icon: Icon, end, compact = false }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `${compact ? 'inline-flex whitespace-nowrap' : 'relative z-10 flex w-full'} items-center gap-3 rounded-xl cursor-pointer px-3.5 py-2.5 text-sm font-semibold transition-colors ${
          isActive
            ? 'border border-white bg-white/95 text-slate-800 shadow-sm'
            : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
        }`
      }
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </NavLink>
  )
}

export default function StudentLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen text-slate-900 flex flex-col lg:flex-row">
      <header className="glass-bar lg:hidden sticky top-3 z-40 mx-3 flex items-center justify-between rounded-2xl border px-4 py-3">
        <BrandLogo to="/dashboard" />
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/60 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </header>

      <nav
        aria-label="Student pages"
        className="glass-bar lg:hidden sticky top-20 z-30 mx-3 mt-2 overflow-x-auto rounded-2xl border p-2"
      >
        <div className="flex w-max items-center gap-1">
          {NAV_ITEMS.map((item) => <StudentNavLink key={item.to} {...item} compact />)}
        </div>
      </nav>

      <aside className="glass-bar hidden lg:sticky lg:top-5 lg:my-5 lg:ml-5 lg:flex lg:h-[calc(100vh-2.5rem)] lg:w-68 shrink-0 rounded-3xl border p-5 flex-col justify-between">
        <div>
          <div className="mb-8">
            <BrandLogo to="/dashboard" />
          </div>

          <div className="mb-5 rounded-2xl border border-white/80 bg-white/70 p-3 shadow-sm">
            <div className="text-xs font-semibold text-slate-900">{user?.full_name}</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
              {user?.college_name || 'Student Portal'}
            </div>
          </div>

          <nav aria-label="Student pages" className="space-y-1">
            {NAV_ITEMS.map((item) => <StudentNavLink key={item.to} {...item} />)}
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
