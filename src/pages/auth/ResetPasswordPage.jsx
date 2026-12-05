import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2 } from 'lucide-react'
import BrandLogo from '../../components/BrandLogo'
import { authService } from '../../services/platformService'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const demoToken = (import.meta.env.VITE_USE_MOCKS ?? 'true') !== 'false' ? 'RESET-TOKEN-01' : ''
  const [token, setToken] = useState(searchParams.get('token') || demoToken)
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password.length < 10) {
      setError('Password must be at least 10 characters.')
      return
    }
    setLoading(true)
    try {
      await authService.resetPassword({ token, new_password: password })
      setDone(true)
      setTimeout(() => navigate('/login'), 1000)
    } catch (err) {
      setError(err.detail || 'Could not reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen hero-glow flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <BrandLogo to="/" />
        </div>
        <div className="glass-panel rounded-3xl p-7">
          <h1 className="font-display text-xl font-bold text-slate-900">Reset password</h1>
          <p className="mt-1 text-sm text-slate-600">Choose a new password for your account.</p>

          {done ? (
            <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 text-sm text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Password updated! Redirecting to login...
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reset Token</label>
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 10 characters"
                  className="w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-500"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </button>
            </form>
          )}
          <p className="mt-4 text-center text-xs text-slate-600">
            <Link to="/login" className="text-orange-700 font-medium hover:underline">
              Return to Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
