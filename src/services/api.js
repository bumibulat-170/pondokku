import axios from 'axios'
import { useAuthStore } from '@/stores/authStore'
import router from '@/router'

// Create Axios Instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

// Request Interceptor: Attach Bearer Token
api.interceptors.request.use(
  (config) => {
    // Read token from localStorage or Pinia store
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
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
    const { response } = error

    // Handle 401 Unauthorized
    if (response && response.status === 401) {
      const authStore = useAuthStore()
      authStore.logout()
      router.push({ name: 'login', query: { sessionExpired: '1' } })
    }

    return Promise.reject(error)
  }
)

export default api

