import { PrismaClient } from '@prisma/client'

// PrismaClient Singleton Pattern (tanpa log query berat yang memperlambat terminal)
const prisma = new PrismaClient({
  log: ['error', 'warn'],
})

/**
 * Menghangatkan koneksi TLS/Pooler ke Neon PostgreSQL saat server startup
 */
export const warmupDatabase = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`
    console.log('⚡ Koneksi database Neon PostgreSQL hangat & siap!')
  } catch (err) {
    console.warn('⚠️ Warmup database Neon gagal:', err.message)
  }
}

export default prisma
