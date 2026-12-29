import { useEffect, useMemo, useRef, useState } from 'react'
import { Award, CheckCircle2, FileUp, MousePointer2, RefreshCw, Send } from 'lucide-react'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import StatusBadge from '../../components/StatusBadge'
import { USE_MOCKS } from '../../services/apiClient'
import { adminService } from '../../services/platformService'
import { formatDateOnly } from '../../utils/format'

let pdfJsLoader
const canvasRenderQueues = new WeakMap()

async function loadPdfJs() {
  if (!pdfJsLoader) {
    pdfJsLoader = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([pdfjs, worker]) => {
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      return pdfjs.getDocument
    })
  }
  return pdfJsLoader
}

function PdfPreview({ file, onClick, sampleName, position, showOverlay, fontSize = 28 }) {
  const canvasRef = useRef(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    let loadingTask
    let pdfDocument
    let renderTask
    const canvas = canvasRef.current

    setError('')
    if (!file || !canvas) return undefined

    const previousRender = canvasRenderQueues.get(canvas) || Promise.resolve()
    const currentRender = previousRender.catch(() => {}).then(async () => {
      if (cancelled) return
      try {
        const data = new Uint8Array(await file.arrayBuffer())
        if (cancelled) return
        const getDocument = await loadPdfJs()
        if (cancelled) return
        loadingTask = getDocument({ data, isEvalSupported: false, useSystemFonts: true })
        pdfDocument = await loadingTask.promise
        if (cancelled) return
        if (pdfDocument.numPages !== 1) throw new Error('The certificate template must contain exactly one page.')
        const page = await pdfDocument.getPage(1)
        if (cancelled) return
        const baseViewport = page.getViewport({ scale: 1 })
        const scale = Math.min(1, 920 / baseViewport.width)
        const viewport = page.getViewport({ scale })
        const context = canvas.getContext('2d')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        renderTask = page.render({ canvas, canvasContext: context, viewport })
        await renderTask.promise
      } catch (renderError) {
        if (!cancelled && renderError.name !== 'RenderingCancelledException') {
          setError(renderError.message || 'Could not render this PDF preview.')
        }
      } finally {
        if (pdfDocument) await pdfDocument.destroy()
        else if (loadingTask) await loadingTask.destroy()
      }
    })
    canvasRenderQueues.set(canvas, currentRender)
    currentRender.finally(() => {
      if (canvasRenderQueues.get(canvas) === currentRender) canvasRenderQueues.delete(canvas)
    }).catch(() => {})

    return () => {
      cancelled = true
      renderTask?.cancel()
    }
  }, [file])

  return (
    <div className="overflow-auto rounded-2xl border border-slate-200 bg-slate-100 p-3">
      {error && <p role="alert" className="p-6 text-sm text-rose-700">{error}</p>}
      <div className={`relative mx-auto w-fit max-w-full ${error ? 'hidden' : ''}`} onClick={onClick}>
        <canvas ref={canvasRef} className="block h-auto max-w-full bg-white shadow-md" />
        {showOverlay && position && (
          <div
            className="pointer-events-none absolute whitespace-nowrap font-bold text-slate-900"
            style={{ left: `${position.x * 100}%`, top: `${position.y * 100}%`, transform: 'translate(-50%, -50%)', fontSize: `${fontSize * 4 / 3}px` }}
          >
            {sampleName}
          </div>
        )}
        {onClick && <button type="button" className="absolute inset-0 h-full w-full cursor-crosshair" aria-label="Click certificate to place the student name" />}
      </div>
    </div>
  )
}

export default function AdminCertificatesPage() {
  const [certs, setCerts] = useState([])
  const [events, setEvents] = useState([])
  const [selectedEventId, setSelectedEventId] = useState('')
  const [templateFile, setTemplateFile] = useState(null)
  const [uploadFile, setUploadFile] = useState(null)
  const [previewFile, setPreviewFile] = useState(null)
  const [position, setPosition] = useState(null)
  const [sampleName, setSampleName] = useState('Sample Student')
  const [nameFontSize, setNameFontSize] = useState(28)
  const [previewName, setPreviewName] = useState('')
  const [previewFontSize, setPreviewFontSize] = useState(null)
  const [approved, setApproved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [certificateRows, eventRows] = await Promise.all([
        adminService.getCertificates(),
        adminService.getCertificateEvents(),
      ])
      setCerts(certificateRows)
      setEvents(eventRows)
      setSelectedEventId((current) => current || eventRows.find((event) => event.eligible)?.id || eventRows[0]?.id || '')
    } catch (err) {
      setError(err.detail || 'Could not load certificate records.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const selectedEvent = useMemo(
    () => events.find((event) => String(event.id) === String(selectedEventId)),
    [events, selectedEventId],
  )

  useEffect(() => {
    let active = true
    setTemplateFile(null)
    setUploadFile(null)
    setPreviewFile(null)
    setPosition(null)
    setNameFontSize(28)
    setPreviewFontSize(null)
    setApproved(false)
    setNotice('')
    if (!selectedEventId) return () => { active = false }
    adminService.getCertificateTemplate(selectedEventId)
      .then((template) => {
        if (active && template) {
          setTemplateFile(template.file)
          setNameFontSize(template.nameFontSize)
        }
      })
      .catch((err) => {
        if (active && err.status !== 404 && err.response?.status !== 404) setError(err.detail || 'Could not load the event certificate template.')
      })
    return () => { active = false }
  }, [selectedEventId])

  const handleUpload = async (event) => {
    event.preventDefault()
    if (!selectedEventId || !uploadFile) return
    if (uploadFile.size > 10 * 1024 * 1024) {
      setError('Choose a PDF that is 10 MB or smaller.')
      return
    }
    setBusy('upload')
    setError('')
    setNotice('')
    try {
      await adminService.uploadCertificateTemplate(selectedEventId, uploadFile)
      const savedTemplate = await adminService.getCertificateTemplate(selectedEventId)
      setTemplateFile(savedTemplate.file)
      setNameFontSize(savedTemplate.nameFontSize)
      setPreviewFile(null)
      setPosition(null)
      setPreviewFontSize(null)
      setApproved(false)
      setNotice('Template uploaded. Click the preview to place the name, then review the sample certificate.')
    } catch (err) {
      setError(err.detail || 'Could not upload this certificate template.')
    } finally {
      setBusy('')
    }
  }

  const handlePlaceName = async (event) => {
    if (!templateFile || !selectedEventId) return
    const canvas = event.currentTarget.querySelector('canvas')
    if (!canvas) return
    const bounds = canvas.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width))
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
    const nextPosition = { x, y }
    setPosition(nextPosition)
    setApproved(false)
    setBusy('preview')
    setError('')
    try {
      const preview = await adminService.previewCertificate(selectedEventId, {
        x_position: x,
        y_position: y,
        sample_name: sampleName.trim() || 'Sample Student',
        font_size: nameFontSize,
      })
      setPreviewFile(preview)
      setPreviewName(sampleName.trim() || 'Sample Student')
      setPreviewFontSize(nameFontSize)
    } catch (err) {
      setError(err.detail || 'Could not generate the certificate sample preview.')
    } finally {
      setBusy('')
    }
  }

  const refreshPreview = async () => {
    if (!position || !selectedEventId) return
    setBusy('preview')
    setError('')
    try {
      const name = sampleName.trim() || 'Sample Student'
      const preview = await adminService.previewCertificate(selectedEventId, {
        x_position: position.x,
        y_position: position.y,
        sample_name: name,
        font_size: nameFontSize,
      })
      setPreviewFile(preview)
      setPreviewName(name)
      setPreviewFontSize(nameFontSize)
      setApproved(false)
    } catch (err) {
      setError(err.detail || 'Could not refresh the sample preview.')
    } finally {
      setBusy('')
    }
  }

  const sendCertificates = async () => {
    if (!selectedEvent || !position || !approved) return
    if (!window.confirm(`Send individualized PDF certificates to eligible checked-in students for “${selectedEvent.title}”?`)) return
    setBusy('send')
    setError('')
    setNotice('')
    try {
      const result = await adminService.sendCertificates(selectedEventId, {
        x_position: position.x,
        y_position: position.y,
        font_size: nameFontSize,
      })
      setNotice(`Certificate send finished: ${result.generated} generated, ${result.queued} emails queued, ${result.already_handled} already sent or in progress. Check Notifications for any delivery failures.`)
      await load()
    } catch (err) {
      setError(err.detail || 'Could not send certificates.')
    } finally {
      setBusy('')
    }
  }

  if (loading) return <LoadingState message="Loading certificate records..." />
  if (error && !events.length) return <ErrorState message={error} onRetry={load} />

  const previewReady = Boolean(
    previewFile && position && previewName === (sampleName.trim() || 'Sample Student') && previewFontSize === nameFontSize,
  )

  return (
    <div className="space-y-8">
      <div className="glass-heading rounded-3xl p-5 sm:p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Certificate Management</h1>
        <p className="mt-1 text-sm text-slate-600">Upload a one-page PDF template, place the student name, review the sample, then send certificates to checked-in attendees.</p>
      </div>

      {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error}</div>}
      {notice && <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

      <section className="glass-panel space-y-5 rounded-3xl p-6">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <label className="space-y-1.5 text-sm font-semibold text-slate-700">
            Workshop with checked-in attendees
            <select value={selectedEventId} onChange={(event) => setSelectedEventId(event.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5">
              <option value="">Select a workshop</option>
              {events.map((event) => (
                <option key={event.id} value={event.id} disabled={!event.eligible}>
                  {event.title} · {event.attendee_count} attended{event.eligible ? '' : ' · not ended yet'}
                </option>
              ))}
            </select>
          </label>
          {selectedEvent && <p className="text-sm text-slate-600">{selectedEvent.issued_count} issued · {selectedEvent.sendable_count ?? selectedEvent.attendee_count} remaining to send</p>}
        </div>

        {!events.length && <p className="rounded-2xl bg-white/70 p-4 text-sm text-slate-600">No checked-in workshop attendees are available yet. Certificates can be prepared after students are checked in.</p>}

        {selectedEvent && (
          <>
            {!templateFile && (
              <form onSubmit={handleUpload} className="flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-4">
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <FileUp className="h-4 w-4 text-slate-700" />
                  <span className="truncate">{uploadFile?.name || 'Choose a single-page PDF template (max 10 MB)'}</span>
                  <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(event) => setUploadFile(event.target.files?.[0] || null)} />
                </label>
                <button type="submit" disabled={!uploadFile || busy === 'upload'} className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
                  {busy === 'upload' ? 'Uploading...' : 'Upload template'}
                </button>
              </form>
            )}

            {templateFile && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-end gap-3">
                  <label className="min-w-[220px] flex-1 space-y-1.5 text-sm font-semibold text-slate-700">
                    Example name
                    <input value={sampleName} onChange={(event) => { setSampleName(event.target.value); setApproved(false) }} maxLength={160} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" />
                  </label>
                  <label className="min-w-[220px] flex-1 space-y-1.5 text-sm font-semibold text-slate-700">
                    Name size: {nameFontSize} pt
                    <input
                      type="range"
                      min={10}
                      max={48}
                      step={1}
                      value={nameFontSize}
                      onChange={(event) => { setNameFontSize(Number(event.target.value)); setApproved(false) }}
                      className="w-full accent-orange-600"
                    />
                    <span className="block text-xs font-normal text-slate-500">Long names shrink only as needed to fit the page. Refresh the sample after changing the size.</span>
                  </label>
                  <button type="button" onClick={refreshPreview} disabled={!position || busy === 'preview'} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-50">
                    <RefreshCw className="h-4 w-4" /> Refresh sample
                  </button>
                </div>

                <div className="grid gap-5 xl:grid-cols-2">
                  <div className="space-y-2">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800"><MousePointer2 className="h-4 w-4 text-slate-700" /> Click to place the name</h2>
                    <PdfPreview file={templateFile} onClick={busy === 'preview' ? undefined : handlePlaceName} sampleName={sampleName} position={position} showOverlay={USE_MOCKS} fontSize={nameFontSize} />
                    <p className="text-xs text-slate-500">Click the exact spot where the attendee name should appear. The preview uses the first page.</p>
                  </div>
                  <div className="space-y-2">
                    <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Award className="h-4 w-4 text-slate-700" /> Sample certificate</h2>
                    {previewFile ? (
                      <PdfPreview file={previewFile} sampleName={sampleName} position={position} showOverlay={USE_MOCKS} fontSize={nameFontSize} />
                    ) : (
                      <div className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-6 text-center text-sm text-slate-500">Click the template to generate a preview with the example name.</div>
                    )}
                    {busy === 'preview' && <p className="text-xs text-slate-500">Rendering sample…</p>}
                  </div>
                </div>

                {previewReady && (
                  <label className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-sm text-slate-700">
                    <input type="checkbox" checked={approved} onChange={(event) => setApproved(event.target.checked)} className="mt-0.5 accent-orange-600" />
                    <span>I reviewed the sample certificate and approve sending this layout to all checked-in attendees for this workshop.</span>
                  </label>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  <p className="text-xs text-slate-500">Eligible recipients: {selectedEvent.eligible ? (selectedEvent.sendable_count ?? Math.max(0, selectedEvent.attendee_count - selectedEvent.issued_count)) : 0}</p>
                  <button type="button" onClick={sendCertificates} disabled={!selectedEvent.eligible || !previewReady || !approved || busy === 'send'} className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50">
                    <Send className="h-4 w-4" />
                    {busy === 'send' ? 'Sending certificates...' : 'Send certificates'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <section className="glass-panel space-y-3 rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold text-slate-900">Issued Certificates ({certs.length})</h2>
        {certs.map((certificate) => (
          <div key={certificate.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/60 p-4 text-xs">
            <div>
              <div className="text-sm font-semibold text-slate-900">{certificate.student_name}</div>
              <div className="text-slate-600">{certificate.event_title} · Issued {formatDateOnly(certificate.issued_at)}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono font-semibold text-slate-800">{certificate.verification_id}</span>
              <StatusBadge status={certificate.status} />
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
