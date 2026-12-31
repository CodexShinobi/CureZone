import express from 'express'
import * as doctor from '../controllers/doctorController.js'
import { requireDB } from '../config/mongodb.js'
import { requireRole } from '../middlewares/auth.js'
import { loginLimit } from '../middlewares/limits.js'

const router = express.Router()

router.get('/list', doctor.doctorList)
router.get('/:id/slots', doctor.doctorSlots)
router.post('/login', loginLimit, requireDB, doctor.loginDoctor)

router.use(requireRole('doctor'), requireDB)
router.get('/dashboard', doctor.dashboard)
router.get('/appointments', doctor.appointments)
router.post('/appointment-status', doctor.appointmentStatus)
router.get('/profile', doctor.profile)
router.post('/update-profile', doctor.updateProfile)

export default router
