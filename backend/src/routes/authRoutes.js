import { Router } from 'express'
import * as authController from '../controllers/authController.js'
import { authenticate } from '../middlewares/authMiddleware.js'

const router = Router()

// Public Auth Endpoints
router.post('/login', authController.login)
router.post('/refresh', authController.refreshToken)

// Protected Auth Endpoints
router.get('/me', authenticate, authController.getMe)
router.post('/logout', authenticate, authController.logout)

export default router
