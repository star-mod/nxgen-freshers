import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import LiquidCursorBackground from './components/LiquidCursorBackground'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './layouts/AdminLayout'
import PublicLayout from './layouts/PublicLayout'
import StudentLayout from './layouts/StudentLayout'
import LandingPage from './pages/LandingPage'
import VerifyCertificatePage from './pages/VerifyCertificatePage'
import AdminCertificatesPage from './pages/admin/AdminCertificatesPage'
import AdminEventsPage from './pages/admin/AdminEventsPage'
import AdminFeedbackPage from './pages/admin/AdminFeedbackPage'
import AdminNotificationsPage from './pages/admin/AdminNotificationsPage'
import AdminOverviewPage from './pages/admin/AdminOverviewPage'
import AttendanceScannerPage from './pages/admin/AttendanceScannerPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import LoginPage from './pages/auth/LoginPage'
import ProfileSetupPage from './pages/auth/ProfileSetupPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'
import SignupPage from './pages/auth/SignupPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import CertificatesPage from './pages/student/CertificatesPage'
import DashboardPage from './pages/student/DashboardPage'
import EventDetailsPage from './pages/student/EventDetailsPage'
import EventsPage from './pages/student/EventsPage'
import FeedbackPage from './pages/student/FeedbackPage'
import QrTicketPage from './pages/student/QrTicketPage'
import RegistrationsPage from './pages/student/RegistrationsPage'

function HomeRoute() {
  const { user } = useAuth()
  if (user?.role === 'student') return <Navigate to="/dashboard" replace />
  if (user?.role === 'admin') return <Navigate to="/admin" replace />
  return <LandingPage />
}

function EventsLayout() {
  const { user } = useAuth()
  return user?.role === 'student' ? <StudentLayout /> : <PublicLayout />
}

export default function App() {
  return (
    <>
      <LiquidCursorBackground />
      <div className="relative z-10">
        <Routes>
      {/* Public routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/verify" element={<VerifyCertificatePage />} />
        <Route path="/verify/:verificationId" element={<VerifyCertificatePage />} />
      </Route>

      <Route element={<EventsLayout />}>
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/:eventId" element={<EventDetailsPage />} />
      </Route>

      {/* Auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Student protected routes */}
      <Route
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/registrations" element={<RegistrationsPage />} />
        <Route path="/tickets/:registrationId" element={<QrTicketPage />} />
        <Route path="/feedback" element={<FeedbackPage />} />
        <Route path="/certificates" element={<CertificatesPage />} />
        <Route path="/profile-setup" element={<ProfileSetupPage />} />
      </Route>

      {/* Admin protected routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="events"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminEventsPage />
            </ProtectedRoute>
          }
        />
        <Route path="attendance" element={<AttendanceScannerPage />} />
        <Route
          path="feedback"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminFeedbackPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="certificates"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminCertificatesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="notifications"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminNotificationsPage />
            </ProtectedRoute>
          }
        />
      </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  )
}
