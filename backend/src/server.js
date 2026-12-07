import 'dotenv/config'
import app from './app.js'
import { warmupDatabase } from './config/database.js'

const PORT = process.env.PORT || 8000

app.listen(PORT, () => {
  warmupDatabase()
  console.log(`
  ==============================================================
  🚀 BACKEND SISTEM INFORMASI PONDOK PESANTREN QOMARUDDIN
  --------------------------------------------------------------
  🌍 Server berjalan di : http://localhost:${PORT}
  📡 Health Check       : http://localhost:${PORT}/health
  📖 API Buku Induk     : http://localhost:${PORT}/api/v1/buku-induk
  🔑 API Auth           : http://localhost:${PORT}/api/v1/auth
  --------------------------------------------------------------
  Mode: ${process.env.NODE_ENV || 'development'}
  Database: PostgreSQL (Prisma ORM)
  ==============================================================
  `)
})
