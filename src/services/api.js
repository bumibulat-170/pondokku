import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import router from '@/router'
import { safeGetItem, safeSetItem } from '@/utils/storage'
import { getCSRFCookie } from '@/utils/security'

// Create Axios Instance with enterprise defaults
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: Number(import.meta.env.VITE_API_TIMEOUT) || 15000,
  withCredentials: import.meta.env.VITE_API_WITH_CREDENTIALS === 'true',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

// Refresh Token Queue State
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

// Request Interceptor: Attach Bearer Token & Anti-CSRF Token securely
api.interceptors.request.use(
  (config) => {
    try {
      // 1. Attach JWT Access Token
      const token = safeGetItem('access_token')
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }

      // 2. Attach Anti-CSRF Token (Laravel Sanctum / Django / Spring)
      const csrfToken = getCSRFCookie()
      if (csrfToken && config.headers) {
        config.headers['X-XSRF-TOKEN'] = csrfToken
      }
    } catch (e) {
      console.warn('[API Request] Token attachment warning:', e)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response Interceptor: Global Error, CSRF, Refresh Token & 401/403/429/500 Handler
api.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    const originalRequest = error?.config || {}
    const response = error?.response
    const status = response?.status

    // Normalize error payload structure for frontend UI components
    const serverMessage = response?.data?.message || response?.data?.error || null
    const validationErrors = response?.data?.errors || null

    if (validationErrors) {
      error.validationErrors = validationErrors
    }

    // 1. Handle 401 Unauthorized (with Silent Refresh Token retry queue)
    if (status === 401 && !originalRequest._retry) {
      const refreshToken = safeGetItem('refresh_token')

      // If refresh token exists and not already retrying
      if (refreshToken && !originalRequest.url?.includes('/auth/refresh') && !originalRequest.url?.includes('/auth/login')) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject })
          })
            .then((token) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`
              }
              return api(originalRequest)
            })
            .catch((err) => Promise.reject(err))
        }

        originalRequest._retry = true
        isRefreshing = true

        try {
          // Attempt silent token refresh
          const refreshRes = await axios.post(
            `${api.defaults.baseURL}/auth/refresh`,
            { refresh_token: refreshToken },
            { withCredentials: api.defaults.withCredentials }
          )

          const newAccessToken = refreshRes?.data?.data?.access_token || refreshRes?.data?.access_token
          if (newAccessToken) {
            safeSetItem('access_token', newAccessToken)
            api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`
            processQueue(null, newAccessToken)

            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
            }
            return api(originalRequest)
          }
        } catch (refreshErr) {
          processQueue(refreshErr, null)
          // Refresh failed, clean session
          const authStore = useAuthStore()
          authStore.logout()
          return Promise.reject(refreshErr)
        } finally {
          isRefreshing = false
        }
      }

      // No refresh token or refresh failed: redirect to login
      try {
        const authStore = useAuthStore()
        authStore.logout()
        if (router.currentRoute.value.name !== 'login') {
          router.push({ name: 'login', query: { sessionExpired: '1' } })
        }
      } catch (routerErr) {
        console.warn('[API Interceptor] Auth redirect warning:', routerErr)
      }
    }

    // 2. Handle 403 Forbidden (RBAC violation)
    if (status === 403) {
      error.customMessage = serverMessage || 'Akses ditolak. Anda tidak memiliki hak akses (role) untuk tindakan ini.'
    }

    // 3. Handle 419 Page Expired / CSRF Token Mismatch (Laravel / Spring)
    else if (status === 419) {
      error.customMessage = 'Sesi keamanan formulir kadaluarsa. Silakan muat ulang halaman.'
    }

    // 4. Handle 422 Unprocessable Entity (Form Validation Error)
    else if (status === 422) {
      error.customMessage = serverMessage || 'Terdapat kesalahan pada isian formulir. Silakan periksa kembali.'
    }

    // 5. Handle 429 Too Many Requests (Rate Limiter / Anti-DDoS)
    else if (status === 429) {
      error.customMessage = serverMessage || 'Terlalu banyak permintaan dalam waktu singkat. Silakan tunggu beberapa saat.'
    }

    // 6. Handle 500+ Internal Server Error
    else if (status && status >= 500) {
      error.customMessage = 'Terjadi kendala pada server backend pusat. Silakan coba beberapa saat lagi.'
    }

    // 7. Handle Network Offline / Timeout
    else if (!response) {
      if (error?.code === 'ECONNABORTED' || error?.message?.includes('timeout')) {
        error.customMessage = 'Permintaan waktu habis (timeout). Server membutuhkan waktu lebih lama untuk merespons.'
      } else {
        error.customMessage = 'Koneksi ke server backend terputus atau offline. Silakan periksa jaringan internet Anda.'
      }
    } else {
      error.customMessage = serverMessage || 'Terjadi kendala pada sistem. Silakan coba kembali.'
    }

    return Promise.reject(error)
  }
)

export default api
