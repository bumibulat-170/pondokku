import { Router } from 'express'
import authRoutes from './authRoutes.js'
import bukuIndukRoutes from './bukuIndukRoutes.js'
import absensiRoutes from './absensiRoutes.js'

const router = Router()

// Prefix v1 API
router.use('/auth', authRoutes)
router.use('/buku-induk', bukuIndukRoutes)
router.use('/absensi', absensiRoutes)

export default router
