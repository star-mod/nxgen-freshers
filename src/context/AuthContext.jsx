import { createContext, useCallback, useEffect, useState } from 'react'
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredSession,
} from '../services/apiClient'
import { authService, studentService } from '../services/platformService'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser())
  const [token, setToken] = useState(() => getStoredToken())
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (token && user) {
      setStoredSession(token, user)
    }
  }, [token, user])

  const login = useCallback(async (credentials) => {
    setLoading(true)
    try {
      const res = await authService.login(credentials)
      setToken(res.access_token)
      setUser(res.user)
      setStoredSession(res.access_token, res.user)
      return res.user
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async (payload) => {
    setLoading(true)
    try {
      const res = await authService.register(payload)
      setToken(res.access_token)
      setUser(res.user)
      setStoredSession(res.access_token, res.user)
      return res
    } finally {
      setLoading(false)
    }
  }, [])

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) return null
      const updated = await studentService.updateMe(user.id, updates)
      setUser(updated)
      setStoredSession(token, updated)
      return updated
    },
    [user, token]
  )

  const markEmailVerified = useCallback(() => {
    setUser((current) => {
      if (!current) return current
      return { ...current, email_verified: true, email_verified_at: new Date().toISOString() }
    })
  }, [])

  const logout = useCallback(() => {
    clearStoredSession()
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        updateProfile,
        markEmailVerified,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
