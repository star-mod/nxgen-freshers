import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, QrCode, XCircle } from 'lucide-react'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateBanner'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { registrationService } from '../../services/platformService'
import { formatDateTime } from '../../utils/format'

export default function RegistrationsPage() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await registrationService.getMine(user.id)
      setItems(list)
    } catch (err) {
      setError(err.detail || 'Could not load registrations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) load()
  }, [user?.id])

  const handleCancel = async (regId) => {
    setCancellingId(regId)
    try {
      await registrationService.cancel(regId, user.id)
      await load()
    } catch (err) {
      alert(err.detail || 'Unable to cancel registration.')
    } finally {
      setCancellingId(null)
    }
  }

  if (loading) return <LoadingState message="Loading your registrations..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="space-y-6">
      <div className="glass-heading rounded-3xl p-5 sm:p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">My Registrations</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your event RSVPs, access QR tickets, or cancel an upcoming registration.
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No registrations yet"
          description="Once you RSVP to a workshop or campus event, your ticket will appear here."
          action={
            <Link
              to="/events"
              className="rounded-xl bg-blue-400 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-300"
            >
              Explore Events
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {items.map((reg) => (
            <div
              key={reg.registration_id}
              className="glass-panel rounded-3xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/events/${reg.event_id}`}
                    className="font-display text-lg font-bold text-slate-900 hover:text-slate-800"
                  >
                    {reg.event?.title || reg.event_id}
                  </Link>
                  <StatusBadge status={reg.status} />
                  {reg.attendance_status === 'attended' && (
                    <StatusBadge status="attended" label="Checked In" />
                  )}
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-700" />
                    {formatDateTime(reg.event?.starts_at)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-rose-600" />
                    {reg.event?.venue}
                  </span>
                  <span className="font-mono text-slate-500">ID: {reg.registration_id}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {reg.ticket_available && reg.status === 'confirmed' && (
                  <Link
                    to={`/tickets/${reg.registration_id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-200/55 border border-white/90 backdrop-blur-xl shadow-[0_8px_24px_rgba(59,130,246,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-blue-300/25"
                  >
                    <QrCode className="h-4 w-4" />
                    View QR Ticket
                  </Link>
                )}
                {reg.status !== 'cancelled' && reg.attendance_status !== 'attended' && (
                  <button
                    type="button"
                    disabled={cancellingId === reg.registration_id}
                    onClick={() => handleCancel(reg.registration_id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50/80 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    {cancellingId === reg.registration_id ? 'Cancelling...' : 'Cancel RSVP'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
