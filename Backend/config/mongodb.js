import mongoose from 'mongoose'
import { HttpError } from '../lib/http.js'
import appointmentModel from '../models/appointmentModel.js'
import doctorModel from '../models/doctorModel.js'
import userModel from '../models/userModel.js'

const RETRY_AFTER_MS = 15_000
let pending = null
let failedAt = 0

// Reuses one connection per process, so warm serverless calls skip the handshake.
export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set')
  if (!pending) {
    if (Date.now() - failedAt < RETRY_AFTER_MS) throw new Error('Database is unreachable')
    pending = mongoose
      .connect(process.env.MONGODB_URI, { dbName: 'curezone', serverSelectionTimeoutMS: 6000 })
      // Unique indexes are what prevent double bookings, so wait for them.
      .then(() => Promise.all([appointmentModel.init(), doctorModel.init(), userModel.init()]))
      .catch((error) => {
        failedAt = Date.now()
        console.error('MongoDB:', error.message)
        throw error
      })
      .finally(() => { pending = null })
  }
  await pending
}

export const isConnected = () => connectDB().then(() => true, () => false)

export const requireDB = async (req, res, next) => {
  if (await isConnected()) return next()
  throw new HttpError(503, 'Accounts and bookings are offline right now. You can still browse doctors.', 'DB_OFFLINE')
}
