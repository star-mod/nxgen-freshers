import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function BrandLogo({ to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 via-rose-500 to-amber-500 shadow-lg shadow-orange-500/25 transition-transform group-hover:scale-105">
        <Sparkles className="h-5 w-5 text-white" />
      </span>
      <div className="leading-tight">
        <div className="font-display text-sm font-bold tracking-wider text-slate-900">
          NXGENVARSITY
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-600">
          PRERANA PORTAL
        </div>
      </div>
    </Link>
  )
}
