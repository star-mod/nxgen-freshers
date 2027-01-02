import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateBanner'
import { adminService } from '../../services/platformService'
import { formatDateTime } from '../../utils/format'

export default function AdminFeedbackPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await adminService.getFeedback())
    } catch (err) {
      setError(err.detail || 'Could not load feedback.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <LoadingState message="Loading feedback reports..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const avg = items.length
    ? (items.reduce((acc, f) => acc + f.rating, 0) / items.length).toFixed(1)
    : '0.0'

  return (
    <div className="space-y-6">
      <div className="glass-heading flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Feedback Analytics</h1>
          <p className="mt-1 text-sm text-slate-600">
            Student ratings and post-event comments across Prerana events.
          </p>
        </div>
        <div className="glass-panel rounded-2xl px-4 py-2.5 flex items-center gap-2 text-sm font-bold text-amber-700">
          <Star className="h-4 w-4 fill-current text-amber-500" />
          {avg} / 5 Average ({items.length} responses)
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No feedback submitted yet" />
      ) : (
        <div className="space-y-3">
          {items.map((fb) => (
            <div key={fb.id} className="glass-panel rounded-3xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{fb.event_title}</div>
                  <div className="text-xs text-slate-600">
                    {fb.student_name} · {formatDateTime(fb.submitted_at)}
                  </div>
                </div>
                <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-xs font-bold text-amber-700">
                  {fb.rating} / 5 ★
                </span>
              </div>
              <p className="mt-3 text-sm text-slate-700">{fb.comments || 'No comments provided.'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
