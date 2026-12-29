import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import EventCard from '../components/EventCard'
import { ErrorState, LoadingState } from '../components/StateBanner'
import { eventService } from '../services/platformService'

const PILLARS = [
  {
    icon: Compass,
    title: 'One Unified Campus Pass',
    desc: 'Discover offline workshops, seminars, and inductions across partner colleges with a single verified student account.',
  },
  {
    icon: QrCode,
    title: 'Instant Opaque QR Check-In',
    desc: 'Receive a tamper-resistant QR ticket on RSVP. Present it at the venue for 1-second attendance verification.',
  },
  {
    icon: Award,
    title: 'Verified Digital Certificates',
    desc: 'Attend sessions, share feedback, and unlock downloadable certificates with a public verification ID.',
  },
]

export default function LandingPage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadPreview = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await eventService.list()
      setEvents(list.slice(0, 3))
    } catch (err) {
      setError(err.detail || 'Could not load upcoming events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPreview()
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden hero-glow border-b border-white/60">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="glass-panel rounded-[2rem] p-8 sm:p-12 max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-300/70 bg-white/75 px-3.5 py-1 text-xs font-semibold text-slate-800 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-slate-700" />
              NXGENVARSITY · PRERANA 2026–27
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl leading-[1.08]">
              Your Launchpad for{' '}
              <span className="bg-gradient-to-r from-orange-600 via-rose-500 to-amber-500 bg-clip-text text-transparent">
                Freshers &amp; Campus Events
              </span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Discover hands-on engineering workshops, cybersecurity bootcamps, and induction summits across partner campuses. RSVP in one click, check in via QR, and earn verified certificates.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-400/25 hover:opacity-95 transition-opacity"
              >
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl border border-white/80 bg-white/70 px-6 py-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-white transition-colors"
              >
                Create Student Account
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-xl text-xs font-medium text-slate-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Multi-college access</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-slate-700 shrink-0" />
                <span>Privacy-first QR tickets</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-rose-600 shrink-0" />
                <span>Built for 1st-year freshers</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Event previews */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-700">
              Upcoming Lineup
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Featured Campus Events
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 hover:text-slate-700"
          >
            View all events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingState message="Loading featured events..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadPreview} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((evt) => (
              <EventCard key={evt.id} event={evt} />
            ))}
          </div>
        )}
      </section>

      {/* Programme info */}
      <section id="programme" className="border-t border-white/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-rose-600">
              Why Join Prerana
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Designed for a seamless offline-to-digital student journey
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-panel rounded-3xl p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/15 text-slate-800 border border-orange-300/60">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
