const DAYS = 7
const OPEN = 10 * 60
const LAST = 20 * 60 + 30
const STEP = 30
const LEAD = 30 // minutes of notice needed for a same-day visit

const zone = () => process.env.CLINIC_TIMEZONE || 'Asia/Kolkata'
const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const TIMES = Array.from({ length: (LAST - OPEN) / STEP + 1 }, (_, i) => toTime(OPEN + i * STEP))

export const clinicNow = (now = new Date()) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: zone(), hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(now).map(({ type, value }) => [type, value]),
  )
  return { date: `${p.year}-${p.month}-${p.day}`, minutes: Number(p.hour) * 60 + Number(p.minute) }
}

const addDays = (date, n) => {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export const bookingDates = (now) => {
  const today = clinicNow(now).date
  return Array.from({ length: DAYS }, (_, i) => addDays(today, i))
}

const timesFor = (date, clock) =>
  date === clock.date ? TIMES.filter((t) => t > toTime(clock.minutes + LEAD) && clock.minutes + LEAD < 1440) : TIMES

/** `taken` is a Set of "date time" strings. */
export const buildDays = (taken = new Set(), now) => {
  const clock = clinicNow(now)
  return bookingDates(now).map((date) => ({
    date,
    slots: timesFor(date, clock).map((time) => ({ time, free: !taken.has(`${date} ${time}`) })),
  }))
}

export const nextSlot = (taken, now) => {
  for (const { date, slots } of buildDays(taken, now)) {
    const open = slots.find((s) => s.free)
    if (open) return { date, time: open.time }
  }
  return null
}

export const isBookable = (date, time, now) =>
  bookingDates(now).includes(date) && timesFor(date, clinicNow(now)).includes(time)

export const hasStarted = (date, time, now) => {
  const clock = clinicNow(now)
  return date < clock.date || (date === clock.date && time <= toTime(clock.minutes))
}
