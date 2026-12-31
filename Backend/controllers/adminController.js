import { createHash, timingSafeEqual } from 'node:crypto'
import validator from 'validator'
import bcrypt from 'bcryptjs'
import doctorModel from '../models/doctorModel.js'
import userModel from '../models/userModel.js'
import messageModel from '../models/messageModel.js'
import { uploadImage } from '../config/cloudinary.js'
import { signToken } from '../middlewares/auth.js'
import { HttpError, parseAddress, text } from '../lib/http.js'
import { listAppointments, setStatus, summary } from '../lib/appointments.js'
import { SPECIALITIES } from '../lib/specialities.js'

const same = (a, b) => {
  const hash = (v) => createHash('sha256').update(v).digest()
  return timingSafeEqual(hash(a), hash(b))
}

export const loginAdmin = (req, res) => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  const ok = ADMIN_EMAIL && ADMIN_PASSWORD &&
    same(text(req.body?.email), ADMIN_EMAIL) & same(text(req.body?.password), ADMIN_PASSWORD)
  if (!ok) throw new HttpError(401, 'Email or password is incorrect.')
  res.json({ success: true, token: signToken('admin', 'admin') })
}

export const addDoctor = async (req, res) => {
  const body = req.body || {}
  const doctor = {
    name: text(body.name, 80),
    email: text(body.email).toLowerCase(),
    speciality: text(body.speciality),
    degree: text(body.degree, 80),
    about: text(body.about, 2000),
    experience: Number(body.experience),
    fees: Number(body.fees),
    address: parseAddress(body.address),
  }
  const password = text(body.password, 72)
  if (!doctor.name || !doctor.degree || !doctor.about || !doctor.address.line1 || !body.fees) {
    throw new HttpError(400, 'Fill in every field.')
  }
  if (!validator.isEmail(doctor.email)) throw new HttpError(400, 'Enter a valid email.')
  if (!SPECIALITIES.includes(doctor.speciality)) throw new HttpError(400, 'Choose a speciality from the list.')
  if (password.length < 8) throw new HttpError(400, 'Use a password with at least 8 characters.')
  if (!req.file) throw new HttpError(400, 'Add a photo of the doctor.')
  if (await doctorModel.exists({ email: doctor.email })) throw new HttpError(409, 'A doctor with this email already exists.')

  await new doctorModel({ ...doctor, image: 'pending', password: 'pending' }).validate()
  await doctorModel.create({
    ...doctor,
    password: await bcrypt.hash(password, 10),
    image: await uploadImage(req.file.buffer),
  })
  res.status(201).json({ success: true, message: 'Doctor added' })
}

export const allDoctors = async (req, res) => {
  res.json({ success: true, doctors: await doctorModel.find().sort({ name: 1 }).lean() })
}

export const changeAvailability = async (req, res) => {
  const doctor = await doctorModel.findByIdAndUpdate(text(req.body?.docId), [{ $set: { available: { $not: '$available' } } }], { new: true })
  if (!doctor) throw new HttpError(404, 'Doctor not found.')
  res.json({ success: true, available: doctor.available })
}

export const appointments = async (req, res) => {
  res.json({ success: true, appointments: await listAppointments({}) })
}

export const appointmentStatus = async (req, res) => {
  await setStatus({}, req.body || {})
  res.json({ success: true, message: 'Appointment updated' })
}

export const dashboard = async (req, res) => {
  const [stats, doctors, patients] = await Promise.all([
    summary({}), doctorModel.countDocuments(), userModel.countDocuments(),
  ])
  res.json({ success: true, stats: { ...stats, doctors, patients } })
}

export const messages = async (req, res) => {
  res.json({ success: true, messages: await messageModel.find().sort({ date: -1 }).limit(200).lean() })
}
