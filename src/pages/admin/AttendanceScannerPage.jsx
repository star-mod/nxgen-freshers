import { useEffect, useRef, useState } from 'react'
import { AlertCircle, Camera, CameraOff, CheckCircle2, Loader2, QrCode, ScanLine } from 'lucide-react'
import StatusBadge from '../../components/StatusBadge'
import { useAuth } from '../../hooks/useAuth'
import { adminService, attendanceService } from '../../services/platformService'
import { formatDateTime } from '../../utils/format'

export default function AttendanceScannerPage() {
  const { user } = useAuth()
  const [token, setToken] = useState('')
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [listError, setListError] = useState('')
  const [recentRegs, setRecentRegs] = useState([])

  const [cameraActive, setCameraActive] = useState(false)
  const [cameraMessage, setCameraMessage] = useState('')
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const scanTimerRef = useRef(null)

  const loadRecent = async () => {
    setListError('')
    try {
      const list = await adminService.getRegistrations()
      setRecentRegs(list)
    } catch (err) {
      setRecentRegs([])
      setListError(err.detail || 'Could not load student registrations.')
    }
  }

  useEffect(() => {
    loadRecent()
    return () => stopCamera()
  }, [])

  const stopCamera = () => {
    if (scanTimerRef.current) {
      window.clearInterval(scanTimerRef.current)
      scanTimerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setCameraActive(false)
  }

  const processCheckIn = async (rawToken) => {
    const clean = String(rawToken || '').trim()
    if (!clean) return
    setChecking(true)
    setError('')
    setResult(null)
    try {
      const res = await attendanceService.checkIn(clean, user)
      setResult(res)
      setToken('')
      await loadRecent()
    } catch (err) {
      setError(err.detail || 'Check-in failed.')
    } finally {
      setChecking(false)
    }
  }

  const startCamera = async () => {
    setCameraMessage('')
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraMessage('Camera access is not supported in this browser. Use the manual token input below.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      })
      streamRef.current = stream
      setCameraActive(true)
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      }, 50)

      if ('BarcodeDetector' in window) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
        scanTimerRef.current = window.setInterval(async () => {
          if (!videoRef.current || videoRef.current.readyState < 2) return
          try {
            const codes = await detector.detect(videoRef.current)
            if (codes.length > 0 && codes[0].rawValue) {
              const detected = codes[0].rawValue
              setToken(detected)
              stopCamera()
              processCheckIn(detected)
            }
          } catch {
            // ignore transient frame errors
          }
        }, 450)
      } else {
        setCameraMessage(
          'Live camera preview is active, but automatic QR decoding requires Chrome/Edge BarcodeDetector. You can still enter the token manually below.'
        )
      }
    } catch {
      setCameraMessage('Camera permission denied or unavailable. Use the manual token input below.')
      stopCamera()
    }
  }

  const handleCheckIn = async (e) => {
    e.preventDefault()
    await processCheckIn(token)
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-orange-700">
            Venue Operations
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900">
            QR Attendance Scanner
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Scan student QR tickets using your device camera or enter the opaque token manually. Duplicate scans are automatically rejected.
          </p>
        </div>
        <button
          type="button"
          onClick={cameraActive ? stopCamera : startCamera}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-md ${
            cameraActive
              ? 'bg-rose-600 text-white hover:bg-rose-500'
              : 'bg-gradient-to-r from-orange-600 to-rose-500 text-white'
          }`}
        >
          {cameraActive ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
          {cameraActive ? 'Stop Camera' : 'Open Camera Scanner'}
        </button>
      </div>

      {cameraActive && (
        <div className="glass-panel rounded-3xl p-4 space-y-3">
          <div className="overflow-hidden rounded-2xl bg-slate-950 aspect-video max-h-72 mx-auto flex items-center justify-center">
            <video ref={videoRef} autoPlay playsInline muted className="h-full w-full object-cover" />
          </div>
          {cameraMessage && <p className="text-xs text-slate-600 text-center">{cameraMessage}</p>}
        </div>
      )}

      {!cameraActive && cameraMessage && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/90 p-3 text-xs text-amber-800">
          {cameraMessage}
        </div>
      )}

      <form onSubmit={handleCheckIn} className="glass-panel rounded-3xl p-6 space-y-4">
        <label className="block text-xs font-semibold text-slate-700">
          Scan or Enter Opaque QR Token
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <QrCode className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="e.g. NXG-TKT-9F4A-881C-E101"
              className="w-full rounded-xl border border-white/80 bg-white/75 pl-10 pr-4 py-2.5 text-sm font-mono text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={checking}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-orange-500/20 hover:opacity-95 disabled:opacity-60"
          >
            {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
            Verify &amp; Check In
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-rose-300 bg-rose-50/90 p-3.5 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300 bg-emerald-50/90 p-4 text-xs text-emerald-800">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <div className="font-semibold text-sm text-slate-900">
                Check-in Recorded: {result.student_name}
              </div>
              <p className="mt-0.5 text-emerald-700">
                {result.event?.title} · Checked in at {formatDateTime(result.checked_in_at)}
              </p>
            </div>
          </div>
        )}
      </form>

      <div className="glass-panel rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Student Registrations &amp; Attendance
        </h2>
        <p className="mt-1 mb-4 text-xs text-slate-600">
          Review student profiles and RSVP answers. Coordinators can record attendance; workshop management is admin-only.
        </p>
        {listError && (
          <div role="alert" className="mb-4 rounded-xl border border-rose-300 bg-rose-50/90 p-3 text-xs text-rose-700">
            {listError}
          </div>
        )}
        {recentRegs.length === 0 && !listError ? (
          <p className="text-sm text-slate-600">No student registrations yet.</p>
        ) : (
          <div className="space-y-2.5">
          {recentRegs.map((r) => (
            <div
              key={r.registration_id}
              className="rounded-2xl border border-white/80 bg-white/60 p-3.5 text-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">{r.student_name}</div>
                  <div className="text-slate-600">{r.event?.title || r.event_id}</div>
                  <div className="text-[11px] text-slate-500">
                    Registration {String(r.registration_id).slice(0, 8)} · {formatDateTime(r.registered_at)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={r.status} />
                  <StatusBadge status={r.attendance_status} />
                </div>
              </div>
              <details className="mt-3 border-t border-white/80 pt-2">
                <summary className="cursor-pointer font-semibold text-orange-700">
                  View student details and RSVP answers
                </summary>
                <div className="mt-2 grid gap-2 text-slate-700 sm:grid-cols-2">
                  {[
                    ['Email', r.student_email],
                    ['Phone', r.student_phone],
                    ['USN', r.student_usn],
                    ['College', r.student_college],
                    ['Branch', r.student_branch],
                    ['Academic year', r.student_academic_year],
                  ].map(([label, value]) => value && (
                    <div key={label}>
                      <span className="font-semibold">{label}:</span> {value}
                    </div>
                  ))}
                </div>
                {Object.keys(r.intake_responses || {}).length > 0 && (
                  <div className="mt-2 space-y-1 break-words text-slate-700">
                    {Object.entries(r.intake_responses).map(([field, value]) => (
                      <div key={field}>
                        <span className="font-semibold capitalize">{field.replaceAll('_', ' ')}:</span> {value || '—'}
                      </div>
                    ))}
                  </div>
                )}
              </details>
            </div>
          ))}
          </div>
        )}
      </div>
    </div>
  )
}
