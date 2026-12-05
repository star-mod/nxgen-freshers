import apiClient, { USE_MOCKS } from './apiClient'
import { mockService } from './mockService'

export const authService = {
  login: async (payload) => {
    if (USE_MOCKS) return mockService.login(payload)
    const { data } = await apiClient.post('/auth/login', payload)
    return data
  },
  register: async (payload) => {
    if (USE_MOCKS) return mockService.register(payload)
    const { data } = await apiClient.post('/auth/register', payload)
    return data
  },
  verifyEmail: async (payload) => {
    if (USE_MOCKS) return mockService.verifyEmail(payload)
    const { data } = await apiClient.post('/auth/verify-email', payload)
    return data
  },
  forgotPassword: async (payload) => {
    if (USE_MOCKS) return mockService.forgotPassword(payload)
    const { data } = await apiClient.post('/auth/forgot-password', payload)
    return data
  },
  resetPassword: async (payload) => {
    if (USE_MOCKS) return mockService.resetPassword(payload)
    const { data } = await apiClient.post('/auth/reset-password', payload)
    return data
  },
}

export const studentService = {
  getMe: async (userId) => {
    if (USE_MOCKS) return mockService.getMyProfile(userId)
    const { data } = await apiClient.get('/students/me')
    return data
  },
  updateMe: async (userId, updates) => {
    if (USE_MOCKS) return mockService.updateMyProfile(userId, updates)
    const { data } = await apiClient.patch('/students/me', updates)
    return data
  },
}

export const eventService = {
  list: async (params) => {
    if (USE_MOCKS) return mockService.listEvents(params)
    if (params?.includeDrafts) {
      const { includeDrafts, ...filters } = params
      const { data } = await apiClient.get('/admin/events', { params: filters })
      return data
    }
    const { data } = await apiClient.get('/events', { params })
    return data
  },
  getById: async (eventId) => {
    if (USE_MOCKS) return mockService.getEvent(eventId)
    const { data } = await apiClient.get(`/events/${eventId}`)
    return data
  },
  rsvp: async (eventId, user, intakeResponses) => {
    if (USE_MOCKS) return mockService.rsvpEvent(eventId, user, intakeResponses)
    const { data } = await apiClient.post(`/events/${eventId}/registrations`, {
      intake_responses: intakeResponses,
    })
    return data
  },
}

export const registrationService = {
  getMine: async (userId) => {
    if (USE_MOCKS) return mockService.getMyRegistrations(userId)
    const { data } = await apiClient.get('/registrations/me')
    return data
  },
  cancel: async (registrationId, userId) => {
    if (USE_MOCKS) return mockService.cancelRegistration(registrationId, userId)
    const { data } = await apiClient.delete(`/registrations/${registrationId}`)
    return data
  },
  getTicket: async (registrationId) => {
    if (USE_MOCKS) return mockService.getTicket(registrationId)
    const { data } = await apiClient.get(`/registrations/${registrationId}/ticket`)
    return data
  },
}

export const attendanceService = {
  checkIn: async (qrToken, scannerUser) => {
    if (USE_MOCKS) return mockService.checkInByToken(qrToken, scannerUser)
    const { data } = await apiClient.post('/attendance/check-in', { qr_token: qrToken })
    return data
  },
}

export const feedbackService = {
  submit: async (eventId, user, payload) => {
    if (USE_MOCKS) return mockService.submitFeedback(eventId, user, payload)
    const { data } = await apiClient.post(`/events/${eventId}/feedback`, payload)
    return data
  },
  getMine: async (userId) => {
    if (USE_MOCKS) return mockService.getMyFeedback(userId)
    const { data } = await apiClient.get('/feedback/me')
    return data
  },
}

export const certificateService = {
  getMine: async (userId) => {
    if (USE_MOCKS) return mockService.getMyCertificates(userId)
    const { data } = await apiClient.get('/certificates/me')
    return data
  },
  verify: async (verificationId) => {
    if (USE_MOCKS) return mockService.verifyCertificate(verificationId)
    const { data } = await apiClient.get(`/certificates/${verificationId}/verify`)
    return data
  },
  download: async (certificateId) => {
    if (USE_MOCKS) {
      const cert = (await mockService.getAllCertificates()).find((item) => item.id === certificateId)
      if (!cert) throw { detail: 'Certificate not found.' }
      return new Blob([JSON.stringify(cert, null, 2)], { type: 'text/plain;charset=utf-8' })
    }
    const response = await apiClient.get(`/certificates/${certificateId}/download`, { responseType: 'blob' })
    return response.data
  },
}

export const notificationService = {
  list: async () => {
    if (USE_MOCKS) return mockService.getNotifications()
    const { data } = await apiClient.get('/notifications')
    return data
  },
}

export const adminService = {
  getAnalytics: async () => {
    if (USE_MOCKS) return mockService.getAdminAnalytics()
    const { data } = await apiClient.get('/admin/analytics')
    return data
  },
  saveEvent: async (eventData) => {
    if (USE_MOCKS) return mockService.createOrUpdateEvent(eventData)
    if (eventData.id) {
      const { data } = await apiClient.patch(`/admin/events/${eventData.id}`, eventData)
      return data
    }
    const { data } = await apiClient.post('/admin/events', eventData)
    return data
  },
  deleteEvent: async (eventId) => {
    if (USE_MOCKS) return mockService.deleteEvent(eventId)
    const { data } = await apiClient.delete(`/admin/events/${eventId}`)
    return data
  },
  getRegistrations: async () => {
    if (USE_MOCKS) return mockService.getAllRegistrations()
    const { data } = await apiClient.get('/admin/registrations')
    return data
  },
  getFeedback: async () => {
    if (USE_MOCKS) return mockService.getAllFeedback()
    const { data } = await apiClient.get('/admin/feedback')
    return data
  },
  getCertificates: async () => {
    if (USE_MOCKS) return mockService.getAllCertificates()
    const { data } = await apiClient.get('/admin/certificates')
    return data
  },
  issueCertificate: async (regId) => {
    if (USE_MOCKS) return mockService.issueCertificateForRegistration(regId)
    const { data } = await apiClient.post('/admin/certificates/issue', { registration_id: regId })
    return data
  },
  broadcastNotification: async (payload) => {
    if (USE_MOCKS) return mockService.sendBroadcastNotification(payload)
    const { data } = await apiClient.post('/admin/notifications', payload)
    return data
  },
}
