// Adds the sample doctors to an empty database. Never touches existing doctors.
import 'dotenv/config'
import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from '../config/mongodb.js'
import doctorModel from '../models/doctorModel.js'
import samples from '../data/sampleDoctors.js'

await connectDB()
if (await doctorModel.countDocuments()) {
  console.log('Doctors already exist. Nothing was changed.')
} else {
  const password = process.env.SEED_DOCTOR_PASSWORD || randomBytes(12).toString('base64url')
  const hash = await bcrypt.hash(password, 10)
  await doctorModel.insertMany(samples.map(({ _id, ...d }) => ({ ...d, email: `${_id}@example.com`, password: hash })))
  console.log(`Added ${samples.length} sample doctors. Log in as doc1@example.com with password: ${password}`)
}
await mongoose.disconnect()
