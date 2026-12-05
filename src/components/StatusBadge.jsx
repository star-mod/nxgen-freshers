const STYLES = {
  published: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
  confirmed: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
  attended: 'bg-orange-500/15 text-orange-700 border-orange-500/30',
  issued: 'bg-orange-500/15 text-orange-700 border-orange-500/30',
  waitlisted: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  pending: 'bg-slate-500/15 text-slate-700 border-slate-400/40',
  completed: 'bg-rose-500/15 text-rose-700 border-rose-500/30',
  draft: 'bg-slate-500/15 text-slate-600 border-slate-400/40',
  cancelled: 'bg-rose-500/15 text-rose-700 border-rose-500/30',
  full: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  closed: 'bg-rose-500/15 text-rose-700 border-rose-500/30',
}

export default function StatusBadge({ status, label }) {
  const key = String(status || 'pending').toLowerCase()
  const cls = STYLES[key] || STYLES.pending
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize backdrop-blur-md ${cls}`}
    >
      {label || status}
    </span>
  )
}
