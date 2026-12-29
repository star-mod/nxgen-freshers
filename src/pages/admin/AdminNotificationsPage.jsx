import { useEffect, useState } from 'react'
import { Bell, Send } from 'lucide-react'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import { adminService, notificationService } from '../../services/platformService'
import { formatDateTime } from '../../utils/format'

export default function AdminNotificationsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await notificationService.list())
    } catch (err) {
      setError(err.detail || 'Could not load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return
    setSending(true)
    try {
      await adminService.broadcastNotification({ title: title.trim(), message: message.trim() })
      setTitle('')
      setMessage('')
      await load()
    } finally {
      setSending(false)
    }
  }

  if (loading) return <LoadingState message="Loading notifications..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const inputCls =
    'w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:outline-none'

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="glass-heading rounded-3xl p-5 sm:p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Notification Management</h1>
        <p className="mt-1 text-sm text-slate-600">
          Send event reminders or schedule updates and monitor delivery logs.
        </p>
      </div>

      <form onSubmit={handleSend} className="glass-panel rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-slate-900">Send Announcement</h2>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Subject / Title"
          className={inputCls}
          required
        />
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your update or reminder..."
          className={inputCls}
          required
        />
        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-orange-500 shadow-md shadow-orange-500/20"
        >
          <Send className="h-3.5 w-3.5" />
          {sending ? 'Sending...' : 'Broadcast Notification'}
        </button>
      </form>

      <div className="glass-panel rounded-3xl p-6 space-y-3">
        <h2 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
          <Bell className="h-4 w-4 text-slate-700" />
          Delivery Log
        </h2>
        {items.map((n) => (
          <div
            key={n.id}
            className="rounded-2xl border border-white/80 bg-white/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900">{n.title}</div>
              <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
            </div>
            <div className="text-right text-[11px] text-slate-500 shrink-0">
              <div className="text-emerald-700 font-semibold uppercase">{n.delivery_status}</div>
              <div>{formatDateTime(n.created_at)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
