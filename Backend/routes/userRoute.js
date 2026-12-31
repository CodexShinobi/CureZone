import express from 'express'
import * as user from '../controllers/userController.js'
import { requireDB } from '../config/mongodb.js'
import { requireRole } from '../middlewares/auth.js'
import { loginLimit } from '../middlewares/limits.js'
import upload from '../middlewares/upload.js'

const router = express.Router()

router.post('/register', loginLimit, requireDB, user.registerUser)
router.post('/login', loginLimit, requireDB, user.loginUser)

router.use(requireRole('user'), requireDB)
router.get('/get-profile', user.getProfile)
router.post('/update-profile', upload.single('image'), user.updateProfile)
router.post('/book-appointment', user.bookAppointment)
router.get('/appointments', user.appointments)
router.post('/cancel-appointment', user.cancelAppointment)

export default router
