import bcrypt from 'bcryptjs'
import doctorModel from '../models/doctorModel.js'
import sampleDoctors from '../data/sampleDoctors.js'
import { isConnected } from '../config/mongodb.js'
import { signToken } from '../middlewares/auth.js'
import { HttpError, parseAddress, text } from '../lib/http.js'
import { buildDays, nextSlot } from '../lib/slots.js'
import { listAppointments, setStatus, summary, takenSlots } from '../lib/appointments.js'

// Without a database the site stays browsable with the sample doctors, flagged as a preview.
export const doctorList = async (req, res) => {
  const preview = !(await isConnected())
  const [doctors, taken] = preview
    ? [sampleDoctors, new Map()]
    : await Promise.all([doctorModel.find().select('-email').lean(), takenSlots()])
  res.json({
    success: true,
    preview,
    doctors: doctors.map((d) => ({ ...d, nextSlot: d.available ? nextSlot(taken.get(String(d._id))) : null })),
  })
}

export const doctorSlots = async (req, res) => {
  const { id } = req.params
  if (!(await isConnected())) return res.json({ success: true, days: buildDays() })
  res.json({ success: true, days: buildDays((await takenSlots(id)).get(id)) })
}

export const loginDoctor = async (req, res) => {
  const doctor = await doctorModel.findOne({ email: text(req.body?.email).toLowerCase() }).select('+password')
  if (!doctor || !(await bcrypt.compare(text(req.body?.password, 72), doctor.password))) {
    throw new HttpError(401, 'Email or password is incorrect.')
  }
  res.json({ success: true, token: signToken('doctor', doctor._id) })
}

export const appointments = async (req, res) => {
  res.json({ success: true, appointments: await listAppointments({ docId: req.auth.id }) })
}

export const appointmentStatus = async (req, res) => {
  await setStatus({ docId: req.auth.id }, req.body || {})
  res.json({ success: true, message: 'Appointment updated' })
}

export const dashboard = async (req, res) => {
  res.json({ success: true, stats: await summary({ docId: req.auth.id }) })
}

export const profile = async (req, res) => {
  const doctor = await doctorModel.findById(req.auth.id).lean()
  if (!doctor) throw new HttpError(404, 'Doctor not found.')
  res.json({ success: true, doctor })
}

export const updateProfile = async (req, res) => {
  const { fees, about, available, address } = req.body || {}
  const update = { fees: Number(fees), about: text(about, 2000), available: available === true, address: parseAddress(address) }
  if (!update.about || !(update.fees >= 0)) throw new HttpError(400, 'Add a fee and a short description.')
  await doctorModel.updateOne({ _id: req.auth.id }, update, { runValidators: true })
  res.json({ success: true, message: 'Profile saved' })
}
