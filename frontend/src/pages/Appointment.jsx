import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { MapPin } from 'lucide-react'
import api from '../lib/api'
import { longDate, money, shortDate, time, weekday, years } from '../lib/format'
import { bySoonest, specialityOf } from '../lib/specialities'
import { useApp } from '../context/AppContext'
import DoctorCard, { DoctorPhoto } from '../Components/DoctorCard'
import Notice from '../Components/Notice'

const PARTS = [['Morning', '00:00', '12:00'], ['Afternoon', '12:00', '17:00'], ['Evening', '17:00', '24:00']]

function Booking({ doctor }) {
  const { token, doctors, loadDoctors } = useApp()
  const navigate = useNavigate()
  const [days, setDays] = useState(null)
  const [error, setError] = useState('')
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setError('')
    try {
      const data = await api.get(`/doctor/${doctor._id}/slots`)
      setDays(data.days)
      setDate((d) => d || data.days.find((x) => x.slots.some((s) => s.free))?.date || data.days[0].date)
    } catch (e) { setError(e.message) }
  }, [doctor._id])
  useEffect(() => { load() }, [load])

  const book = async () => {
    if (!token) return navigate(`/login?next=${encodeURIComponent(`/appointments/${doctor._id}`)}`)
    setBusy(true)
    try {
      await api.post('/user/book-appointment', { docId: doctor._id, slotDate: date, slotTime: slot, reason })
      toast.success(`Booked for ${longDate(date)} at ${time(slot)}`)
      loadDoctors()
      navigate('/my-appointments', { viewTransition: true })
    } catch (e) {
      toast.error(e.message)
      setSlot('')
      load()
    } finally { setBusy(false) }
  }

  if (!doctor.available) return <p className="text-soft">{doctor.name} is not taking bookings right now. Try one of the doctors below.</p>
  if (error) return <p className="text-soft">{error} <button type="button" className="link" onClick={load}>Try again</button></p>
  if (!days) return <div className="skeleton h-72" role="status" aria-label="Loading times" />

  const slots = days.find((d) => d.date === date)?.slots || []
  return (
    <>
      <div className="scroll-x -mx-5 flex gap-2 px-5 py-1 sm:-mx-7 sm:px-7" role="group" aria-label="Day">
        {days.map((d) => {
          const free = d.slots.filter((s) => s.free).length
          return (
            <button key={d.date} type="button" aria-pressed={date === d.date} disabled={!free} onClick={() => { setDate(d.date); setSlot('') }}
              className="min-w-20 shrink-0 grow rounded-2xl border border-line px-3 py-2.5 text-center transition hover:border-brand active:scale-95 disabled:opacity-45 aria-pressed:border-hero aria-pressed:bg-hero aria-pressed:text-white">
              <span className="block text-sm">{weekday(d.date)}</span>
              <span className="block font-semibold whitespace-nowrap">{shortDate(d.date)}</span>
              <span className="block text-xs opacity-85">{free ? `${free} open` : 'Full'}</span>
            </button>
          )
        })}
      </div>
      <div key={date} className="mt-6 grid gap-5">
        {PARTS.map(([label, from, to], i) => {
          const rows = slots.filter((s) => s.time >= from && s.time < to)
          return rows.length > 0 && (
            <fieldset key={label} className="rise" style={{ '--i': i }}>
              <legend className="mb-2 text-sm font-medium text-soft">{label}</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {rows.map((s) => (
                  <button key={s.time} type="button" disabled={!s.free} aria-pressed={slot === s.time} onClick={() => setSlot(s.time)}
                    className="min-h-11 rounded-xl border border-line text-sm font-medium tabular-nums transition hover:border-brand active:scale-95 disabled:border-transparent disabled:bg-sunk disabled:text-soft disabled:line-through aria-pressed:border-hero aria-pressed:bg-hero aria-pressed:text-white">
                    {time(s.time)}
                  </button>
                ))}
              </div>
            </fieldset>
          )
        })}
      </div>
      <label className="mt-6 block">
        <span className="label">Note for the doctor (optional)</span>
        <textarea className="field" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What would you like help with?" />
      </label>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <p aria-live="polite">
          <span className="block font-semibold">{slot ? `${longDate(date)}, ${time(slot)}` : 'Pick a time'}</span>
          <span className="text-sm text-soft">{money(doctor.fees)}, paid at the clinic</span>
        </p>
        <button type="button" className="btn-primary max-sm:w-full" disabled={!slot || busy || doctors.preview} onClick={book}>
          {doctors.preview ? 'Bookings are off' : busy ? 'Booking…' : token ? 'Book appointment' : 'Log in to book'}
        </button>
      </div>
    </>
  )
}

export default function Appointment() {
  const { docId } = useParams()
  const { doctors, loadDoctors } = useApp()
  const doctor = doctors.list.find((d) => d._id === docId)
  const related = useMemo(
    () => doctors.list.filter((d) => doctor && d._id !== doctor._id && d.speciality === doctor.speciality && d.nextSlot).sort(bySoonest).slice(0, 4),
    [doctors.list, doctor],
  )

  if (doctors.status === 'loading') return <div className="wrap pt-10"><div className="skeleton h-96" role="status" aria-label="Loading doctor" /></div>
  if (!doctor) {
    return (
      <div className="wrap pt-10">
        {doctors.status === 'error'
          ? <Notice title="This page did not load" action={<button type="button" className="btn-primary" onClick={loadDoctors}>Try again</button>}>{doctors.message}</Notice>
          : <Notice title="Doctor not found" action={<Link className="btn-primary" to="/doctors">See all doctors</Link>}>This doctor may have left CureZone.</Notice>}
      </div>
    )
  }

  const { hue, icon: Icon } = specialityOf(doctor.speciality)
  const address = [doctor.address?.line1, doctor.address?.line2].filter(Boolean).join(', ')
  return (
    <div className="wrap pt-8">
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.35fr]">
        <section className="min-w-0 lg:sticky lg:top-24">
          <DoctorPhoto doctor={doctor} morph eager className="aspect-[4/3] rounded-3xl" />
          <p className="tone mt-5 flex items-center gap-1.5 font-medium" style={{ '--hue': hue }}><Icon size={18} />{doctor.speciality}</p>
          <h1 className="mt-1 text-4xl">{doctor.name}</h1>
          <p className="mt-2 text-soft">{doctor.degree}, {years(doctor.experience)} of experience</p>
          <p className="mt-4 max-w-prose">{doctor.about}</p>
          {address && (
            <p className="mt-4 flex gap-2 text-soft">
              <MapPin size={18} className="mt-1 shrink-0" />
              <a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}>{address}</a>
            </p>
          )}
        </section>
        <section className="card min-w-0 p-5 sm:p-7">
          <h2 className="mb-4 text-2xl">Choose a time</h2>
          <Booking key={doctor._id} doctor={doctor} />
        </section>
      </div>
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-2xl">Other {doctor.speciality.toLowerCase()}s</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((d, i) => <DoctorCard key={d._id} doctor={d} index={i} />)}</div>
        </section>
      )}
    </div>
  )
}
