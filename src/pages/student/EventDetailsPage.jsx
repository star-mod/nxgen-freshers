import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  QrCode,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import PreRsvpModal from '../../components/PreRsvpModal'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { eventService, registrationService } from '../../services/platformService'
import { formatDateTime, isDeadlinePassed } from '../../utils/format'

export default function EventDetailsPage() {
  const { eventId } = useParams()
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [myReg, setMyReg] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [rsvpState, setRsvpState] = useState('idle')
  const [rsvpError, setRsvpError] = useState('')
  const [showIntakeModal, setShowIntakeModal] = useState(false)

  const loadDetails = async () => {
    setLoading(true)
    setError('')
    try {
      const evt = await eventService.getById(eventId)
      setEvent(evt)
      if (isAuthenticated && user?.role === 'student') {
        const regs = await registrationService.getMine(user.id)
        const existing = regs.find((r) => r.event_id === eventId && r.status !== 'cancelled')
        setMyReg(existing || null)
      }
    } catch (err) {
      setError(err.detail || 'Could not load event details.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDetails()
  }, [eventId, user?.id])

  const handleRsvpClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${eventId}` } } })
      return
    }
    const isEmailVerified = Boolean(user?.email_verified_at || user?.email_verified)
    if (user?.role === 'student' && !isEmailVerified) {
      navigate('/verify-email', {
        state: { email: user.email, returnTo: `/events/${eventId}` },
      })
      return
    }
    setRsvpError('')
    setShowIntakeModal(true)
  }

  const handleRsvpSubmit = async (intakeResponses) => {
    setRsvpState('submitting')
    setRsvpError('')
    try {
      const reg = await eventService.rsvp(eventId, user, intakeResponses)
      setMyReg(reg)
      setRsvpState('confirmed')
      setShowIntakeModal(false)
      const updated = await eventService.getById(eventId)
      setEvent(updated)
    } catch (err) {
      setRsvpState('failed')
      setRsvpError(err.detail || 'Registration failed.')
      setShowIntakeModal(false)
    }
  }

  if (loading) return <LoadingState message="Loading event details..." />
  if (error || !event) return <ErrorState message={error || 'Event not found'} onRetry={loadDetails} />

  const deadlinePassed = isDeadlinePassed(event.registration_deadline)
  const isClosed = event.status === 'completed' || deadlinePassed
  const isFull = event.seats_remaining <= 0

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="glass-panel overflow-hidden rounded-3xl">
        <div className="relative h-56 sm:h-72 bg-slate-200">
          <img
            src={event.poster_url}
            alt={event.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/25 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="rounded-full bg-white/90 px-3 py-0.5 text-xs font-semibold uppercase text-orange-700">
                  {event.category}
                </span>
                <StatusBadge
                  status={isClosed ? 'closed' : isFull ? 'full' : event.status}
                  label={isClosed ? 'Registration Closed' : isFull ? 'Full · Waitlist' : 'Open'}
                />
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">
                {event.title}
              </h1>
            </div>
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">About this Event</h2>
              <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
                {event.description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/80 bg-white/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                  <Calendar className="h-4 w-4" />
                  Schedule
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{formatDateTime(event.starts_at)}</p>
                <p className="text-xs text-slate-600">Ends: {formatDateTime(event.ends_at)}</p>
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                  <MapPin className="h-4 w-4" />
                  Venue &amp; Campus
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{event.venue}</p>
                <p className="text-xs text-slate-600">{event.college}</p>
                {event.google_place_id && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}&query_place_id=${encodeURIComponent(event.google_place_id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-xs font-semibold text-orange-700 hover:text-orange-600"
                  >
                    Open location in Google Maps
                  </a>
                )}
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
                  <User className="h-4 w-4" />
                  Organizer &amp; Speaker
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{event.organizer}</p>
                {event.speaker && <p className="text-xs text-slate-600">Speaker: {event.speaker}</p>}
              </div>

              <div className="rounded-2xl border border-white/80 bg-white/60 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-4 w-4" />
                  Eligibility
                </div>
                <p className="mt-1.5 text-sm font-medium text-slate-900">{event.eligibility}</p>
              </div>
            </div>
          </div>

          <aside className="rounded-3xl border border-white/90 bg-white/70 backdrop-blur-xl p-6 space-y-5 self-start shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Availability
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Users className="h-4 w-4 text-orange-600" />
                {event.seats_remaining} / {event.capacity} seats
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Clock className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Deadline: {formatDateTime(event.registration_deadline)}</span>
            </div>

            {rsvpError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{rsvpError}</span>
              </div>
            )}

            {myReg ? (
              <div className="space-y-3">
                <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    {myReg.status === 'waitlisted'
                      ? `Waitlisted (#${myReg.waitlist_position})`
                      : 'Registration Confirmed'}
                  </div>
                  <p className="mt-1 text-xs text-slate-700">
                    ID: <span className="font-mono">{myReg.registration_id}</span>
                  </p>
                </div>
                {myReg.ticket_available && (
                  <Link
                    to={`/tickets/${myReg.registration_id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-500 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20"
                  >
                    <QrCode className="h-4 w-4" />
                    Open QR Ticket
                  </Link>
                )}
              </div>
            ) : isClosed ? (
              <button
                type="button"
                disabled
                className="w-full rounded-xl bg-slate-200 py-3 text-sm font-semibold text-slate-500 cursor-not-allowed"
              >
                Registration Closed
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRsvpClick}
                disabled={rsvpState === 'submitting' || (user && user.role !== 'student')}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-500 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 hover:opacity-95 disabled:opacity-60"
              >
                {rsvpState === 'submitting' && <Loader2 className="h-4 w-4 animate-spin" />}
                {!isAuthenticated
                  ? 'Log in to RSVP'
                  : rsvpState === 'submitting'
                    ? 'Confirming...'
                    : isFull
                      ? 'Join Waitlist'
                      : 'RSVP & Get QR Ticket'}
              </button>
            )}
          </aside>
        </div>
      </div>

      {showIntakeModal && (
        <PreRsvpModal
          event={event}
          user={user}
          isFull={isFull}
          submitting={rsvpState === 'submitting'}
          onClose={() => setShowIntakeModal(false)}
          onSubmit={handleRsvpSubmit}
        />
      )}
    </div>
  )
}
