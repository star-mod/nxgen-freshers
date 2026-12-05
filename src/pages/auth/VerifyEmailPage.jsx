import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, MailCheck } from 'lucide-react'
import BrandLogo from '../../components/BrandLogo'
import { authService } from '../../services/platformService'

export default function VerifyEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const demoToken = (import.meta.env.VITE_USE_MOCKS ?? 'true') !== 'false' ? 'PRERANA-2026' : ''
  const [token, setToken] = useState(searchParams.get('token') || location.state?.token || demoToken)
  const [status, setStatus] = useState('idle')
  const [message, setMessage] = useState('')

  const email = location.state?.email || 'your college email'

  const handleVerify = async (e) => {
    e.preventDefault()
    setStatus('loading')
    setMessage('')
    try {
      const res = await authService.verifyEmail({ token })
      setStatus('verified')
      setMessage(res.message)
      setTimeout(() => navigate('/profile-setup'), 900)
    } catch (err) {
      setStatus('error')
      setMessage(err.detail || 'Verification failed.')
    }
  }

  return (
    <div className="min-h-screen hero-glow flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <BrandLogo to="/" />
        </div>
        <div className="glass-panel rounded-3xl p-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/15 text-orange-700">
            <MailCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900">Verify your email</h1>
          <p className="mt-2 text-sm text-slate-600">
            We sent a verification code to <span className="text-slate-900 font-semibold">{email}</span>.
          </p>

          {status === 'verified' ? (
            <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 text-sm text-emerald-700 flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {message}
            </div>
          ) : (
            <form onSubmit={handleVerify} className="mt-6 space-y-4 text-left">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Verification Token
                </label>
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              {status === 'error' && <p className="text-xs text-rose-600">{message}</p>}
              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-500"
              >
                {status === 'loading' && <Loader2 className="h-4 w-4 animate-spin" />}
                Verify Email
              </button>
            </form>
          )}

          <div className="mt-5 text-xs text-slate-600">
            <Link to="/dashboard" className="text-orange-700 font-medium hover:underline">
              Skip for now and go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
