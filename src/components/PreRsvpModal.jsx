import { useState } from 'react'
import { AlertCircle, ClipboardList, ExternalLink, Loader2, X } from 'lucide-react'

const GOOGLE_FORM_URL = import.meta.env.VITE_GOOGLE_FORM_URL || ''

export default function PreRsvpModal({ event, user, isFull, submitting, onClose, onSubmit }) {
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    gmail: user?.email || '',
    phone: user?.phone || '',
    why_join: '',
    prior_knowledge: '',
    topics_to_learn: '',
    experience_level: '',
    learning_style: '',
    heard_from: '',
    expectations: '',
  })
  const [error, setError] = useState('')

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    if (
      !form.full_name.trim() ||
      !form.gmail.trim() ||
      !form.phone.trim() ||
      !form.why_join.trim() ||
      !form.prior_knowledge.trim() ||
      !form.topics_to_learn.trim() ||
      !form.experience_level ||
      !form.heard_from
    ) {
      setError('Please answer all required questions before confirming your RSVP.')
      return
    }
    onSubmit({
      ...form,
      submitted_at: new Date().toISOString(),
    })
  }

  const inputCls =
    'w-full rounded-xl border border-white/80 bg-white/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:outline-none'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pre-rsvp-title"
    >
      <div className="glass-panel w-full max-w-2xl rounded-3xl overflow-hidden my-8">
        {/* Google-Form-style top accent bar */}
        <div className="h-2.5 w-full bg-gradient-to-r from-orange-600 via-rose-500 to-amber-500" />

        <div className="p-6 sm:p-8 max-h-[85vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-800">
                <ClipboardList className="h-4 w-4" />
                Pre-RSVP Registration Form
              </div>
              <h2 id="pre-rsvp-title" className="mt-1 font-display text-xl font-bold text-slate-900">
                Tell us a bit before you RSVP
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                For <span className="font-semibold text-slate-900">{event.title}</span>. Your answers are saved with your registration.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-slate-500 hover:bg-white/70 hover:text-slate-900"
              aria-label="Close registration form"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {GOOGLE_FORM_URL && (
            <div className="mt-4 rounded-2xl border border-orange-300/70 bg-orange-50/75 p-3 flex items-center justify-between gap-3 text-xs">
              <span className="text-slate-700">
                Prefer filling via Google Forms?
              </span>
              <a
                href={GOOGLE_FORM_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-slate-800 hover:underline shrink-0"
              >
                Open Google Form
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1. Full Name *
                </label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => update('full_name', e.target.value)}
                  placeholder="Your full name"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  2. Gmail / Email Address *
                </label>
                <input
                  type="email"
                  value={form.gmail}
                  onChange={(e) => update('gmail', e.target.value)}
                  placeholder="you@gmail.com"
                  className={inputCls}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                3. Phone Number *
              </label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                4. Why do you want to know about / join this course or workshop? *
              </label>
              <textarea
                rows={2}
                value={form.why_join}
                onChange={(e) => update('why_join', e.target.value)}
                placeholder="Share your goals or interest in this topic..."
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                5. What do you already know about this course / topic? *
              </label>
              <textarea
                rows={2}
                value={form.prior_knowledge}
                onChange={(e) => update('prior_knowledge', e.target.value)}
                placeholder="e.g. Complete beginner, or basic familiarity with..."
                className={inputCls}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                6. What topic(s) would you love to learn most in this course? *
              </label>
              <textarea
                rows={2}
                value={form.topics_to_learn}
                onChange={(e) => update('topics_to_learn', e.target.value)}
                placeholder="e.g. Hands-on deployment, real-world projects, career tips..."
                className={inputCls}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  7. Current experience level *
                </label>
                <select
                  value={form.experience_level}
                  onChange={(e) => update('experience_level', e.target.value)}
                  className={inputCls}
                  required
                >
                  <option value="">Select level</option>
                  <option value="Complete Beginner">Complete Beginner</option>
                  <option value="Basic / Some Exposure">Basic / Some Exposure</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  8. Preferred learning style (Optional)
                </label>
                <select
                  value={form.learning_style}
                  onChange={(e) => update('learning_style', e.target.value)}
                  className={inputCls}
                >
                  <option value="">Any format</option>
                  <option value="Hands-on Lab">Hands-on Lab</option>
                  <option value="Live Coding / Demo">Live Coding / Demo</option>
                  <option value="Interactive Q&A">Interactive Q&amp;A</option>
                  <option value="Real-world Case Studies">Real-world Case Studies</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                9. Where did you hear about our workshop from? *
              </label>
              <select
                value={form.heard_from}
                onChange={(e) => update('heard_from', e.target.value)}
                className={inputCls}
                required
              >
                <option value="">Select an option</option>
                <option value="College / Campus Poster">College / Campus Poster</option>
                <option value="Friends / Seniors">Friends / Seniors</option>
                <option value="WhatsApp Group">WhatsApp Group</option>
                <option value="Instagram">Instagram</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Faculty / Department">Faculty / Department</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                10. Any specific questions or expectations? (Optional)
              </label>
              <input
                type="text"
                value={form.expectations}
                onChange={(e) => update('expectations', e.target.value)}
                placeholder="Topics you hope we cover..."
                className={inputCls}
              />
            </div>

            <div className="pt-3 border-t border-white/70 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="rounded-xl border border-white/80 bg-white/70 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-400/25 hover:opacity-95 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting
                  ? 'Confirming RSVP...'
                  : isFull
                    ? 'Submit & Join Waitlist'
                    : 'Submit & Confirm RSVP'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
