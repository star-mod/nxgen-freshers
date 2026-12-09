import { Navigate, useLocation, Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()
  const homePath =
    user?.role === 'student' ? '/dashboard' : user?.role === 'coordinator' ? '/admin/attendance' : '/admin'

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="glass-panel max-w-md w-full rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900">Access Denied (403)</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your current role (<span className="text-orange-700 font-semibold">{user?.role}</span>) does not have permission to view this page.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to={homePath}
              className="rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500 shadow-md shadow-orange-500/20"
            >
              Go to my home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return children
}
