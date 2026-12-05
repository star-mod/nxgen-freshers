import { useEffect, useState } from 'react'
import { Award, CheckCircle2 } from 'lucide-react'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import StatusBadge from '../../components/StatusBadge'
import { adminService } from '../../services/platformService'
import { formatDateOnly } from '../../utils/format'

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState([])
  const [attendedRegs, setAttendedRegs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [issuingId, setIssuingId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [cList, rList] = await Promise.all([
        adminService.getCertificates(),
        adminService.getRegistrations(),
      ])
      setCerts(cList)
      setAttendedRegs(rList.filter((r) => r.attendance_status === 'attended'))
    } catch (err) {
      setError(err.detail || 'Could not load certificates.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleIssue = async (regId) => {
    setIssuingId(regId)
    try {
      await adminService.issueCertificate(regId)
      await load()
    } catch (err) {
      alert(err.detail || 'Could not issue certificate.')
    } finally {
      setIssuingId(null)
    }
  }

  if (loading) return <LoadingState message="Loading certificate records..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const issuedKeys = new Set(certs.map((c) => `${c.student_id}:${c.event_id}`))
  const eligiblePending = attendedRegs.filter(
    (r) => !issuedKeys.has(`${r.student_id}:${r.event_id}`)
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Certificate Management</h1>
        <p className="mt-1 text-sm text-slate-600">
          Issue verified certificates to attended students and audit verification IDs.
        </p>
      </div>

      {eligiblePending.length > 0 && (
        <div className="glass-panel rounded-3xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Eligible for Issuance ({eligiblePending.length})
          </h2>
          {eligiblePending.map((r) => (
            <div
              key={r.registration_id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/60 p-3.5 text-xs"
            >
              <div>
                <div className="font-semibold text-slate-900">{r.student_name}</div>
                <div className="text-slate-600">{r.event?.title || r.event_id}</div>
              </div>
              <button
                type="button"
                disabled={issuingId === r.registration_id}
                onClick={() => handleIssue(r.registration_id)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 font-semibold text-white hover:bg-orange-500"
              >
                <Award className="h-3.5 w-3.5" />
                {issuingId === r.registration_id ? 'Issuing...' : 'Issue Certificate'}
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Issued Certificates ({certs.length})
        </h2>
        {certs.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/60 p-4 text-xs"
          >
            <div>
              <div className="font-semibold text-slate-900 text-sm">{c.student_name}</div>
              <div className="text-slate-600">
                {c.event_title} · Issued {formatDateOnly(c.issued_at)}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-semibold text-orange-700">{c.verification_id}</span>
              <StatusBadge status={c.status} />
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
