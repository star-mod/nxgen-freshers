import { useEffect, useState } from 'react'
import { CheckCircle2, Loader2, MessageSquare, Star } from 'lucide-react'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateBanner'
import { useAuth } from '../../hooks/useAuth'
import { feedbackService, registrationService } from '../../services/platformService'

export default function FeedbackPage() {
  const { user } = useAuth()
  const [attendedRegs, setAttendedRegs] = useState([])
  const [submitted, setSubmitted] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedEventId, setSelectedEventId] = useState('')
  const [rating, setRating] = useState(5)
  const [relevance, setRelevance] = useState('Very relevant')
  const [comments, setComments] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [regs, myFb] = await Promise.all([
        registrationService.getMine(user.id),
        feedbackService.getMine(user.id),
      ])
      const attended = regs.filter((r) => r.attendance_status === 'attended')
      setAttendedRegs(attended)
      setSubmitted(myFb)
      const submittedIds = new Set(myFb.map((f) => f.event_id))
      const firstPending = attended.find((r) => !submittedIds.has(r.event_id))
      if (firstPending) setSelectedEventId(firstPending.event_id)
    } catch (err) {
      setError(err.detail || 'Could not load feedback data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) load()
  }, [user?.id])

  const submittedIds = new Set(submitted.map((f) => f.event_id))
  const pendingEvents = attendedRegs.filter((r) => !submittedIds.has(r.event_id))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedEventId) return
    setSubmitting(true)
    setSubmitError('')
    setSubmitSuccess('')
    try {
      await feedbackService.submit(selectedEventId, user, { rating, relevance, comments })
      setSubmitSuccess('Thank you! Your feedback has been recorded.')
      setComments('')
      await load()
    } catch (err) {
      setSubmitError(err.detail || 'Failed to submit feedback.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingState message="Loading feedback status..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const inputCls =
    'w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:outline-none'

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="glass-heading rounded-3xl p-5 sm:p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Event Feedback</h1>
        <p className="mt-1 text-sm text-slate-600">
          Share your experience for events you have attended to help us improve Prerana sessions.
        </p>
      </div>

      {submitSuccess && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {submitSuccess}
        </div>
      )}

      {pendingEvents.length === 0 ? (
        <EmptyState
          title="No pending feedback"
          description="You have submitted feedback for all attended events so far."
        />
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6 space-y-5">
          <h2 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-slate-700" />
            Submit Feedback
          </h2>

          {submitError && (
            <div className="rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs text-rose-700">
              {submitError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Event</label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className={inputCls}
            >
              {pendingEvents.map((r) => (
                <option key={r.event_id} value={r.event_id}>
                  {r.event?.title || r.event_id}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`rounded-lg p-2 border transition-colors ${
                    rating >= star
                      ? 'border-amber-400 bg-amber-100 text-amber-500'
                      : 'border-white/80 bg-white/60 text-slate-400'
                  }`}
                  aria-label={`Rate ${star} out of 5`}
                >
                  <Star className="h-5 w-5 fill-current" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              How relevant was the session?
            </label>
            <select
              value={relevance}
              onChange={(e) => setRelevance(e.target.value)}
              className={inputCls}
            >
              <option>Very relevant</option>
              <option>Relevant</option>
              <option>Somewhat relevant</option>
              <option>Needs improvement</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Comments</label>
            <textarea
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="What did you enjoy or what could be better?"
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-400/20 hover:opacity-95 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Feedback
          </button>
        </form>
      )}

      {submitted.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">Previously Submitted</h2>
          {submitted.map((fb) => (
            <div key={fb.id} className="glass-panel rounded-3xl p-4 flex items-start justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">Event ID: {fb.event_id}</div>
                <p className="mt-1 text-xs text-slate-700">{fb.comments || 'No comments'}</p>
                <span className="mt-1 inline-block text-[11px] text-slate-500">{fb.relevance}</span>
              </div>
              <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-xs font-bold text-amber-700">
                {fb.rating} / 5 ★
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
