import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import EventCard from '../../components/EventCard'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateBanner'
import { useAuth } from '../../hooks/useAuth'
import { eventService, registrationService } from '../../services/platformService'

export default function EventsPage() {
  const { user, isAuthenticated } = useAuth()
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [college, setCollege] = useState('all')

  const loadEvents = async () => {
    setLoading(true)
    setError('')
    try {
      const [evtList, myRegs] = await Promise.all([
        eventService.list(),
        isAuthenticated && user?.role === 'student'
          ? registrationService.getMine(user.id)
          : Promise.resolve([]),
      ])
      setEvents(evtList)
      setRegistrations(myRegs.filter((r) => r.status !== 'cancelled'))
    } catch (err) {
      setError(err.detail || 'Failed to load events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEvents()
  }, [user?.id])

  const colleges = useMemo(
    () => ['all', ...Array.from(new Set(events.map((e) => e.college).filter(Boolean)))],
    [events]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return events.filter((evt) => {
      if (category !== 'all' && evt.category !== category) return false
      if (college !== 'all' && evt.college !== college) return false
      if (q) {
        const hay = `${evt.title} ${evt.description} ${evt.venue} ${evt.college}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [events, search, category, college])

  const regByEvent = useMemo(() => {
    const map = {}
    registrations.forEach((r) => {
      map[r.event_id] = r
    })
    return map
  }, [registrations])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="glass-heading rounded-3xl p-5 sm:p-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-slate-800">
          Campus Discovery
        </span>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Upcoming Workshops &amp; Events
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search across partner colleges, check seat availability, and RSVP in seconds.
        </p>
      </div>

      {/* Filters */}
      <div className="glass-panel rounded-3xl p-4 grid gap-3 md:grid-cols-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, topic, venue, or college..."
            className="w-full rounded-xl border border-white/80 bg-white/75 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:outline-none"
          />
        </div>

        <div className="relative">
          <SlidersHorizontal className="absolute left-3.5 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-xl border border-white/80 bg-white/75 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="workshop">Workshop</option>
            <option value="training">Training</option>
            <option value="seminar">Seminar</option>
            <option value="campus-event">Campus Event</option>
          </select>
        </div>

        <select
          value={college}
          onChange={(e) => setCollege(e.target.value)}
          aria-label="Filter by college"
          className="w-full rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
        >
          {colleges.map((c) => (
            <option key={c} value={c}>
              {c === 'all' ? 'All Colleges' : c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState message="Fetching campus events..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadEvents} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching events"
          description="Try clearing your search or selecting a different category or college."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setCategory('all')
                setCollege('all')
              }}
              className="rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-500"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((evt) => (
            <EventCard key={evt.id} event={evt} registration={regByEvent[evt.id]} />
          ))}
        </div>
      )}
    </div>
  )
}
