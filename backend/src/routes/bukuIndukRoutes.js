import { Router } from 'express'
import * as santriController from '../controllers/santriController.js'
import * as masterController from '../controllers/masterController.js'
import { authenticate, authorizeRole } from '../middlewares/authMiddleware.js'

const router = Router()

// Seluruh endpoint Modul Buku Induk dilindungi oleh autentikasi Bearer Token
router.use(authenticate)

// -------------------------------------------------------------
// 1. STATISTIK & AKTIVITAS DASHBOARD
// -------------------------------------------------------------
router.get('/stats', santriController.getDashboardStats)
router.get('/activities', santriController.getRecentActivities)

// -------------------------------------------------------------
// 2. DATA POKOK SANTRI
// -------------------------------------------------------------
router.get('/santri', santriController.getSantriList)
router.post('/santri/assign-kelas', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), santriController.assignKelas)
router.post('/santri/assign-kelompok', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), santriController.assignKelompok)
router.get('/santri/:id', santriController.getSantriDetail)
router.post('/santri', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), santriController.createSantri)
router.put('/santri/:id', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), santriController.updateSantri)
router.delete('/santri/:id', authorizeRole('SUPERADMIN', 'ADMIN'), santriController.deleteSantri)

// -------------------------------------------------------------
// 3. MUTASI & RIWAYAT STATUS SANTRI
// -------------------------------------------------------------
router.get('/mutasi', santriController.getMutasiList)
router.post('/mutasi', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), santriController.recordMutasi)
router.put('/mutasi/:id', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), santriController.updateMutasi)
router.delete('/mutasi/:id', authorizeRole('SUPERADMIN', 'ADMIN'), santriController.deleteMutasi)

router.get('/riwayat-status', santriController.getRiwayatStatus)
router.post('/riwayat-status', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), santriController.createRiwayatStatus)
router.delete('/riwayat-status/:id', authorizeRole('SUPERADMIN', 'ADMIN'), santriController.deleteRiwayatStatus)

// -------------------------------------------------------------
// 4. MASTER TAHUN AJARAN
// -------------------------------------------------------------
router.get('/master/tahun-ajaran', masterController.getTahunAjaran)
router.post('/master/tahun-ajaran', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.createTahunAjaran)
router.put('/master/tahun-ajaran/:id', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.updateTahunAjaran)
router.delete('/master/tahun-ajaran/:id', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.deleteTahunAjaran)

// -------------------------------------------------------------
// 5. MASTER KAMAR ASRAMA
// -------------------------------------------------------------
router.get('/master/kamar', masterController.getKamar)
router.post('/master/kamar', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), masterController.createKamar)
router.put('/master/kamar/:id', authorizeRole('SUPERADMIN', 'ADMIN', 'OPERATOR_BUKU_INDUK'), masterController.updateKamar)
router.delete('/master/kamar/:id', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.deleteKamar)

// -------------------------------------------------------------
// 6. MASTER DEWAN GURU (89 Asatidz)
// -------------------------------------------------------------
router.get('/master/guru', masterController.getGuru)
router.post('/master/guru', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.createGuru)
router.put('/master/guru/:id', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.updateGuru)
router.delete('/master/guru/:id', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.deleteGuru)

// -------------------------------------------------------------
// 7. MASTER USER ADMIN
// -------------------------------------------------------------
router.get('/master/user', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.getUsers)
router.post('/master/user', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.createUser)
router.put('/master/user/:id', authorizeRole('SUPERADMIN', 'ADMIN'), masterController.updateUser)
router.delete('/master/user/:id', authorizeRole('SUPERADMIN'), masterController.deleteUser)

export default router
