import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  Bell,
  CalendarCheck,
  MessageSquare,
  QrCode,
  Ticket,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import {
  certificateService,
  feedbackService,
  notificationService,
  registrationService,
} from '../../services/platformService'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import StatusBadge from '../../components/StatusBadge'
import { formatDateTime } from '../../utils/format'

export default function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = async () => {
    setLoading(true)
    setError('')
    try {
      const [regs, certs, feedbacks, notifications] = await Promise.all([
        registrationService.getMine(user.id),
        certificateService.getMine(user.id),
        feedbackService.getMine(user.id),
        notificationService.list(),
      ])
      const activeRegs = regs.filter((r) => r.status !== 'cancelled')
      const attendedRegs = regs.filter((r) => r.attendance_status === 'attended')
      const submittedEventIds = new Set(feedbacks.map((f) => f.event_id))
      const pendingFeedback = attendedRegs.filter((r) => !submittedEventIds.has(r.event_id))

      setData({
        upcoming: activeRegs.filter((r) => r.attendance_status !== 'attended'),
        attendedCount: attendedRegs.length,
        pendingFeedback,
        certificates: certs,
        notifications: notifications.slice(0, 4),
      })
    } catch (err) {
      setError(err.detail || 'Could not load dashboard.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) loadDashboard()
  }, [user?.id])

  if (loading) return <LoadingState message="Loading your student dashboard..." />
  if (error) return <ErrorState message={error} onRetry={loadDashboard} />

  const stats = [
    {
      label: 'Upcoming Registrations',
      value: data.upcoming.length,
      icon: Ticket,
      color: 'text-slate-800 bg-orange-500/15',
    },
    {
      label: 'Events Attended',
      value: data.attendedCount,
      icon: CalendarCheck,
      color: 'text-emerald-700 bg-emerald-500/15',
    },
    {
      label: 'Pending Feedback',
      value: data.pendingFeedback.length,
      icon: MessageSquare,
      color: 'text-amber-700 bg-amber-500/15',
    },
    {
      label: 'Certificates Available',
      value: data.certificates.length,
      icon: Award,
      color: 'text-rose-700 bg-rose-500/15',
    },
  ]

  return (
    <div className="space-y-8">
      <div className="glass-heading rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-800">
            Student Dashboard
          </span>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome, {user?.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {user?.college_name || 'Complete your profile'} · {user?.academic_year}
          </p>
        </div>
        <Link
          to="/events"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-sky-400/20 hover:opacity-95 self-start sm:self-auto"
        >
          Browse Events
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-panel rounded-3xl p-5 flex items-center gap-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-slate-900">{value}</div>
              <div className="text-xs text-slate-600">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Upcoming Registrations</h2>
            <Link to="/registrations" className="text-xs font-semibold text-slate-800 hover:underline">
              View all
            </Link>
          </div>
          {data.upcoming.length === 0 ? (
            <p className="text-sm text-slate-600 py-6">
              No upcoming registrations yet.{' '}
              <Link to="/events" className="text-slate-800 font-semibold underline">
                Explore events
              </Link>{' '}
              to reserve your seat!
            </p>
          ) : (
            <div className="space-y-3">
              {data.upcoming.map((reg) => (
                <div
                  key={reg.registration_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/60 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900">
                        {reg.event?.title || reg.event_id}
                      </span>
                      <StatusBadge status={reg.status} />
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {formatDateTime(reg.event?.starts_at)} · {reg.event?.venue}
                    </p>
                  </div>
                  {reg.ticket_available && (
                    <Link
                      to={`/tickets/${reg.registration_id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-200/55 border border-white/90 backdrop-blur-xl shadow-[0_8px_24px_rgba(59,130,246,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-blue-300/25 self-start sm:self-auto"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      QR Ticket
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-panel min-w-0 rounded-3xl p-6">
          <div className="mb-4 flex min-w-0 items-center gap-2">
            <Bell className="h-4 w-4 text-slate-700" />
            <h2 className="min-w-0 font-display text-lg font-bold text-slate-900">Recent Notifications</h2>
          </div>
          <div className="space-y-3">
            {data.notifications.map((n) => (
              <div key={n.id} className="min-w-0 rounded-2xl border border-white/80 bg-white/60 p-3.5">
                <div className="break-words text-xs font-semibold text-slate-900 [overflow-wrap:anywhere]">{n.title}</div>
                <p className="mt-1 break-words text-xs text-slate-600 leading-relaxed [overflow-wrap:anywhere]">{n.message}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
