import express from 'express'
import validator from 'validator'
import messageModel from '../models/messageModel.js'
import { requireDB } from '../config/mongodb.js'
import { messageLimit } from '../middlewares/limits.js'
import { HttpError, text } from '../lib/http.js'

const router = express.Router()

router.post('/', messageLimit, requireDB, async (req, res) => {
  const name = text(req.body?.name, 80)
  const email = text(req.body?.email)
  const message = text(req.body?.message, 3000)
  if (!name || !message) throw new HttpError(400, 'Add your name and a message.')
  if (!validator.isEmail(email)) throw new HttpError(400, 'Enter a valid email.')
  await messageModel.create({ name, email, message })
  res.status(201).json({ success: true, message: 'Message sent' })
})

export default router
