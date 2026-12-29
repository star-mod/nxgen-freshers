import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { formatDateTime, isDeadlinePassed } from '../utils/format'

export default function EventCard({ event, registration }) {
  const closed = event.status === 'completed' || isDeadlinePassed(event.registration_deadline)
  const seatText =
    event.seats_remaining <= 0
      ? 'Waitlist open'
      : `${event.seats_remaining} / ${event.capacity} seats left`

  return (
    <article className="glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-3xl">
      <div className="relative h-44 w-full overflow-hidden bg-slate-200">
        <img
          src={event.poster_url}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/85 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-800 border border-white">
            {event.category}
          </span>
          {registration && <StatusBadge status={registration.status} />}
        </div>
        <div className="absolute right-3 top-3">
          <span className="inline-flex rounded-full bg-white/85 backdrop-blur-md px-2.5 py-0.5 text-xs font-semibold text-slate-800 border border-white">
            {closed ? 'Closed' : event.seats_remaining <= 0 ? 'Full · Waitlist' : 'Open'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-rose-700">{event.college}</p>
        <h3 className="mt-1 font-display text-lg font-bold text-slate-900 line-clamp-2">
          {event.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 line-clamp-2">{event.description}</p>

        <div className="mt-4 space-y-1.5 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-slate-700 shrink-0" />
            <span>{formatDateTime(event.starts_at)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-rose-600 shrink-0" />
            <span className="truncate">{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-rose-600 shrink-0" />
            <span>{seatText}</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/60 flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-500">By {event.organizer}</span>
          <Link
            to={`/events/${event.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-sky-400/20 hover:opacity-95 transition-opacity"
          >
            {registration ? 'View Ticket / Details' : 'View & RSVP'}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  )
}
