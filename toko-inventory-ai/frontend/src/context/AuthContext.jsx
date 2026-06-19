import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, clearStoredSession, getStoredEmail, getStoredToken, readApiError, setStoredSession } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken())
  const [email, setEmail] = useState(() => getStoredEmail())
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error?.response?.status === 401) {
          clearStoredSession()
          setToken(null)
          setEmail(null)
        }
        return Promise.reject(error)
      }
    )

    return () => api.interceptors.response.eject(interceptor)
  }, [])

  const login = async (credentials) => {
    setLoading(true)
    try {
      const response = await api.post('/auth/login', credentials)
      const authToken = response.data?.data?.token

      if (!authToken) {
        throw new Error('Token tidak ditemukan pada response login.')
      }

      setStoredSession({ token: authToken, email: credentials.email })
      setToken(authToken)
      setEmail(credentials.email)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        message: readApiError(error, 'Login gagal. Periksa email dan password.'),
      }
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    clearStoredSession()
    setToken(null)
    setEmail(null)
  }

  const value = useMemo(
    () => ({
      token,
      email,
      isAuthenticated: Boolean(token),
      loading,
      login,
      logout,
    }),
    [token, email, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
