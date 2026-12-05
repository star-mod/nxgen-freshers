import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, KeyRound, Loader2 } from 'lucide-react'
import BrandLogo from '../../components/BrandLogo'
import { authService } from '../../services/platformService'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sentMessage, setSentMessage] = useState('')
  const [developmentResetToken, setDevelopmentResetToken] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    setLoading(true)
    try {
      const res = await authService.forgotPassword({ email: email.trim() })
      setSentMessage(res.message)
      setDevelopmentResetToken(res.development_reset_token || '')
    } catch (err) {
      setError(err.detail || 'Could not process request.')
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
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-700">
            <KeyRound className="h-5 w-5" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900">Forgot password</h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter your registered email and we will send a password reset link.
          </p>

          {sentMessage ? (
            <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 text-sm text-emerald-800 flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p>{sentMessage}</p>
                <Link
                  to={developmentResetToken ? `/reset-password?token=${encodeURIComponent(developmentResetToken)}` : '/reset-password'}
                  className="mt-2 inline-block text-xs font-semibold text-orange-700 underline"
                >
                  Continue to Reset Password
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && <p className="text-xs text-rose-600">{error}</p>}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu.in"
                  className="w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-500"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Send Reset Link
              </button>
            </form>
          )}

          <p className="mt-5 text-center text-xs text-slate-600">
            <Link to="/login" className="text-orange-700 font-medium hover:underline">
              Back to Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
