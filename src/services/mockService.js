import {
  INITIAL_CERTIFICATES,
  INITIAL_EVENTS,
  INITIAL_FEEDBACK,
  INITIAL_NOTIFICATIONS,
  INITIAL_REGISTRATIONS,
  INITIAL_USERS,
} from './mockData'
import { isDeadlinePassed } from '../utils/format'

const STORAGE_KEY = 'nxgen_prerana_mock_db_v1'

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore storage errors and fall back to seed
  }
  const seed = {
    users: INITIAL_USERS,
    events: INITIAL_EVENTS,
    registrations: INITIAL_REGISTRATIONS,
    feedback: INITIAL_FEEDBACK,
    certificates: INITIAL_CERTIFICATES,
    notifications: INITIAL_NOTIFICATIONS,
  }
  saveDb(seed)
  return seed
}

function saveDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch {
    // ignore
  }
}

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms))

function makeError(status, code, detail) {
  const err = new Error(detail)
  err.status = status
  err.code = code
  err.detail = detail
  return err
}

export const mockService = {
  async login({ email }) {
    await delay()
    const db = loadDb()
    const normalized = String(email || '').trim().toLowerCase()
    const user = db.users.find((u) => u.email.toLowerCase() === normalized)
    if (!user) {
      throw makeError(401, 'INVALID_CREDENTIALS', 'No demo account matched that email. Use one of the quick-fill role buttons or sign up.')
    }
    return {
      access_token: `mock-jwt-${user.id}-${Date.now()}`,
      token_type: 'bearer',
      user,
    }
  },

  async register(payload) {
    await delay()
    const db = loadDb()
    const normalized = String(payload.email || '').trim().toLowerCase()
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw makeError(409, 'EMAIL_EXISTS', 'An account with this email already exists.')
    }
    const newUser = {
      id: `usr_${Date.now()}`,
      role: 'student',
      full_name: payload.full_name,
      email: normalized,
      phone: payload.phone || '',
      college_name: payload.college_name || '',
      usn: payload.usn || '',
      branch: payload.branch || '',
      academic_year: payload.academic_year || '1st Year (Fresher)',
      email_verified: false,
      profile_completed: Boolean(payload.college_name && payload.branch),
    }
    db.users.push(newUser)
    saveDb(db)
    return {
      message: 'Account created. Please verify your email to continue.',
      user: newUser,
      access_token: `mock-jwt-${newUser.id}-${Date.now()}`,
      development_verification_code: '1234',
    }
  },

  async verifyEmail({ email, code }) {
    await delay()
    const db = loadDb()
    const user = db.users.find((item) => item.email.toLowerCase() === String(email || '').trim().toLowerCase())
    if (!user || code !== '1234') {
      throw makeError(400, 'INVALID_CODE', 'That code is invalid or expired.')
    }
    user.email_verified = true
    saveDb(db)
    return { verified: true, message: 'Email verified successfully.' }
  },

  async resendVerification({ email }) {
    await delay()
    const db = loadDb()
    const user = db.users.find((item) => item.email.toLowerCase() === String(email || '').trim().toLowerCase())
    if (!user || user.email_verified) {
      return { message: 'If the account exists and needs verification, a new code will be sent.' }
    }
    return {
      message: 'A new demo verification code is ready.',
      development_verification_code: '1234',
    }
  },

  async forgotPassword({ email }) {
    await delay()
    return { message: `If an account exists for ${email}, a password reset link has been sent.` }
  },

  async resetPassword({ token }) {
    await delay()
    if (!token) throw makeError(400, 'INVALID_TOKEN', 'Reset token is required.')
    return { message: 'Password updated successfully. You can now sign in.' }
  },

  async getMyProfile(userId) {
    await delay(150)
    const db = loadDb()
    const user = db.users.find((u) => u.id === userId)
    if (!user) throw makeError(404, 'NOT_FOUND', 'Student profile not found.')
    return user
  },

  async updateMyProfile(userId, updates) {
    await delay()
    const db = loadDb()
    const idx = db.users.findIndex((u) => u.id === userId)
    if (idx === -1) throw makeError(404, 'NOT_FOUND', 'User not found.')
    db.users[idx] = {
      ...db.users[idx],
      ...updates,
      profile_completed: true,
    }
    saveDb(db)
    return db.users[idx]
  },

  async listEvents({ search = '', category = 'all', college = 'all', includeDrafts = false } = {}) {
    await delay(180)
    const db = loadDb()
    return db.events.filter((evt) => {
      if (!includeDrafts && evt.status === 'draft') return false
      if (category !== 'all' && evt.category !== category) return false
      if (college !== 'all' && evt.college !== college) return false
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        const hay = `${evt.title} ${evt.description} ${evt.venue} ${evt.college} ${evt.organizer}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  },

  async getEvent(eventId) {
    await delay(150)
    const db = loadDb()
    const evt = db.events.find((e) => e.id === eventId)
    if (!evt) throw makeError(404, 'EVENT_NOT_FOUND', 'Event not found.')
    return evt
  },

  async rsvpEvent(eventId, user, intakeResponses = null) {
    await delay(280)
    if (!user?.email_verified && !user?.email_verified_at) {
      throw makeError(403, 'EMAIL_NOT_VERIFIED', 'Verify your email before registering for events.')
    }
    const db = loadDb()
    const evtIdx = db.events.findIndex((e) => e.id === eventId)
    if (evtIdx === -1) throw makeError(404, 'EVENT_NOT_FOUND', 'Event not found.')
    const evt = db.events[evtIdx]

    if (evt.status !== 'published') {
      throw makeError(400, 'REGISTRATION_CLOSED', 'Registration is not open for this event.')
    }
    if (isDeadlinePassed(evt.registration_deadline)) {
      throw makeError(400, 'DEADLINE_PASSED', 'The registration deadline for this event has passed.')
    }

    const existing = db.registrations.find(
      (r) => r.event_id === eventId && r.student_id === user.id && r.status !== 'cancelled'
    )
    if (existing) {
      throw makeError(409, 'DUPLICATE_REGISTRATION', 'You are already registered for this event.')
    }

    const isWaitlist = evt.seats_remaining <= 0
    const waitlistCount = db.registrations.filter(
      (r) => r.event_id === eventId && r.status === 'waitlisted'
    ).length

    const registration = {
      registration_id: `reg_${Date.now()}`,
      student_id: user.id,
      student_name: intakeResponses?.full_name || user.full_name,
      student_email: intakeResponses?.gmail || user.email,
      student_phone: intakeResponses?.phone || user.phone || '',
      student_usn: user.usn || 'PENDING',
      student_college: user.college_name || 'Partner College',
      event_id: eventId,
      status: isWaitlist ? 'waitlisted' : 'confirmed',
      registered_at: new Date().toISOString(),
      ticket_available: !isWaitlist,
      waitlist_position: isWaitlist ? waitlistCount + 1 : null,
      qr_token: isWaitlist ? null : `NXG-TKT-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${eventId.toUpperCase()}`,
      attendance_status: 'pending',
      checked_in_at: null,
      intake_responses: intakeResponses,
    }

    if (!isWaitlist) {
      db.events[evtIdx] = { ...evt, seats_remaining: Math.max(0, evt.seats_remaining - 1) }
    }
    db.registrations.unshift(registration)
    db.notifications.unshift({
      id: `notif_${Date.now()}`,
      title: isWaitlist ? `Waitlisted: ${evt.title}` : `Registration Confirmed: ${evt.title}`,
      message: isWaitlist
        ? `You are #${registration.waitlist_position} on the waitlist. We will notify you if a seat opens.`
        : `Your seat is confirmed for ${evt.venue}. Your QR ticket is now available.`,
      type: 'confirmation',
      channel: 'email',
      delivery_status: 'delivered',
      created_at: new Date().toISOString(),
      read: false,
    })
    saveDb(db)
    return registration
  },

  async getMyRegistrations(userId) {
    await delay(180)
    const db = loadDb()
    return db.registrations
      .filter((r) => r.student_id === userId)
      .map((r) => ({
        ...r,
        event: db.events.find((e) => e.id === r.event_id) || null,
      }))
  },

  async cancelRegistration(registrationId, userId) {
    await delay()
    const db = loadDb()
    const idx = db.registrations.findIndex(
      (r) => r.registration_id === registrationId && r.student_id === userId
    )
    if (idx === -1) throw makeError(404, 'REGISTRATION_NOT_FOUND', 'Registration not found.')
    const reg = db.registrations[idx]
    if (reg.attendance_status === 'attended') {
      throw makeError(400, 'CANNOT_CANCEL', 'Cannot cancel a registration after check-in.')
    }
    if (reg.status === 'confirmed') {
      const evtIdx = db.events.findIndex((e) => e.id === reg.event_id)
      if (evtIdx !== -1) {
        db.events[evtIdx].seats_remaining += 1
      }
    }
    db.registrations[idx] = { ...reg, status: 'cancelled', ticket_available: false }
    saveDb(db)
    return db.registrations[idx]
  },

  async getTicket(registrationId) {
    await delay(150)
    const db = loadDb()
    const reg = db.registrations.find((r) => r.registration_id === registrationId)
    if (!reg) throw makeError(404, 'TICKET_NOT_FOUND', 'Ticket not found.')
    const event = db.events.find((e) => e.id === reg.event_id)
    return { ...reg, event }
  },

  async checkInByToken(qrToken, scannerUser) {
    await delay(220)
    const db = loadDb()
    const clean = String(qrToken || '').trim()
    const idx = db.registrations.findIndex((r) => r.qr_token === clean)
    if (idx === -1) {
      throw makeError(404, 'INVALID_QR_TOKEN', 'Invalid or unrecognized QR ticket token.')
    }
    const reg = db.registrations[idx]
    if (reg.status !== 'confirmed') {
      throw makeError(400, 'TICKET_NOT_CONFIRMED', `Ticket status is "${reg.status}" and cannot be checked in.`)
    }
    if (reg.attendance_status === 'attended') {
      throw makeError(409, 'DUPLICATE_CHECK_IN', `Already checked in at ${reg.checked_in_at}.`)
    }
    db.registrations[idx] = {
      ...reg,
      attendance_status: 'attended',
      checked_in_at: new Date().toISOString(),
      checked_in_by: scannerUser?.full_name || 'Admin',
    }
    saveDb(db)
    const event = db.events.find((e) => e.id === reg.event_id)
    return { ...db.registrations[idx], event }
  },

  async submitFeedback(eventId, user, payload) {
    await delay(220)
    const db = loadDb()
    const attended = db.registrations.find(
      (r) => r.event_id === eventId && r.student_id === user.id && r.attendance_status === 'attended'
    )
    if (!attended) {
      throw makeError(403, 'ATTENDANCE_REQUIRED', 'Feedback is only open to students who attended this event.')
    }
    const dup = db.feedback.find((f) => f.event_id === eventId && f.student_id === user.id)
    if (dup) {
      throw makeError(409, 'FEEDBACK_ALREADY_SUBMITTED', 'You have already submitted feedback for this event.')
    }
    const item = {
      id: `fb_${Date.now()}`,
      event_id: eventId,
      student_id: user.id,
      student_name: user.full_name,
      rating: Number(payload.rating),
      relevance: payload.relevance || 'Relevant',
      comments: payload.comments || '',
      submitted_at: new Date().toISOString(),
    }
    db.feedback.unshift(item)
    saveDb(db)
    return item
  },

  async getMyFeedback(userId) {
    await delay(140)
    const db = loadDb()
    return db.feedback.filter((f) => f.student_id === userId)
  },

  async getMyCertificates(userId) {
    await delay(160)
    const db = loadDb()
    return db.certificates.filter((c) => c.student_id === userId)
  },

  async verifyCertificate(verificationId) {
    await delay(180)
    const db = loadDb()
    const cert = db.certificates.find(
      (c) => c.verification_id.toUpperCase() === String(verificationId || '').trim().toUpperCase()
    )
    if (!cert) {
      throw makeError(404, 'CERTIFICATE_NOT_FOUND', 'No certificate found with that verification ID.')
    }
    return {
      verification_id: cert.verification_id,
      student_name: cert.student_name,
      event_title: cert.event_title,
      college: cert.college,
      issued_at: cert.issued_at,
      status: cert.status,
    }
  },

  async getNotifications() {
    await delay(120)
    const db = loadDb()
    return db.notifications
  },

  // Admin endpoints
  async getAdminAnalytics() {
    await delay(180)
    const db = loadDb()
    const confirmed = db.registrations.filter((r) => r.status === 'confirmed')
    const attended = confirmed.filter((r) => r.attendance_status === 'attended')
    const avgRating = db.feedback.length
      ? (db.feedback.reduce((acc, f) => acc + f.rating, 0) / db.feedback.length).toFixed(1)
      : '0.0'
    return {
      total_students: db.users.filter((u) => u.role === 'student').length,
      total_events: db.events.length,
      total_registrations: confirmed.length,
      total_attended: attended.length,
      attendance_rate: confirmed.length ? Math.round((attended.length / confirmed.length) * 100) : 0,
      average_rating: avgRating,
      total_certificates: db.certificates.length,
    }
  },

  async createOrUpdateEvent(eventData) {
    await delay(220)
    const db = loadDb()
    if (eventData.id) {
      const idx = db.events.findIndex((e) => e.id === eventData.id)
      if (idx === -1) throw makeError(404, 'EVENT_NOT_FOUND', 'Event not found.')
      db.events[idx] = { ...db.events[idx], ...eventData }
      saveDb(db)
      return db.events[idx]
    }
    const created = {
      ...eventData,
      id: `evt_${Date.now()}`,
      seats_remaining: Number(eventData.capacity || 100),
      status: eventData.status || 'published',
    }
    db.events.unshift(created)
    saveDb(db)
    return created
  },

  async deleteEvent(eventId) {
    await delay(180)
    const db = loadDb()
    db.events = db.events.filter((e) => e.id !== eventId)
    saveDb(db)
    return { deleted: true }
  },

  async getAllRegistrations() {
    await delay(180)
    const db = loadDb()
    return db.registrations.map((r) => ({
      ...r,
      event: db.events.find((e) => e.id === r.event_id) || null,
    }))
  },

  async getAllFeedback() {
    await delay(160)
    const db = loadDb()
    return db.feedback.map((f) => ({
      ...f,
      event_title: db.events.find((e) => e.id === f.event_id)?.title || f.event_id,
    }))
  },

  async getAllCertificates() {
    await delay(160)
    return loadDb().certificates
  },

  async issueCertificateForRegistration(regId) {
    await delay(200)
    const db = loadDb()
    const reg = db.registrations.find((r) => r.registration_id === regId)
    if (!reg) throw makeError(404, 'REGISTRATION_NOT_FOUND', 'Registration not found.')
    if (reg.attendance_status !== 'attended') {
      throw makeError(400, 'NOT_ATTENDED', 'Student must be checked in before issuing a certificate.')
    }
    const exists = db.certificates.find(
      (c) => c.student_id === reg.student_id && c.event_id === reg.event_id
    )
    if (exists) return exists
    const event = db.events.find((e) => e.id === reg.event_id)
    const cert = {
      id: `cert_${Date.now()}`,
      student_id: reg.student_id,
      student_name: reg.student_name,
      event_id: reg.event_id,
      event_title: event?.title || 'Campus Event',
      college: event?.college || reg.student_college,
      issued_at: new Date().toISOString(),
      verification_id: `NXG-VER-2026-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      status: 'issued',
    }
    db.certificates.unshift(cert)
    saveDb(db)
    return cert
  },

  async sendBroadcastNotification({ title, message }) {
    await delay(200)
    const db = loadDb()
    const notif = {
      id: `notif_${Date.now()}`,
      title,
      message,
      type: 'announcement',
      channel: 'email',
      delivery_status: 'delivered',
      created_at: new Date().toISOString(),
      read: false,
    }
    db.notifications.unshift(notif)
    saveDb(db)
    return notif
  },
}
