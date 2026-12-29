import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2, UserPlus } from 'lucide-react'
import BrandLogo from '../../components/BrandLogo'
import { useAuth } from '../../hooks/useAuth'

export default function SignupPage() {
  const { register, loading } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    college_name: '',
    usn: '',
    branch: '',
    academic_year: '1st Year (Fresher)',
    password: '',
  })
  const [error, setError] = useState('')

  const updateField = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.full_name.trim() || !form.email.trim() || form.password.length < 10) {
      setError('Full name, valid email, and a password of at least 10 characters are required.')
      return
    }
    try {
      const result = await register(form)
      navigate('/verify-email', {
        state: { email: form.email, code: result?.development_verification_code },
      })
    } catch (err) {
      setError(err.detail || 'Could not create account.')
    }
  }

  const inputCls =
    'w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:outline-none'

  return (
    <div className="min-h-screen hero-glow flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-6 text-center">
          <BrandLogo to="/" />
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">Create your Student Account</h1>
          <p className="mt-1 text-sm text-slate-600">
            One account for all NxGenVarsity · Prerana workshops and campus events.
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          {error && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => updateField('full_name', e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="you@college.edu.in"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">College Name</label>
              <input
                type="text"
                value={form.college_name}
                onChange={(e) => updateField('college_name', e.target.value)}
                placeholder="e.g. RV College of Engineering"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">USN / Reg. Number</label>
              <input
                type="text"
                value={form.usn}
                onChange={(e) => updateField('usn', e.target.value)}
                placeholder="e.g. 1RV26CS014"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
              <input
                type="text"
                value={form.branch}
                onChange={(e) => updateField('branch', e.target.value)}
                placeholder="e.g. Computer Science"
                className={inputCls}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
              <select
                value={form.academic_year}
                onChange={(e) => updateField('academic_year', e.target.value)}
                className={inputCls}
              >
                <option>1st Year (Fresher)</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="Minimum 10 characters"
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-400/25 hover:opacity-95 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-slate-800 hover:text-slate-700">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
