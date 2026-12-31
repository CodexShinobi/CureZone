const day = (date, options) => new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))
export const money = (n) => `$${Number(n).toLocaleString('en-US')}`
export const weekday = (d) => day(d, { weekday: 'short' })
export const shortDate = (d) => day(d, { month: 'short', day: 'numeric' })
export const fullDate = (d) => day(d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
export const time = (t) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}
export const SPECIALITIES = ['General physician', 'Gynecologist', 'Dermatologist', 'Pediatrician', 'Neurologist', 'Gastroenterologist']
