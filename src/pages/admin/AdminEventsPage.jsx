import { useEffect, useState } from 'react'
import { Download, Edit3, Plus, Trash2, Users, X } from 'lucide-react'
import { ErrorState, LoadingState } from '../../components/StateBanner'
import GoogleMapsPlacePicker from '../../components/GoogleMapsPlacePicker'
import StatusBadge from '../../components/StatusBadge'
import { adminService, eventService } from '../../services/platformService'
import { downloadCsv, formatDateTime } from '../../utils/format'

function toLocalDateTimeInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (part) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function toApiTimestamp(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toISOString()
}

function shiftLocalDateTime(value, offsetMs) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : toLocalDateTimeInput(new Date(date.getTime() + offsetMs))
}

function createEmptyForm() {
  const startsAt = new Date()
  startsAt.setDate(startsAt.getDate() + 7)
  startsAt.setHours(10, 0, 0, 0)
  const endsAt = new Date(startsAt)
  endsAt.setHours(16, 0, 0, 0)
  const registrationDeadline = new Date(startsAt)
  registrationDeadline.setDate(registrationDeadline.getDate() - 1)
  registrationDeadline.setHours(23, 59, 0, 0)

  return {
    title: '',
    description: '',
    category: 'workshop',
    college: 'RV College of Engineering',
    starts_at: toLocalDateTimeInput(startsAt),
    ends_at: toLocalDateTimeInput(endsAt),
    venue: '',
    google_place_id: '',
    organizer: 'NxGenVarsity',
    speaker: '',
    poster_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
    capacity: 100,
    registration_deadline: toLocalDateTimeInput(registrationDeadline),
    eligibility: 'Open to all 1st Year Students',
    status: 'published',
  }
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [selectedEventId, setSelectedEventId] = useState(null)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [evts, regs] = await Promise.all([
        eventService.list({ includeDrafts: true }),
        adminService.getRegistrations(),
      ])
      setEvents(evts)
      setRegistrations(regs)
    } catch (err) {
      setError(err.detail || 'Could not load events.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing.title.trim()) {
      setFormError('Enter an event title.')
      return
    }
    if (!editing.venue.trim() || !editing.google_place_id) {
      setFormError('Search Google Maps and select a place before saving the event.')
      return
    }
    const startsAt = new Date(editing.starts_at).getTime()
    const endsAt = new Date(editing.ends_at).getTime()
    const registrationDeadline = new Date(editing.registration_deadline).getTime()
    if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt) || !Number.isFinite(registrationDeadline)
      || endsAt <= startsAt || registrationDeadline > startsAt) {
      setFormError('Set the end time after the start time, and the registration deadline at or before the start time.')
      return
    }
    setFormError('')
    setSaving(true)
    try {
      await adminService.saveEvent({
        ...editing,
        capacity: Number(editing.capacity),
        starts_at: toApiTimestamp(editing.starts_at),
        ends_at: toApiTimestamp(editing.ends_at),
        registration_deadline: toApiTimestamp(editing.registration_deadline),
      })
      setEditing(null)
      await load()
    } catch (err) {
      alert(err.detail || 'Failed to save event.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (eventId) => {
    if (!window.confirm('Delete this event?')) return
    await adminService.deleteEvent(eventId)
    await load()
  }

  const togglePublish = async (evt) => {
    const nextStatus = evt.status === 'published' ? 'draft' : 'published'
    await adminService.saveEvent({ ...evt, status: nextStatus })
    await load()
  }

  const handleExportCsv = (eventId) => {
    const rows = registrations
      .filter((r) => !eventId || r.event_id === eventId)
      .map((r) => ({
        registration_id: r.registration_id,
        event_id: r.event_id,
        student_name: r.student_name,
        student_email: r.student_email,
        student_phone: r.student_phone || r.intake_responses?.phone || '',
        student_usn: r.student_usn,
        college: r.student_college,
        branch: r.student_branch,
        academic_year: r.student_academic_year,
        status: r.status,
        attendance_status: r.attendance_status,
        why_join: r.intake_responses?.why_join || '',
        prior_knowledge: r.intake_responses?.prior_knowledge || '',
        topics_to_learn: r.intake_responses?.topics_to_learn || '',
        experience_level: r.intake_responses?.experience_level || '',
        learning_style: r.intake_responses?.learning_style || '',
        heard_from: r.intake_responses?.heard_from || '',
        expectations: r.intake_responses?.expectations || '',
        all_intake_responses: JSON.stringify(r.intake_responses || {}),
        registered_at: r.registered_at,
      }))
    if (rows.length === 0) {
      alert('No registrations to export.')
      return
    }
    downloadCsv(`registrations-${eventId || 'all'}.csv`, rows)
  }

  if (loading) return <LoadingState message="Loading event management..." />
  if (error) return <ErrorState message={error} onRetry={load} />

  const eventRegs = selectedEventId
    ? registrations.filter((r) => r.event_id === selectedEventId)
    : []

  const inputCls =
    'rounded-xl border border-white/80 bg-white/75 px-3.5 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none'

  return (
    <div className="space-y-6">
      <div className="glass-heading flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Events &amp; Registrations
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, edit, publish events, inspect registered students, and export CSVs.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleExportCsv(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/80 bg-white/70 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-white"
          >
            <Download className="h-4 w-4" />
            Export All CSV
          </button>
          <button
            type="button"
            onClick={() => setEditing(createEmptyForm())}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-br from-sky-400 via-blue-400 to-indigo-400 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-sky-400/20"
          >
            <Plus className="h-4 w-4" />
            New Event
          </button>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              {editing.id ? 'Edit Event' : 'Create Event'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-slate-500 hover:text-slate-900">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Event / Workshop Title *</label>
              <input
                type="text"
                placeholder="e.g. Cloud & Kubernetes Workshop"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className={`w-full ${inputCls}`}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Venue / Location Name *</label>
              <input
                type="text"
                placeholder="e.g. Main Auditorium, BMS College"
                value={editing.venue}
                onChange={(e) => setEditing({ ...editing, venue: e.target.value })}
                className={`w-full ${inputCls}`}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Find this location on Google Maps *</label>
              <GoogleMapsPlacePicker
                venue={editing.venue}
                googlePlaceId={editing.google_place_id}
                onPlaceSelected={(googlePlaceId) => {
                  setEditing((current) => ({
                    ...current,
                    google_place_id: googlePlaceId,
                  }))
                  setFormError('')
                }}
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Search for the address or venue and select the correct result. Only its Google place ID is saved.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Host College</label>
              <input
                type="text"
                placeholder="e.g. RV College of Engineering"
                value={editing.college}
                onChange={(e) => setEditing({ ...editing, college: e.target.value })}
                className={`w-full ${inputCls}`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  className={`w-full ${inputCls}`}
                >
                  <option value="workshop">Workshop</option>
                  <option value="training">Training</option>
                  <option value="seminar">Seminar</option>
                  <option value="campus-event">Campus Event</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Max Students (Capacity) *</label>
                <input
                  type="number"
                  min={1}
                  value={editing.capacity}
                  onChange={(e) => setEditing({ ...editing, capacity: e.target.value })}
                  className={`w-full ${inputCls}`}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Start Date &amp; Time *</label>
              <input
                type="datetime-local"
                value={editing.starts_at}
                onChange={(e) => {
                  const value = e.target.value
                  setEditing((current) => {
                    const previousStart = new Date(current.starts_at)
                    const nextStart = new Date(value)
                    if (!value || Number.isNaN(previousStart.getTime()) || Number.isNaN(nextStart.getTime())) {
                      return { ...current, starts_at: value }
                    }
                    const offset = nextStart.getTime() - previousStart.getTime()
                    return {
                      ...current,
                      starts_at: value,
                      ends_at: shiftLocalDateTime(current.ends_at, offset),
                      registration_deadline: shiftLocalDateTime(current.registration_deadline, offset),
                    }
                  })
                  setFormError('')
                }}
                className={`w-full ${inputCls}`}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">End Date &amp; Time *</label>
              <input
                type="datetime-local"
                value={editing.ends_at}
                onChange={(e) => setEditing({ ...editing, ends_at: e.target.value })}
                className={`w-full ${inputCls}`}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Registration Deadline *</label>
              <input
                type="datetime-local"
                value={editing.registration_deadline}
                onChange={(e) => setEditing({ ...editing, registration_deadline: e.target.value })}
                className={`w-full ${inputCls}`}
                required
              />
            </div>
            <p className="text-[11px] text-slate-500 sm:col-span-2">
              Choose dates and times in your device’s local timezone.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Eligibility</label>
              <input
                type="text"
                value={editing.eligibility}
                onChange={(e) => setEditing({ ...editing, eligibility: e.target.value })}
                placeholder="e.g. Open to all 1st Year Students"
                className={`w-full ${inputCls}`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Organizer</label>
              <input
                type="text"
                value={editing.organizer}
                onChange={(e) => setEditing({ ...editing, organizer: e.target.value })}
                className={`w-full ${inputCls}`}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Speaker / Mentor</label>
              <input
                type="text"
                value={editing.speaker || ''}
                onChange={(e) => setEditing({ ...editing, speaker: e.target.value })}
                placeholder="e.g. Ananya Rao, Senior SRE"
                className={`w-full ${inputCls}`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Poster Image URL</label>
              <input
                type="url"
                value={editing.poster_url}
                onChange={(e) => setEditing({ ...editing, poster_url: e.target.value })}
                className={`w-full ${inputCls}`}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                rows={3}
                placeholder="Describe the workshop agenda and outcomes..."
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className={`w-full ${inputCls}`}
              />
            </div>
          </div>
          {formError && <p role="alert" className="text-xs font-medium text-rose-700">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-white/80 bg-white/70 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-400 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-300"
            >
              {saving ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {events.map((evt) => {
          const count = registrations.filter(
            (r) => r.event_id === evt.id && r.status !== 'cancelled'
          ).length
          return (
            <div
              key={evt.id}
              className="glass-panel rounded-3xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-base font-bold text-slate-900">{evt.title}</h3>
                  <StatusBadge status={evt.status} />
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {formatDateTime(evt.starts_at)} · {evt.venue} · {evt.seats_remaining}/{evt.capacity} seats left ({count} RSVPs)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedEventId(selectedEventId === evt.id ? null : evt.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/80 bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
                >
                  <Users className="h-3.5 w-3.5" />
                  Roster ({count})
                </button>
                <button
                  type="button"
                  onClick={() => handleExportCsv(evt.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/80 bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => togglePublish(evt)}
                  className="rounded-lg border border-white/80 bg-white/70 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white"
                >
                  {evt.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing({
                    ...evt,
                    starts_at: toLocalDateTimeInput(evt.starts_at),
                    ends_at: toLocalDateTimeInput(evt.ends_at),
                    registration_deadline: toLocalDateTimeInput(evt.registration_deadline),
                  })}
                  className="rounded-lg border border-white/80 bg-white/70 p-1.5 text-slate-700 hover:bg-white"
                  aria-label="Edit event"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(evt.id)}
                  className="rounded-lg border border-rose-200 bg-rose-50/80 p-1.5 text-rose-600 hover:bg-rose-100"
                  aria-label="Delete event"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {selectedEventId && (
        <div className="glass-panel rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Registered Students ({eventRegs.length})
            </h2>
            <button
              type="button"
              onClick={() => setSelectedEventId(null)}
              className="text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Close
            </button>
          </div>
          {eventRegs.length === 0 ? (
            <p className="text-sm text-slate-600">No students registered yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/70 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Student</th>
                    <th className="py-2 pr-4">USN</th>
                    <th className="py-2 pr-4">College</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Attendance</th>
                    <th className="py-2 pr-4">Pre-RSVP Answers</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/60">
                  {eventRegs.map((r) => (
                    <tr key={r.registration_id}>
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">
                        {r.student_name}
                        <div className="font-normal text-[11px] text-slate-500">{r.student_email}</div>
                        <div className="font-normal text-[11px] text-slate-500">{r.student_phone || r.intake_responses?.phone}</div>
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-slate-700">{r.student_usn}</td>
                      <td className="py-2.5 pr-4 text-slate-700">
                        {r.student_college}
                        <div className="text-[11px] text-slate-500">
                          {[r.student_branch, r.student_academic_year].filter(Boolean).join(' · ')}
                        </div>
                      </td>
                      <td className="py-2.5 pr-4"><StatusBadge status={r.status} /></td>
                      <td className="py-2.5 pr-4"><StatusBadge status={r.attendance_status} /></td>
                      <td className="py-2.5 pr-4 text-slate-700 max-w-xs">
                        {r.intake_responses ? (
                          <div className="space-y-0.5 text-[11px]">
                            {Object.entries(r.intake_responses).map(([field, value]) => (
                              <div key={field}>
                                <span className="font-semibold capitalize">{field.replaceAll('_', ' ')}:</span> {value || '—'}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
