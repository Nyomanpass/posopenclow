import axios from 'axios'

const TOKEN_KEY = 'toko_inventory_token'
const USER_EMAIL_KEY = 'toko_inventory_email'

export const api = axios.create({
  baseURL: '/api',
})

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY)
export const getStoredEmail = () => localStorage.getItem(USER_EMAIL_KEY)

export const setStoredSession = ({ token, email }) => {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_EMAIL_KEY, email)
}

export const clearStoredSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_EMAIL_KEY)
}

api.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const readApiError = (error, fallback = 'Terjadi kesalahan pada server.') =>
  error?.response?.data?.message || fallback
