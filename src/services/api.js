import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import router from '@/router'
import { safeGetItem } from '@/utils/storage'

// Create Axios Instance with defensive defaults
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request Interceptor: Attach Bearer Token securely
api.interceptors.request.use(
  (config) => {
    try {
      const token = safeGetItem('access_token')
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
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

// Response Interceptor: Global Error & 401 Handler
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    try {
      const { response } = error || {}

      // Handle 401 Unauthorized
      if (response && response.status === 401) {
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

      // Format clean error message
      if (!error.response) {
        error.customMessage = 'Koneksi ke server terputus atau offline. Silakan periksa jaringan internet Anda.'
      } else if (error.response.status >= 500) {
        error.customMessage = 'Terjadi gangguan pada server pusat. Silakan coba beberapa saat lagi.'
      }
    } catch (e) {
      console.warn('[API Interceptor] Error handling error:', e)
    }

    return Promise.reject(error)
  }
)

export default api
