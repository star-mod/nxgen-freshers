import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, ArrowRight, Loader2, Lock, Mail } from 'lucide-react'
import BrandLogo from '../../components/BrandLogo'
import { useAuth } from '../../hooks/useAuth'
import { USE_MOCKS } from '../../services/apiClient'

export default function LoginPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const sessionExpired = searchParams.get('reason') === 'session_expired'
  const isAdminLogin = searchParams.get('role') === 'admin'
  const isCoordinatorLogin = searchParams.get('role') === 'coordinator'
  const isStaffLogin = isAdminLogin || isCoordinatorLogin
  const fromPath = location.state?.from?.pathname

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password.trim()) {
      setError('Please enter both your email and password.')
      return
    }
    try {
      const user = await login({ email: email.trim(), password })
      if (fromPath) {
        navigate(fromPath, { replace: true })
      } else if (user.role === 'admin') {
        navigate('/admin', { replace: true })
      } else if (user.role === 'coordinator') {
        navigate('/admin/attendance', { replace: true })
      } else if (!user.profile_completed) {
        navigate('/profile-setup', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.detail || 'Sign in failed. Please check your credentials.')
    }
  }

  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail)
    setPassword('demo-preview-pass')
    setError('')
  }

  return (
    <div className="min-h-screen hero-glow flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <BrandLogo to="/" />
          <h1 className="mt-5 font-display text-2xl font-bold text-slate-900">
            {isAdminLogin
              ? 'Admin Portal Login'
              : isCoordinatorLogin
                ? 'Coordinator Portal Login'
                : 'Welcome back'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdminLogin
              ? 'Sign in to manage events, review student registrations, and oversee attendance.'
              : isCoordinatorLogin
                ? 'Sign in to review student registrations and record event attendance. Workshop management is admin-only.'
                : 'Sign in to access your Prerana events, QR tickets, and certificates.'}
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          {sessionExpired && (
            <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50/90 p-3 text-xs text-amber-800">
              Your session expired. Please sign in again.
            </div>
          )}

          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu.in"
                  className="w-full rounded-xl border border-white/80 bg-white/75 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                {!isStaffLogin && (
                  <Link to="/forgot-password" className="text-xs font-medium text-orange-700 hover:text-orange-600">
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/80 bg-white/75 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-500 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:opacity-95 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          {USE_MOCKS && !isStaffLogin && (
            <div className="mt-6 border-t border-white/60 pt-5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Demo Mode Quick-Fill
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemoAccount('aarav.sharma@rvce.edu.in')}
                  className="rounded-lg border border-white/80 bg-white/70 px-2 py-1.5 text-xs font-semibold text-orange-700 hover:bg-white"
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('coordinator@nxgenvarsity.in')}
                  className="rounded-lg border border-white/80 bg-white/70 px-2 py-1.5 text-xs font-semibold text-rose-700 hover:bg-white"
                >
                  Coordinator
                </button>
                <button
                  type="button"
                  onClick={() => fillDemoAccount('admin@nxgenvarsity.in')}
                  className="rounded-lg border border-white/80 bg-white/70 px-2 py-1.5 text-xs font-semibold text-orange-700 hover:bg-white"
                >
                  Admin
                </button>
              </div>
            </div>
          )}

          {isStaffLogin ? (
            <p className="mt-6 text-center text-xs text-slate-600">
              Staff accounts are provisioned by the portal administrator. Contact them if you need access.
            </p>
          ) : (
            <p className="mt-6 text-center text-xs text-slate-600">
              New to Prerana?{' '}
              <Link to="/signup" className="font-semibold text-orange-700 hover:text-orange-600">
                Create an account
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
