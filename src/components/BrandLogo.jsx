import { Link } from 'react-router-dom'

export default function BrandLogo({ to = '/', inverse = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-3 group">
      <img
        src="/nxgen-logo.webp"
        alt=""
        aria-hidden="true"
        draggable="false"
        className="h-12 w-12 rounded-xl border border-white/90 bg-white object-contain p-0.5 shadow-[0_6px_20px_rgba(15,23,42,0.09)] transition-transform group-hover:scale-105"
      />
      <div className="leading-tight">
        <div className={`font-display text-sm font-bold tracking-wider ${inverse ? 'text-white' : 'text-slate-900'}`}>
          NXGENVARSITY
        </div>
        <div className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${inverse ? 'text-emerald-200' : 'text-slate-700'}`}>
          PRERANA PORTAL
        </div>
      </div>
    </Link>
  )
}
