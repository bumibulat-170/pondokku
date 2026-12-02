import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import routes from './routes/index.js'
import { errorHandler } from './middlewares/errorMiddleware.js'
import { ApiError } from './utils/apiError.js'

const app = express()

// 1. Security & Headers Middleware (Panduan Cloudflare Security-Audit)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
)

// 2. CORS Policy (Menghubungkan Frontend Vue 3)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

const isLocalDevOrigin = (origin) =>
  process.env.NODE_ENV !== 'production' &&
  /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)

const corsOptions = {
  origin: (origin, callback) => {
    // Izinkan request tanpa origin (curl, postman, mobile) atau domain terdaftar / localhost dev
    if (!origin || allowedOrigins.includes(origin) || isLocalDevOrigin(origin)) {
      callback(null, true)
    } else {
      callback(new ApiError(403, `CORS Blocked: Domain ${origin} tidak diizinkan mengakses backend ini.`))
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With', 'X-XSRF-TOKEN'],
}

app.use(cors(corsOptions))
app.options('*', cors(corsOptions))

// 3. Logger & Body Parsers
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// 4. Health Check Endpoint (Berguna untuk monitoring Firebase / Cloud Run)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    code: 200,
    message: 'Backend Sistem Informasi Pondok Pesantren Qomaruddin berjalan normal.',
    timestamp: new Date().toISOString(),
  })
})

// 5. Mount API Routes
app.use('/api/v1', routes)

// 6. Tangani 404 Route Not Found
app.use((req, res, next) => {
  next(new ApiError(404, `Endpoint [${req.method}] ${req.originalUrl} tidak ditemukan di server ini.`))
})

// 7. Global Centralized Error Handler
app.use(errorHandler)

export default app
