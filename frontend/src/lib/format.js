// Slots are plain clinic-time strings, so format them without shifting time zones.
const day = (date, options) => new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))

export const money = (n) => `$${Number(n).toLocaleString('en-US')}`
export const weekday = (date) => day(date, { weekday: 'short' })
export const shortDate = (date) => day(date, { month: 'short', day: 'numeric' })
export const longDate = (date) => day(date, { weekday: 'long', month: 'long', day: 'numeric' })
export const time = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
export const slotLabel = ({ date, time: t }) => `${weekday(date)} ${shortDate(date)}, ${time(t)}`
export const years = (n) => `${n} ${Number(n) === 1 ? 'year' : 'years'}`

export const downloadCalendar = (visit) => {
  const start = `${visit.slotDate.replaceAll('-', '')}T${visit.slotTime.replace(':', '')}00`
  const [h, m] = visit.slotTime.split(':').map(Number)
  const end = h * 60 + m + 30
  const pad = (n) => String(n).padStart(2, '0')
  const clean = (s) => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CureZone//EN', 'BEGIN:VEVENT',
    `UID:${visit._id}@curezone`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${start}`,
    `DTEND:${start.slice(0, 9)}${pad(Math.floor(end / 60))}${pad(end % 60)}00`,
    `SUMMARY:${clean(`Appointment with ${visit.docData.name}`)}`,
    `LOCATION:${clean([visit.docData.address?.line1, visit.docData.address?.line2].filter(Boolean).join(', '))}`,
    'END:VEVENT', 'END:VCALENDAR',
  ]
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }))
  Object.assign(document.createElement('a'), { href: url, download: 'curezone-appointment.ics' }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
