import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, user } = useAuth()

  const homePath = user?.role === 'student' ? '/dashboard' : user?.role === 'admin' ? '/admin' : '/'

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <header className="sticky top-3 z-40 px-3 sm:px-6">
        <div className="glass-bar mx-auto max-w-7xl rounded-2xl border px-2 sm:px-3">
          <div className="flex items-center justify-between px-2 py-2.5 sm:px-3">
            <BrandLogo to="/" inverse />

            <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
              <NavLink
                to="/events"
                className={({ isActive }) => `rounded-xl px-3 py-2 transition-colors ${isActive ? 'glass-nav-active' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
              >
                Explore Events
              </NavLink>
              <a href="/#programme" className="rounded-xl px-3 py-2 text-slate-300 transition-colors hover:bg-white/5 hover:text-white">
                Prerana Programme
              </a>
              <NavLink
                to="/verify"
                className={({ isActive }) => `rounded-xl px-3 py-2 transition-colors ${isActive ? 'glass-nav-active' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
              >
                Verify Certificate
              </NavLink>
            </nav>

            <div className="hidden md:flex items-center gap-2">
              {isAuthenticated ? (
                <Link to={homePath} className="rounded-xl bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_4px_18px_rgba(163,230,53,0.12)] hover:bg-emerald-200">
                  Open Portal
                </Link>
              ) : (
                <>
                  <Link to="/login?role=admin" className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white">
                    Admin Login
                  </Link>
                  <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white">
                    Log in
                  </Link>
                  <Link to="/signup" className="rounded-xl bg-emerald-300 px-4 py-2 text-sm font-semibold text-slate-950 shadow-[0_4px_18px_rgba(163,230,53,0.12)] hover:bg-emerald-200">
                    Get Started
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="md:hidden rounded-xl p-2 text-slate-200 hover:bg-white/10 hover:text-white"
              aria-label="Toggle navigation"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {open && (
            <div className="glass-bar-menu md:hidden mb-2 rounded-xl border px-3 py-3 space-y-2">
              <Link to="/events" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-100 hover:bg-white/5 hover:text-emerald-200">
                Explore Events
              </Link>
              <Link to="/verify" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-100 hover:bg-white/5 hover:text-emerald-200">
                Verify Certificate
              </Link>
              <div className="flex gap-2 pt-1">
                {isAuthenticated ? (
                  <Link to={homePath} onClick={() => setOpen(false)} className="w-full rounded-xl bg-emerald-300 px-4 py-2 text-center text-sm font-semibold text-slate-950">
                    Open Portal
                  </Link>
                ) : (
                  <>
                    <Link to="/login?role=admin" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-center text-xs font-semibold text-slate-100">
                      Admin Login
                    </Link>
                    <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-center text-xs font-semibold text-slate-100">
                      Log in
                    </Link>
                    <Link to="/signup" onClick={() => setOpen(false)} className="flex-1 rounded-xl bg-emerald-300 px-3 py-2 text-center text-xs font-semibold text-slate-950">
                      Sign up
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-white/60 bg-white/45 backdrop-blur-xl py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div>
            <span className="font-display font-semibold text-slate-900">NXGENVARSITY · PRERANA</span>{' '}
            — Freshers &amp; Campus Events Portal
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/events" className="hover:text-slate-700">Events</Link>
            <Link to="/verify" className="hover:text-slate-700">Certificate Verification</Link>
            <a href="mailto:prerana@nxgenvarsity.in" className="hover:text-slate-700">
              prerana@nxgenvarsity.in
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
