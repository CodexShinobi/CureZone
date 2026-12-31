import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { MongoMemoryServer } from 'mongodb-memory-server'

Object.assign(process.env, { NODE_ENV: 'test', JWT_SECRET: 'test-secret', ADMIN_EMAIL: 'a@example.com', ADMIN_PASSWORD: 'admin-pass' })
const { default: app } = await import('../app.js')
const { default: doctorModel } = await import('../models/doctorModel.js')
const { default: appointmentModel } = await import('../models/appointmentModel.js')
const { default: samples } = await import('../data/sampleDoctors.js')

let mongo, server, base, docs
const call = async (path, { token, body } = {}) => {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  return { status: res.status, ...(await res.json()) }
}
const register = (n) => call('/api/user/register', { body: { name: `P${n}`, email: `p${n}@example.com`, password: 'password1' } })

before(async () => {
  mongo = await MongoMemoryServer.create()
  process.env.MONGODB_URI = mongo.getUri()
  server = app.listen(0)
  base = `http://localhost:${server.address().port}`
  await call('/api/health')
  const password = await bcrypt.hash('doctor-pass', 4)
  docs = await doctorModel.insertMany(samples.slice(0, 2).map(({ _id, ...d }) => ({ ...d, email: `${_id}@example.com`, password })))
})
after(async () => {
  server?.close()
  await mongoose.disconnect()
  await mongo?.stop()
})

test('doctor list is public and hides private fields', async () => {
  const r = await call('/api/doctor/list')
  assert.equal(r.preview, false)
  assert.equal(r.doctors.length, 2)
  assert.ok(r.doctors[0].nextSlot)
  assert.equal(r.doctors[0].password, undefined)
  assert.equal(r.doctors[0].email, undefined)
})

test('login rejects operator injection and wrong passwords', async () => {
  await register('x')
  assert.equal((await call('/api/user/login', { body: { email: { $ne: null }, password: 'password1' } })).status, 401)
  assert.equal((await call('/api/user/login', { body: { email: 'px@example.com', password: 'nope' } })).status, 401)
  assert.equal((await call('/api/user/login', { body: { email: 'PX@example.com', password: 'password1' } })).status, 200)
  assert.equal((await register('x')).status, 409)
})

test('roles cannot cross over', async () => {
  const { token } = await register('role')
  assert.equal((await call('/api/admin/appointments', { token })).status, 403)
  assert.equal((await call('/api/doctor/appointments', { token })).status, 403)
  assert.equal((await call('/api/user/appointments')).status, 401)
})

test('booking, racing, cancelling and rebooking', async () => {
  const people = await Promise.all([1, 2, 3, 4, 5].map(register))
  const docId = String(docs[0]._id)
  const day = (await call(`/api/doctor/${docId}/slots`)).days[2]
  const body = { docId, slotDate: day.date, slotTime: '11:00' }

  const race = await Promise.all(people.map(({ token }) => call('/api/user/book-appointment', { token, body })))
  assert.deepEqual(race.map((r) => r.status).sort(), [201, 409, 409, 409, 409])
  const winner = people[race.findIndex((r) => r.status === 201)].token
  const other = people[race.findIndex((r) => r.status === 409)].token

  const clash = await call('/api/user/book-appointment', { token: winner, body: { ...body, docId: String(docs[1]._id) } })
  assert.match(clash.message, /already have/)

  const slots = (await call(`/api/doctor/${docId}/slots`)).days[2].slots
  assert.equal(slots.find((s) => s.time === '11:00').free, false)

  const [visit] = (await call('/api/user/appointments', { token: winner })).appointments
  assert.equal(JSON.stringify(visit).includes('password'), false)
  assert.equal((await call('/api/user/cancel-appointment', { token: other, body: { appointmentId: visit._id } })).status, 404)
  assert.equal((await call('/api/user/cancel-appointment', { token: winner, body: { appointmentId: visit._id } })).status, 200)
  assert.equal((await call('/api/user/cancel-appointment', { token: winner, body: { appointmentId: visit._id } })).status, 409)
  assert.equal((await call('/api/user/book-appointment', { token: other, body })).status, 201)
})

test('past times cannot be booked and bad ids are handled', async () => {
  const { token } = await register('past')
  assert.equal((await call('/api/user/book-appointment', { token, body: { docId: String(docs[0]._id), slotDate: '2020-01-01', slotTime: '11:00' } })).status, 400)
  assert.equal((await call('/api/user/cancel-appointment', { token, body: { appointmentId: 'nope' } })).status, 400)
})

test('doctor completes a started visit and earnings add up', async () => {
  const { token } = await call('/api/doctor/login', { body: { email: 'doc2@example.com', password: 'doctor-pass' } })
  const visit = (slotDate, slotTime) => appointmentModel.create({ userId: 'u', docId: String(docs[1]._id), slotDate, slotTime, amount: 60 })
  const [past, future] = await Promise.all([visit('2020-01-01', '11:00'), visit('2099-01-01', '11:00')])
  const done = (id) => call('/api/doctor/appointment-status', { token, body: { appointmentId: String(id), status: 'completed' } })
  assert.equal((await done(future._id)).status, 409)
  assert.equal((await done(past._id)).status, 200)
  assert.equal((await call('/api/doctor/dashboard', { token })).stats.earnings, 60)
})

test('admin toggles availability, which blocks booking', async () => {
  const { token } = await call('/api/admin/login', { body: { email: 'a@example.com', password: 'admin-pass' } })
  const docId = String(docs[1]._id)
  assert.equal((await call('/api/admin/change-availability', { token, body: { docId } })).available, false)
  const user = await register('off')
  const { days } = await call(`/api/doctor/${docId}/slots`)
  const r = await call('/api/user/book-appointment', { token: user.token, body: { docId, slotDate: days[3].date, slotTime: '12:00' } })
  assert.equal(r.status, 409)
  assert.equal((await call('/api/admin/dashboard', { token })).stats.doctors, 2)
})

test('contact messages reach the admin', async () => {
  assert.equal((await call('/api/contact', { body: { name: 'A', email: 'bad', message: 'hi' } })).status, 400)
  assert.equal((await call('/api/contact', { body: { name: 'A', email: 'a@b.co', message: 'hi' } })).status, 201)
  const { token } = await call('/api/admin/login', { body: { email: 'a@example.com', password: 'admin-pass' } })
  assert.equal((await call('/api/admin/messages', { token })).messages[0].message, 'hi')
})
