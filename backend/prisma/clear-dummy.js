import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🧹 Mengosongkan seluruh data dummy dari database Neon PostgreSQL...')

  await prisma.santriRiwayatStatus.deleteMany()
  await prisma.santriMutasi.deleteMany()
  await prisma.santriPrestasi.deleteMany()
  await prisma.santriOrangTua.deleteMany()
  await prisma.santri.deleteMany()
  await prisma.kamarAsrama.deleteMany()
  await prisma.guru.deleteMany()
  await prisma.tahunAjaran.deleteMany()

  // Pertahankan hanya akun Admin IT Utama (username: 'admin') agar tetap bisa login
  const deletedUsers = await prisma.user.deleteMany({
    where: {
      username: { not: 'admin' },
    },
  })

  const remainingAdmin = await prisma.user.findUnique({
    where: { username: 'admin' },
    select: { id: true, username: true, nama: true, role: true },
  })

  console.log(`✅ Seluruh data dummy berhasil dihapus (user dummy terhapus: ${deletedUsers.count}).`)
  console.log('👤 Akun aktif yang dipertahankan untuk login:', remainingAdmin)
}

main()
  .catch((e) => {
    console.error('❌ Gagal mengosongkan data dummy:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
