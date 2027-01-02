import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Loader2, MailCheck, Save, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export default function ProfileSetupPage() {
  const { user, updateProfile } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    college_name: user?.college_name || '',
    usn: user?.usn || '',
    branch: user?.branch || '',
    academic_year: user?.academic_year || '1st Year (Fresher)',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaved(false)
    if (!form.full_name.trim() || !form.college_name.trim()) {
      setError('Full name and college name are required.')
      return
    }
    setSaving(true)
    try {
      await updateProfile(form)
      setSaved(true)
      setTimeout(() => navigate('/dashboard'), 700)
    } catch (err) {
      setError(err.detail || 'Failed to update profile.')
    } finally {
      setSaving(false)
    }
  }

  const inputCls =
    'w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none'
  const isEmailVerified = Boolean(user?.email_verified_at || user?.email_verified)

  return (
    <div className="max-w-2xl mx-auto">
      <div className="glass-heading mb-6 rounded-3xl p-5 sm:p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Student Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Keep your college, USN, and academic details up to date for event eligibility and certificates.
        </p>
        <div
          role="status"
          className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${
            isEmailVerified
              ? 'border-emerald-200 bg-emerald-50/80 text-emerald-800'
              : 'border-amber-200 bg-amber-50/80 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            {isEmailVerified ? <ShieldCheck className="h-5 w-5 shrink-0" /> : <MailCheck className="h-5 w-5 shrink-0" />}
            <span>Email {isEmailVerified ? 'verified' : 'not verified'}</span>
          </div>
          {!isEmailVerified && (
            <Link
              to="/verify-email"
              state={{ email: user?.email || '', returnTo: '/profile-setup' }}
              className="inline-flex items-center justify-center rounded-xl border border-amber-300 bg-white/80 px-4 py-2 text-xs font-bold text-amber-900 hover:bg-white"
            >
              Verify email
            </Link>
          )}
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        {error && (
          <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}
        {saved && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50/90 p-3 text-xs text-emerald-700">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Profile saved successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full rounded-xl border border-white/60 bg-white/40 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">College Name *</label>
            <input
              type="text"
              value={form.college_name}
              onChange={(e) => setForm({ ...form, college_name: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">USN / Registration ID</label>
            <input
              type="text"
              value={form.usn}
              onChange={(e) => setForm({ ...form, usn: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Branch</label>
            <input
              type="text"
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Year</label>
            <select
              value={form.academic_year}
              onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
              className={inputCls}
            >
              <option>1st Year (Fresher)</option>
              <option>2nd Year</option>
              <option>3rd Year</option>
              <option>4th Year</option>
            </select>
          </div>

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-400/20 hover:opacity-95 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
