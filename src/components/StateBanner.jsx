import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react'

export function LoadingState({ message = 'Loading data...' }) {
  return (
    <div className="glass-panel rounded-3xl p-10 text-center">
      <Loader2 className="mx-auto h-8 w-8 animate-spin text-orange-600" />
      <p className="mt-3 text-sm text-slate-600">{message}</p>
    </div>
  )
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="rounded-3xl border border-rose-300/70 bg-rose-50/80 backdrop-blur-xl p-8 text-center shadow-sm">
      <AlertTriangle className="mx-auto h-8 w-8 text-rose-600" />
      <h3 className="mt-3 font-display text-base font-semibold text-slate-900">Unable to load</h3>
      <p className="mt-1 text-sm text-rose-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className="glass-panel rounded-3xl p-10 text-center">
      <Inbox className="mx-auto h-9 w-9 text-slate-400" />
      <h3 className="mt-3 font-display text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
