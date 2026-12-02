import { Router } from 'express'
import authRoutes from './authRoutes.js'
import bukuIndukRoutes from './bukuIndukRoutes.js'

const router = Router()

// Prefix v1 API
router.use('/auth', authRoutes)
router.use('/buku-induk', bukuIndukRoutes)

export default router
