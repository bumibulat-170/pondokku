import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { PrismaClient } from '@prisma/client'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const prisma = new PrismaClient()

const BATCH_SIZE = 250

async function main() {
  const dataPath = path.resolve(__dirname, 'data/madin-2025-2026.json')
  const payload = JSON.parse(fs.readFileSync(dataPath, 'utf8'))

  console.log('=== Impor Data Asli Madrasah Diniyah PP. Qomaruddin (2025/2026) ===')

  const adminUsers = await prisma.user.findMany({
    select: { username: true, nama: true, role: true },
  })
  console.log(`Akun pengguna tetap aman (${adminUsers.length}):`, adminUsers.map((u) => u.username).join(', '))

  // 1. Upsert Tahun Ajaran 2025/2026
  await prisma.tahunAjaran.updateMany({
    where: { NOT: { tahun: payload.tahunAjaran.tahun, semester: payload.tahunAjaran.semester } },
    data: { status: 'NONAKTIF' },
  })

  const tahunAjaran = await prisma.tahunAjaran.upsert({
    where: {
      tahun_semester: {
        tahun: payload.tahunAjaran.tahun,
        semester: payload.tahunAjaran.semester,
      },
    },
    update: {
      status: payload.tahunAjaran.status,
      is_psb_active: payload.tahunAjaran.is_psb_active,
    },
    create: payload.tahunAjaran,
  })
  console.log(`Tahun Ajaran aktif: ${tahunAjaran.tahun} (${tahunAjaran.semester}) [${tahunAjaran.id}]`)

  // 2. Import Dewan Guru (batch insert, idempotent)
  const guruInsertResult = await prisma.guru.createMany({
    data: payload.guru,
    skipDuplicates: true,
  })
  console.log(`Guru baru ditambahkan: ${guruInsertResult.count} (dari ${payload.guru.length} data)`)

  // 3. Import Santri in chunks (batch insert, idempotent)
  const santriRecords = payload.santri.map((s) => ({
    ...s,
    tahun_masuk_id: tahunAjaran.id,
  }))

  let insertedSantri = 0
  for (let i = 0; i < santriRecords.length; i += BATCH_SIZE) {
    const chunk = santriRecords.slice(i, i + BATCH_SIZE)
    const res = await prisma.santri.createMany({
      data: chunk,
      skipDuplicates: true,
    })
    insertedSantri += res.count
  }
  console.log(`Santri baru ditambahkan: ${insertedSantri} (dari ${santriRecords.length} data)`)

  // 4. Verifikasi akhir langsung dari Neon PostgreSQL
  const [totalUsers, totalTahun, totalGuru, totalSantri, totalPa, totalPi, perKelas] = await Promise.all([
    prisma.user.count(),
    prisma.tahunAjaran.count(),
    prisma.guru.count(),
    prisma.santri.count(),
    prisma.santri.count({ where: { jenis_kelamin: 'L' } }),
    prisma.santri.count({ where: { jenis_kelamin: 'P' } }),
    prisma.santri.groupBy({
      by: ['kelas_madin_nama'],
      _count: { _all: true },
      orderBy: { kelas_madin_nama: 'asc' },
    }),
  ])

  console.log('\n=== Ringkasan Database Neon Setelah Impor ===')
  console.log(`Users        : ${totalUsers}`)
  console.log(`Tahun Ajaran : ${totalTahun}`)
  console.log(`Dewan Guru   : ${totalGuru}`)
  console.log(`Total Santri : ${totalSantri} (Putra: ${totalPa}, Putri: ${totalPi})`)
  console.log(`Jumlah Rombel: ${perKelas.length} kelas Sifir`)
}

main()
  .catch((err) => {
    console.error('Gagal mengimpor data:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
