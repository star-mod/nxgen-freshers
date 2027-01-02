import { useEffect, useState } from 'react'
import { Award, Calendar, CheckSquare, Star, Ticket, Users } from 'lucide-react'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import { adminService } from '../../services/platformService'

export default function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await adminService.getAnalytics()
      setAnalytics(data)
    } catch (err) {
      setError(err.detail || 'Could not load analytics.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <LoadingState message="Loading admin analytics..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const cards = [
    { label: 'Registered Students', value: analytics.total_students, icon: Users, color: 'text-slate-800 bg-orange-500/15' },
    { label: 'Total Events', value: analytics.total_events, icon: Calendar, color: 'text-slate-800 bg-orange-500/15' },
    { label: 'Confirmed RSVPs', value: analytics.total_registrations, icon: Ticket, color: 'text-rose-700 bg-rose-500/15' },
    { label: 'Attendance Rate', value: `${analytics.attendance_rate}%`, icon: CheckSquare, color: 'text-emerald-700 bg-emerald-500/15' },
    { label: 'Avg Feedback Rating', value: `${analytics.average_rating} / 5`, icon: Star, color: 'text-amber-700 bg-amber-500/15' },
    { label: 'Certificates Issued', value: analytics.total_certificates, icon: Award, color: 'text-pink-700 bg-pink-500/15' },
  ]

  return (
    <div className="space-y-6">
      <div className="glass-heading rounded-3xl p-5 sm:p-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-800">
          Admin Console
        </span>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Platform Overview &amp; Analytics
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, icon: Icon, color }) => (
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
    </div>
  )
}
