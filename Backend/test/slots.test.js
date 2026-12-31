import test from 'node:test'
import assert from 'node:assert/strict'
import { bookingDates, buildDays, hasStarted, isBookable, nextSlot } from '../lib/slots.js'

process.env.CLINIC_TIMEZONE = 'Asia/Kolkata'
const at = (iso) => new Date(`${iso}+05:30`)

test('dates follow the clinic clock and roll over the year', () => {
  const dates = bookingDates(at('2026-12-29T00:10:00'))
  assert.equal(dates[0], '2026-12-29')
  assert.equal(dates[6], '2027-01-04')
})

test('same-day slots need 30 minutes of notice', () => {
  const now = at('2027-01-01T12:00:00')
  assert.equal(isBookable('2027-01-01', '12:30', now), false)
  assert.equal(isBookable('2027-01-01', '13:00', now), true)
})

test('late evening leaves no slots today', () => {
  for (const t of ['20:10', '23:45']) {
    const now = at(`2027-01-01T${t}:00`)
    assert.equal(buildDays(new Set(), now)[0].slots.length, 0)
    assert.deepEqual(nextSlot(new Set(), now), { date: '2027-01-02', time: '10:00' })
  }
})

test('rejects off-grid, closed and out-of-range times', () => {
  const now = at('2027-01-01T08:00:00')
  for (const [d, t] of [['2027-01-01', '10:15'], ['2027-01-01', '21:00'], ['2027-01-08', '10:00'], ['2026-12-31', '10:00']]) {
    assert.equal(isBookable(d, t, now), false)
  }
})

test('taken slots are skipped', () => {
  const now = at('2027-01-01T08:00:00')
  assert.equal(nextSlot(new Set(['2027-01-01 10:00']), now).time, '10:30')
  assert.equal(hasStarted('2027-01-01', '08:00', now), true)
  assert.equal(hasStarted('2027-01-01', '08:30', now), false)
})
