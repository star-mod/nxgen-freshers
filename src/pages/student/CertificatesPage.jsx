import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, CheckCircle2, Download, ExternalLink, Loader2 } from 'lucide-react'
import { EmptyState, ErrorState, LoadingState } from '../../components/StateBanner'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { certificateService } from '../../services/platformService'
import { formatDateOnly } from '../../utils/format'

export default function CertificatesPage() {
  const { user } = useAuth()
  const [certs, setCerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadState, setDownloadState] = useState({})

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const list = await certificateService.getMine(user.id)
      setCerts(list)
    } catch (err) {
      setError(err.detail || 'Could not load certificates.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) load()
  }, [user?.id])

  const handleDownload = (cert) => {
    setDownloadState((s) => ({ ...s, [cert.id]: 'preparing' }))
    setTimeout(() => {
      const content = [
        'NXGENVARSITY · PRERANA — CERTIFICATE OF PARTICIPATION',
        '====================================================',
        `Recipient: ${cert.student_name}`,
        `Event: ${cert.event_title}`,
        `Campus: ${cert.college}`,
        `Issued On: ${formatDateOnly(cert.issued_at)}`,
        `Verification ID: ${cert.verification_id}`,
        `Verify at: ${window.location.origin}/verify/${cert.verification_id}`,
      ].join('\n')
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${cert.verification_id}.txt`
      a.click()
      URL.revokeObjectURL(url)
      setDownloadState((s) => ({ ...s, [cert.id]: 'downloaded' }))
    }, 350)
  }

  if (loading) return <LoadingState message="Loading your certificates..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">My Certificates</h1>
        <p className="mt-1 text-sm text-slate-600">
          Download eligible certificates and share your unique verification ID.
        </p>
      </div>

      {certs.length === 0 ? (
        <EmptyState
          title="No certificates issued yet"
          description="Certificates become available once your attendance is verified and the event concludes."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {certs.map((cert) => {
            const state = downloadState[cert.id] || 'available'
            return (
              <div key={cert.id} className="glass-panel rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-700">
                      <Award className="h-5 w-5" />
                    </div>
                    <StatusBadge status={cert.status} />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {cert.event_title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">
                    {cert.college} · Issued {formatDateOnly(cert.issued_at)}
                  </p>
                  <div className="mt-4 rounded-xl bg-white/70 border border-white px-3 py-2 text-xs">
                    <span className="text-slate-500">Verification ID: </span>
                    <span className="font-mono font-semibold text-orange-700">
                      {cert.verification_id}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/70 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleDownload(cert)}
                    disabled={state === 'preparing'}
                    className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-500 disabled:opacity-60 shadow-md shadow-orange-500/20"
                  >
                    {state === 'preparing' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : state === 'downloaded' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-200" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    {state === 'preparing'
                      ? 'Preparing...'
                      : state === 'downloaded'
                        ? 'Downloaded'
                        : 'Download'}
                  </button>

                  <Link
                    to={`/verify/${cert.verification_id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/70 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
                  >
                    Verify Link
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
