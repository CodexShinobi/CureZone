import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  image: { type: String, default: '' },
  address: { line1: { type: String, default: '' }, line2: { type: String, default: '' } },
  gender: { type: String, default: '' },
  dob: { type: String, default: '' },
  phone: { type: String, default: '' },
})

export default mongoose.models.user || mongoose.model('user', userSchema)
