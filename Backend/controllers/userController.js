import validator from 'validator'
import bcrypt from 'bcryptjs'
import userModel from '../models/userModel.js'
import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appointmentModel.js'
import { uploadImage } from '../config/cloudinary.js'
import { signToken } from '../middlewares/auth.js'
import { HttpError, parseAddress, text } from '../lib/http.js'
import { clinicNow, isBookable } from '../lib/slots.js'
import { listAppointments, setStatus } from '../lib/appointments.js'

const isDuplicate = (error) => error?.code === 11000

export const registerUser = async (req, res) => {
  const name = text(req.body?.name, 80)
  const email = text(req.body?.email).toLowerCase()
  const password = text(req.body?.password, 72)
  if (!name) throw new HttpError(400, 'Enter your name.')
  if (!validator.isEmail(email)) throw new HttpError(400, 'Enter a valid email.')
  if (password.length < 8) throw new HttpError(400, 'Use a password with at least 8 characters.')
  try {
    const user = await userModel.create({ name, email, password: await bcrypt.hash(password, 10) })
    res.status(201).json({ success: true, token: signToken('user', user._id) })
  } catch (error) {
    if (isDuplicate(error)) throw new HttpError(409, 'An account with this email already exists. Log in instead.')
    throw error
  }
}

export const loginUser = async (req, res) => {
  const user = await userModel.findOne({ email: text(req.body?.email).toLowerCase() }).select('+password')
  if (!user || !(await bcrypt.compare(text(req.body?.password, 72), user.password))) {
    throw new HttpError(401, 'Email or password is incorrect.')
  }
  res.json({ success: true, token: signToken('user', user._id) })
}

export const getProfile = async (req, res) => {
  const user = await userModel.findById(req.auth.id).lean()
  if (!user) throw new HttpError(401, 'Log in to continue.', 'AUTH')
  res.json({ success: true, user })
}

export const updateProfile = async (req, res) => {
  const body = req.body || {}
  const update = {
    name: text(body.name, 80),
    phone: text(body.phone, 20),
    dob: text(body.dob, 10),
    gender: text(body.gender, 20),
    address: parseAddress(body.address),
  }
  if (!update.name) throw new HttpError(400, 'Enter your name.')
  if (update.phone && !/^\+?[\d\s()-]{7,20}$/.test(update.phone)) throw new HttpError(400, 'Enter a valid phone number.')
  if (update.dob && (!validator.isDate(update.dob, { format: 'YYYY-MM-DD', strictMode: true }) || update.dob > clinicNow().date)) {
    throw new HttpError(400, 'Enter a valid date of birth.')
  }
  if (req.file) update.image = await uploadImage(req.file.buffer)
  const user = await userModel.findByIdAndUpdate(req.auth.id, update, { new: true }).lean()
  if (!user) throw new HttpError(401, 'Log in to continue.', 'AUTH')
  res.json({ success: true, user, message: 'Profile saved' })
}

export const bookAppointment = async (req, res) => {
  const docId = text(req.body?.docId)
  const slotDate = text(req.body?.slotDate)
  const slotTime = text(req.body?.slotTime)
  if (!isBookable(slotDate, slotTime)) throw new HttpError(400, 'That time can no longer be booked. Pick another one.')

  const [doctor, user] = await Promise.all([doctorModel.findById(docId).lean(), userModel.findById(req.auth.id).lean()])
  if (!user) throw new HttpError(401, 'Log in to continue.', 'AUTH')
  if (!doctor) throw new HttpError(404, 'Doctor not found.')
  if (!doctor.available) throw new HttpError(409, 'This doctor is not taking bookings right now.')

  try {
    await appointmentModel.create({
      userId: req.auth.id,
      docId,
      slotDate,
      slotTime,
      reason: text(req.body?.reason, 500),
      userData: { name: user.name, email: user.email, phone: user.phone, image: user.image, dob: user.dob },
      docData: { name: doctor.name, image: doctor.image, speciality: doctor.speciality, address: doctor.address },
      amount: doctor.fees,
    })
  } catch (error) {
    if (!isDuplicate(error)) throw error
    throw new HttpError(409, error.keyPattern?.userId
      ? 'You already have an appointment at this time.'
      : 'Someone just booked that time. Pick another one.')
  }
  res.status(201).json({ success: true, message: 'Appointment booked' })
}

export const appointments = async (req, res) => {
  res.json({ success: true, appointments: await listAppointments({ userId: req.auth.id }) })
}

export const cancelAppointment = async (req, res) => {
  const filter = { userId: req.auth.id }
  const _id = text(req.body?.appointmentId)
  const [visit] = await listAppointments({ ...filter, _id })
  if (visit?.started) throw new HttpError(409, 'This visit has already started, so it cannot be cancelled.')
  await setStatus(filter, { appointmentId: _id, status: 'cancelled' })
  res.json({ success: true, message: 'Appointment cancelled' })
}
