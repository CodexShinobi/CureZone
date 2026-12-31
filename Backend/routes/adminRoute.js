import express from 'express'
import * as admin from '../controllers/adminController.js'
import { requireDB } from '../config/mongodb.js'
import { requireRole } from '../middlewares/auth.js'
import { loginLimit } from '../middlewares/limits.js'
import upload from '../middlewares/upload.js'

const router = express.Router()

router.post('/login', loginLimit, admin.loginAdmin)

router.use(requireRole('admin'), requireDB)
router.get('/dashboard', admin.dashboard)
router.get('/all-doctors', admin.allDoctors)
router.post('/add-doctor', upload.single('image'), admin.addDoctor)
router.post('/change-availability', admin.changeAvailability)
router.get('/appointments', admin.appointments)
router.post('/appointment-status', admin.appointmentStatus)
router.get('/messages', admin.messages)

export default router
