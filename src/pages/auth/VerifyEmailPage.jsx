import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, MailCheck } from 'lucide-react'
import BrandLogo from '../../components/BrandLogo'
import { useAuth } from '../../hooks/useAuth'
import { authService } from '../../services/platformService'

export default function VerifyEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { markEmailVerified } = useAuth()
  const [searchParams] = useSearchParams()
  const isMockMode = (import.meta.env.VITE_USE_MOCKS ?? 'true') !== 'false'
  const [email, setEmail] = useState(location.state?.email || searchParams.get('email') || '')
  const [code, setCode] = useState(location.state?.code || (isMockMode ? '1234' : ''))
  const [busy, setBusy] = useState(false)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const returnTo = location.state?.returnTo

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    if (!email.trim() || !/^\d{4}$/.test(code)) {
      setError('Enter your email address and the 4-digit code.')
      return
    }

    setBusy(true)
    try {
      const result = await authService.verifyEmail({ email: email.trim(), code })
      markEmailVerified()
      setVerified(true)
      setNotice(result.message || 'Email verified.')
      window.setTimeout(() => navigate(returnTo || '/profile-setup'), 900)
    } catch (err) {
      setError(err.detail || 'Could not verify that code.')
    } finally {
      setBusy(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setNotice('')
    if (!email.trim()) {
      setError('Enter your email address first.')
      return
    }

    setBusy(true)
    try {
      const result = await authService.resendVerification({ email: email.trim() })
      if (result.development_verification_code) setCode(result.development_verification_code)
      setNotice(result.message || 'If the account needs verification, a new code has been sent.')
    } catch (err) {
      setError(err.detail || 'Could not send a new verification code.')
    } finally {
      setBusy(false)
    }
  }

  const inputCls = 'w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none'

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
            Enter the 4-digit code we sent to your email. It expires in 10 minutes.
          </p>

          {verified ? (
            <div className="mt-6 rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 text-sm text-emerald-700 flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {notice}
            </div>
          ) : (
            <form onSubmit={handleVerify} className="mt-6 space-y-4 text-left">
              <div>
                <label htmlFor="verification-email" className="mb-1 block text-xs font-semibold text-slate-700">
                  Email address
                </label>
                <input
                  id="verification-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="verification-code" className="mb-1 block text-xs font-semibold text-slate-700">
                  4-digit verification code
                </label>
                <input
                  id="verification-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{4}"
                  maxLength={4}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="0000"
                  className={`${inputCls} text-center font-mono text-xl tracking-[0.5em]`}
                />
              </div>
              {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
              {notice && <p role="status" className="text-xs text-emerald-700">{notice}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Verify Email
              </button>
              <button
                type="button"
                onClick={handleResend}
                disabled={busy}
                className="w-full rounded-xl border border-orange-200 bg-white/60 py-2.5 text-sm font-semibold text-orange-700 hover:bg-white disabled:opacity-60"
              >
                Resend code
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
