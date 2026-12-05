import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowLeft, Calendar, CheckCircle2, MapPin, ShieldAlert, ShieldCheck } from 'lucide-react'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import StatusBadge from '../../components/StatusBadge'
import { registrationService } from '../../services/platformService'
import { formatDateTime } from '../../utils/format'

export default function QrTicketPage() {
  const { registrationId } = useParams()
  const [ticket, setTicket] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadTicket = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await registrationService.getTicket(registrationId)
      setTicket(data)
    } catch (err) {
      setError(err.detail || 'Unable to load ticket.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTicket()
  }, [registrationId])

  if (loading) return <LoadingState message="Loading your QR ticket..." />
  if (error || !ticket) return <ErrorState message={error || 'Ticket not found'} onRetry={loadTicket} />

  const isInvalid = ticket.status !== 'confirmed' || !ticket.qr_token
  const isAttended = ticket.attendance_status === 'attended'

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <Link
        to="/registrations"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Registrations
      </Link>

      <div className="glass-panel overflow-hidden rounded-3xl">
        <div className="bg-gradient-to-r from-orange-500/20 via-rose-500/15 to-amber-500/20 px-6 py-5 border-b border-white/70 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-orange-700">
              NXGENVARSITY · PRERANA PASS
            </span>
            <h1 className="mt-1 font-display text-lg font-bold text-slate-900">
              {ticket.event?.title || ticket.event_id}
            </h1>
          </div>
          <StatusBadge
            status={isAttended ? 'attended' : ticket.status}
            label={isAttended ? 'Checked In' : ticket.status}
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col items-center text-center">
          {isInvalid ? (
            <div className="rounded-2xl border border-rose-300 bg-rose-50/90 p-6 w-full">
              <ShieldAlert className="mx-auto h-10 w-10 text-rose-600" />
              <p className="mt-3 text-sm font-semibold text-rose-800">
                Ticket is {ticket.status}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Only confirmed registrations have an active check-in QR code.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-2xl bg-white p-4 shadow-lg shadow-rose-900/10 border border-white">
                <QRCodeSVG
                  value={ticket.qr_token}
                  size={196}
                  level="M"
                  includeMargin={false}
                />
              </div>
              <p className="mt-4 font-mono text-xs font-semibold text-orange-800 bg-orange-500/15 border border-orange-400/30 px-3 py-1 rounded-full">
                {ticket.qr_token}
              </p>
              <p className="mt-2 text-[11px] text-slate-600 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Opaque token only · No personal data encoded in QR
              </p>
            </>
          )}

          {isAttended && (
            <div className="mt-5 w-full rounded-xl border border-emerald-300 bg-emerald-50/90 p-3 text-xs text-emerald-800 flex items-center justify-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Attendance recorded on {formatDateTime(ticket.checked_in_at)}
            </div>
          )}

          <div className="mt-6 w-full border-t border-white/70 pt-5 text-left space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Attendee</span>
              <span className="font-semibold text-slate-900">{ticket.student_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Registration ID</span>
              <span className="font-mono text-slate-800">{ticket.registration_id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-orange-600" /> Date
              </span>
              <span className="text-slate-800">{formatDateTime(ticket.event?.starts_at)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-rose-600" /> Venue
              </span>
              <span className="text-slate-800">{ticket.event?.venue}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
