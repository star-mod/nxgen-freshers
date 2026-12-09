import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'
import { useAuth } from '../hooks/useAuth'

export default function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, user } = useAuth()

  const homePath =
    user?.role === 'student' ? '/dashboard' : user?.role === 'coordinator' ? '/admin/attendance' : '/admin'

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/65 backdrop-blur-2xl shadow-sm shadow-rose-900/5">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandLogo to="/" />

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700">
            <Link to="/events" className="hover:text-orange-600 transition-colors">
              Explore Events
            </Link>
            <a href="/#programme" className="hover:text-orange-600 transition-colors">
              Prerana Programme
            </a>
            <Link to="/verify" className="hover:text-orange-600 transition-colors">
              Verify Certificate
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to={homePath}
                className="rounded-xl bg-gradient-to-r from-orange-600 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:opacity-95"
              >
                Open Portal
              </Link>
            ) : (
              <>
                <Link
                  to="/login?role=admin"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-orange-700 hover:bg-white/70"
                >
                  Admin Login
                </Link>
                <Link
                  to="/login?role=coordinator"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-white/70"
                >
                  Coordinator Login
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white/70"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="rounded-xl bg-gradient-to-r from-orange-600 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:opacity-95"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden rounded-xl p-2 text-slate-700 hover:bg-white/70"
            aria-label="Toggle navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden border-t border-white/60 bg-white/80 backdrop-blur-2xl px-4 py-4 space-y-3">
            <Link to="/events" onClick={() => setOpen(false)} className="block text-sm font-medium text-slate-800">
              Explore Events
            </Link>
            <Link to="/verify" onClick={() => setOpen(false)} className="block text-sm font-medium text-slate-800">
              Verify Certificate
            </Link>
            <div className="pt-2 flex gap-2">
              {isAuthenticated ? (
                <Link
                  to={homePath}
                  onClick={() => setOpen(false)}
                  className="w-full text-center rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white"
                >
                  Open Portal
                </Link>
              ) : (
                <>
                  <Link
                    to="/login?role=admin"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center rounded-xl border border-orange-300 bg-white/70 px-3 py-2 text-xs font-semibold text-orange-700"
                  >
                    Admin Login
                  </Link>
                  <Link
                    to="/login?role=coordinator"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center rounded-xl border border-rose-300 bg-white/70 px-3 py-2 text-[10px] font-semibold text-rose-700"
                  >
                    Coordinator
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center rounded-xl border border-slate-300 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-800"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setOpen(false)}
                    className="flex-1 text-center rounded-xl bg-orange-600 px-3 py-2 text-xs font-semibold text-white"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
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
            <Link to="/events" className="hover:text-orange-600">Events</Link>
            <Link to="/verify" className="hover:text-orange-600">Certificate Verification</Link>
            <a href="mailto:prerana@nxgenvarsity.in" className="hover:text-orange-600">
              prerana@nxgenvarsity.in
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
