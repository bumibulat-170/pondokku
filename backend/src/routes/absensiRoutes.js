import { Router } from 'express'
import * as absensiController from '../controllers/absensiController.js'
import { authenticate, authorizeRole } from '../middlewares/authMiddleware.js'

const router = Router()

// Seluruh endpoint Modul Absensi dilindungi autentikasi JWT Bearer
router.use(authenticate)

const ABSENSI_ALL = [
  'ADMIN',
  'PENGURUS_ABSENSI',
  'KEPALA_MADIN',
  'GURU_MADIN',
  'USTADZ_NGAJI',
  'PETUGAS_SHOLAT',
]
const ABSENSI_ADMIN = ['ADMIN', 'PENGURUS_ABSENSI', 'KEPALA_MADIN']

// 1. Dashboard Summary
router.get('/dashboard', authorizeRole(...ABSENSI_ALL), absensiController.getDashboardSummary)

// 2. Operasional Presensi (Madin, Sholat QR, Ngaji)
router.get('/madin/sheet', authorizeRole(...ABSENSI_ALL), absensiController.getAbsenMadinSheet)
router.post('/madin/sheet', authorizeRole(...ABSENSI_ALL), absensiController.saveAbsenMadinSheet)

router.get('/sholat/session', authorizeRole(...ABSENSI_ALL), absensiController.getAbsenSholatSession)
router.post('/sholat/scan', authorizeRole(...ABSENSI_ALL), absensiController.scanQrKtsSholat)
router.post('/sholat/manual', authorizeRole(...ABSENSI_ALL), absensiController.updateStatusSholatManual)

router.get('/ngaji/sheet', authorizeRole(...ABSENSI_ALL), absensiController.getAbsenNgajiSheet)
router.post('/ngaji/sheet', authorizeRole(...ABSENSI_ALL), absensiController.saveAbsenNgajiSheet)

// 3. Master Data Absensi (Mapel, Kelas Madin, Kelompok Belajar)
router.get('/master/mapel', authorizeRole(...ABSENSI_ALL), absensiController.getMasterMapel)
router.post('/master/mapel', authorizeRole(...ABSENSI_ADMIN), absensiController.saveMasterMapel)
router.delete('/master/mapel/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deleteMasterMapel)

router.get('/master/kelas', authorizeRole(...ABSENSI_ALL), absensiController.getMasterKelasMadin)
router.post('/master/kelas', authorizeRole(...ABSENSI_ADMIN), absensiController.saveMasterKelasMadin)
router.delete('/master/kelas/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deleteMasterKelasMadin)

router.get('/master/kelompok', authorizeRole(...ABSENSI_ALL), absensiController.getMasterKelompokBelajar)
router.post('/master/kelompok', authorizeRole(...ABSENSI_ADMIN), absensiController.saveMasterKelompokBelajar)
router.delete('/master/kelompok/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deleteMasterKelompokBelajar)

// 4. Master Jadwal (Pelajaran Madin, Ngaji, Sholat)
router.get('/jadwal/pelajaran', authorizeRole(...ABSENSI_ALL), absensiController.getJadwalPelajaran)
router.post('/jadwal/pelajaran', authorizeRole(...ABSENSI_ADMIN), absensiController.saveJadwalPelajaran)
router.delete('/jadwal/pelajaran/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deleteJadwalPelajaran)

router.get('/jadwal/ngaji', authorizeRole(...ABSENSI_ALL), absensiController.getJadwalNgaji)
router.post('/jadwal/ngaji', authorizeRole(...ABSENSI_ADMIN), absensiController.saveJadwalNgaji)
router.delete('/jadwal/ngaji/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deleteJadwalNgaji)

router.get('/jadwal/sholat', authorizeRole(...ABSENSI_ALL), absensiController.getJadwalSholat)
router.post('/jadwal/sholat', authorizeRole(...ABSENSI_ADMIN), absensiController.saveJadwalSholat)
router.delete('/jadwal/sholat/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deleteJadwalSholat)

// 5. Perizinan Santri
router.get('/perizinan', authorizeRole(...ABSENSI_ALL), absensiController.getPerizinanSantri)
router.post('/perizinan', authorizeRole(...ABSENSI_ADMIN), absensiController.createPerizinan)
router.put('/perizinan/:id/status', authorizeRole(...ABSENSI_ADMIN), absensiController.updateStatusPerizinan)
router.put('/perizinan/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.updatePerizinan)
router.delete('/perizinan/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deletePerizinan)

// 6. Rekapitulasi & Pengaturan
router.get('/rekapitulasi', authorizeRole(...ABSENSI_ALL), absensiController.getRekapitulasiKehadiran)

router.get('/pengaturan', authorizeRole(...ABSENSI_ALL), absensiController.getPengaturan)
router.put('/pengaturan', authorizeRole(...ABSENSI_ADMIN), absensiController.savePengaturan)

// 7. Manajemen User Presensi
router.get('/users', authorizeRole(...ABSENSI_ADMIN), absensiController.getUsersAbsensi)
router.post('/users', authorizeRole(...ABSENSI_ADMIN), absensiController.saveUserAbsensi)
router.post('/users/:id/reset-password', authorizeRole(...ABSENSI_ADMIN), absensiController.resetUserPassword)
router.delete('/users/:id', authorizeRole(...ABSENSI_ADMIN), absensiController.deleteUserAbsensi)

export default router
