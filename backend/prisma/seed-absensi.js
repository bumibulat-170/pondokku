import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { PrismaClient } from '@prisma/client'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const prisma = new PrismaClient()

async function main() {
  const dataPath = path.resolve(__dirname, 'data/absensi-excel-2025-2026.json')
  const payload = JSON.parse(fs.readFileSync(dataPath, 'utf8'))

  console.log('=== Reset Data Dummy Absensi & Impor Data Asli dari Excel PRA_MADIN_25-26_new.xlsx ===')

  // 1. Bersihkan seluruh data dummy/referensi non-Excel di tabel Modul Absensi
  await prisma.absensiMadinDetail.deleteMany()
  await prisma.absensiMadinSession.deleteMany()
  await prisma.absensiNgajiDetail.deleteMany()
  await prisma.absensiNgajiSession.deleteMany()
  await prisma.absensiSholatLog.deleteMany()
  await prisma.absensiPerizinan.deleteMany()
  await prisma.absensiJadwalPelajaran.deleteMany()
  await prisma.absensiJadwalNgaji.deleteMany()
  await prisma.absensiJadwalSholat.deleteMany()
  await prisma.absensiKelompokBelajar.deleteMany()
  await prisma.absensiKelasMadin.deleteMany()
  await prisma.absensiMapel.deleteMany()

  // 2. Masukkan HANYA data asli hasil analisa Excel (Mapel, Kelas Madin, Jadwal Pelajaran 468 slot)
  const resMapel = await prisma.absensiMapel.createMany({
    data: payload.masterMapel,
  })
  const resKelas = await prisma.absensiKelasMadin.createMany({
    data: payload.masterKelasMadin,
  })
  const resJp = await prisma.absensiJadwalPelajaran.createMany({
    data: payload.jadwalPelajaran,
  })

  // 3. Pengaturan default aplikasi (konfigurasi sistem)
  await prisma.absensiPengaturan.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      toleransi_terlambat_menit: 15,
      waktu_buka_presensi_menit: 25,
      sanksi_alpha_berturut: 'Panggilan Wali Santri & Takzir Lalaran Nadzom',
      notifikasi_wali_santri: true,
      metode_presensi: 'QR_KTS_DAN_MANUAL',
    },
  })

  const totalSlots = payload.jadwalPelajaran.reduce((acc, j) => acc + (j.susunan_kbm?.length || 0), 0)
  console.log(`Master Mapel Madin (Excel)  : ${resMapel.count}`)
  console.log(`Master Kelas Madin (Excel)  : ${resKelas.count}`)
  console.log(`Jadwal Pelajaran (Excel)    : ${resJp.count} mapel (${totalSlots} slot KBM nyata)`)
  console.log('Kelompok Ngaji / Jadwal Ngaji / Jadwal Sholat / Perizinan / Log Scan : 0 (dikosongkan dari dummy)')
}

main()
  .catch((err) => {
    console.error('Gagal sinkronisasi data absensi asli:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
