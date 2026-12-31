import mongoose from 'mongoose'
import { SPECIALITIES } from '../lib/specialities.js'

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  image: { type: String, required: true },
  speciality: { type: String, required: true, enum: SPECIALITIES },
  degree: { type: String, required: true },
  experience: { type: Number, required: true, min: 0, max: 70 },
  about: { type: String, required: true },
  available: { type: Boolean, default: true },
  fees: { type: Number, required: true, min: 0 },
  address: { line1: { type: String, default: '' }, line2: { type: String, default: '' } },
  date: { type: Date, default: Date.now },
})

export default mongoose.models.doctor || mongoose.model('doctor', doctorSchema)
