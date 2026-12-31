import mongoose from 'mongoose'

const appointmentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  docId: { type: String, required: true },
  slotDate: { type: String, required: true }, // YYYY-MM-DD, clinic time
  slotTime: { type: String, required: true }, // HH:mm, clinic time
  // Snapshots, so past visits stay accurate when a profile changes.
  userData: { name: String, email: String, phone: String, image: String, dob: String },
  docData: { name: String, image: String, speciality: String, address: { line1: String, line2: String } },
  reason: { type: String, default: '' },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now },
  cancelled: { type: Boolean, default: false },
  isCompleted: { type: Boolean, default: false },
})

// The database itself refuses two live bookings for one slot, even if requests race.
const live = { unique: true, partialFilterExpression: { cancelled: false } }
appointmentSchema.index({ docId: 1, slotDate: 1, slotTime: 1 }, live)
appointmentSchema.index({ userId: 1, slotDate: 1, slotTime: 1 }, live)

export default mongoose.models.appointment || mongoose.model('appointment', appointmentSchema)
