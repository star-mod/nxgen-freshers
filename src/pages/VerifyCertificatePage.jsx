import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Award, CheckCircle2, Loader2, Search, ShieldAlert } from 'lucide-react'
import { certificateService } from '../services/platformService'
import { formatDateOnly } from '../utils/format'

export default function VerifyCertificatePage() {
  const { verificationId: paramId } = useParams()
  const [query, setQuery] = useState(paramId || 'NXG-VER-2026-8492A')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const runVerify = async (idToVerify) => {
    if (!idToVerify.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const data = await certificateService.verify(idToVerify.trim())
      setResult(data)
    } catch (err) {
      setError(err.detail || 'Certificate not found.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (paramId) runVerify(paramId)
  }, [paramId])

  const handleSubmit = (e) => {
    e.preventDefault()
    runVerify(query)
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:px-6">
      <div className="text-center mb-8">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-700 border border-white">
          <Award className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Verify Certificate
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter a Prerana certificate verification ID to confirm authenticity.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-5 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. NXG-VER-2026-8492A"
          className="flex-1 rounded-xl border border-white/80 bg-white/75 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-orange-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 shadow-md shadow-orange-500/20"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Verify
        </button>
      </form>

      {error && (
        <div className="mt-5 rounded-2xl border border-rose-300 bg-rose-50/85 backdrop-blur-xl p-5 flex items-center gap-3 text-sm text-rose-700">
          <ShieldAlert className="h-5 w-5 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-5 glass-panel rounded-3xl p-6 space-y-3 border-emerald-300/80">
          <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Verified Authentic Certificate
          </div>
          <div className="border-t border-white/70 pt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Recipient</span>
              <span className="font-semibold text-slate-900">{result.student_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Event</span>
              <span className="text-slate-800 text-right">{result.event_title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Campus</span>
              <span className="text-slate-800">{result.college}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Issued Date</span>
              <span className="text-slate-800">{formatDateOnly(result.issued_at)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Verification ID</span>
              <span className="font-mono font-semibold text-orange-700">{result.verification_id}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
