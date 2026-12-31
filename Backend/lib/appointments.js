import appointmentModel from '../models/appointmentModel.js'
import { HttpError, text } from './http.js'
import { bookingDates, hasStarted } from './slots.js'

/** Map of doctor id -> Set("date time") for the bookable week. */
export const takenSlots = async (docId) => {
  const rows = await appointmentModel
    .find({ slotDate: { $in: bookingDates() }, cancelled: false, ...(docId && { docId }) })
    .select('docId slotDate slotTime')
    .lean()
  const map = new Map()
  for (const r of rows) {
    if (!map.has(r.docId)) map.set(r.docId, new Set())
    map.get(r.docId).add(`${r.slotDate} ${r.slotTime}`)
  }
  return map
}

export const listAppointments = async (filter) => {
  const rows = await appointmentModel.find(filter).sort({ slotDate: -1, slotTime: -1 }).limit(500).lean()
  return rows.map((a) => ({ ...a, started: hasStarted(a.slotDate, a.slotTime) }))
}

export const setStatus = async (filter, { appointmentId, status }) => {
  if (!['cancelled', 'completed'].includes(status)) throw new HttpError(400, 'Unknown status.')
  const appointment = await appointmentModel.findOne({ ...filter, _id: text(appointmentId) })
  if (!appointment) throw new HttpError(404, 'Appointment not found.')
  const started = hasStarted(appointment.slotDate, appointment.slotTime)
  if (status === 'completed' && !started) throw new HttpError(409, 'This visit has not started yet.')
  // Atomic: only a visit that is still open can change.
  const { modifiedCount } = await appointmentModel.updateOne(
    { _id: appointment._id, cancelled: false, isCompleted: false },
    status === 'cancelled' ? { cancelled: true } : { isCompleted: true },
  )
  if (!modifiedCount) throw new HttpError(409, 'This appointment is already closed.')

}

export const summary = async (filter) => {
  const rows = await appointmentModel.find(filter).select('userId slotDate amount cancelled isCompleted').lean()
  const open = rows.filter((r) => !r.cancelled)
  const done = open.filter((r) => r.isCompleted)
  return {
    appointments: open.length,
    patients: new Set(open.map((r) => r.userId)).size,
    earnings: done.reduce((sum, r) => sum + r.amount, 0),
    week: bookingDates().map((date) => ({ date, count: open.filter((r) => r.slotDate === date).length })),
  }
}
