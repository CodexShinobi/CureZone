import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { CalendarPlus } from 'lucide-react'
import api from '../lib/api'
import { downloadCalendar, longDate, money, time } from '../lib/format'
import { DoctorPhoto } from '../Components/DoctorCard'
import Notice from '../Components/Notice'
import RequireAuth from '../Components/RequireAuth'
import { useApp } from '../context/AppContext'

const isUpcoming = (v) => !v.cancelled && !v.isCompleted && !v.started

function Visit({ visit, index, onCancel }) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const upcoming = isUpcoming(visit)
  const cancel = async () => {
    setBusy(true)
    await onCancel(visit)
    setBusy(false)
    setAsking(false)
  }
  return (
    <li className="rise card flex flex-col gap-4 p-4 sm:flex-row sm:items-center" style={{ '--i': Math.min(index, 8) }}>
      <div className="flex grow items-center gap-4">
        <DoctorPhoto doctor={{ ...visit.docData }} className={`size-20 shrink-0 rounded-2xl ${upcoming ? '' : 'opacity-60'}`} />
        <div>
          <p className="font-semibold">{longDate(visit.slotDate)}, {time(visit.slotTime)}</p>
          <p>{visit.docData.name} <span className="text-soft">{visit.docData.speciality}</span></p>
          <p className="text-sm text-soft">{[visit.docData.address?.line1, visit.docData.address?.line2].filter(Boolean).join(', ')}</p>
          <p className="text-sm text-soft">{money(visit.amount)} at the clinic</p>
        </div>
      </div>
      {!upcoming ? (
        <p className={`text-sm font-medium ${visit.cancelled ? 'text-bad' : visit.isCompleted ? 'text-open' : 'text-soft'}`}>{visit.cancelled ? 'Cancelled' : visit.isCompleted ? 'Completed' : 'Past'}</p>
      ) : asking ? (
        <div className="pop flex flex-wrap items-center gap-2">
          <span className="text-sm">Cancel this visit?</span>
          <button type="button" className="btn-quiet text-bad" disabled={busy} onClick={cancel}>{busy ? 'Cancelling…' : 'Yes, cancel'}</button>
          <button type="button" className="btn-quiet" disabled={busy} onClick={() => setAsking(false)}>Keep it</button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-quiet" onClick={() => downloadCalendar(visit)}><CalendarPlus size={18} />Add to calendar</button>
          <button type="button" className="btn-quiet" onClick={() => setAsking(true)}>Cancel</button>
        </div>
      )}
    </li>
  )
}

function Visits() {
  const { loadDoctors } = useApp()
  const [visits, setVisits] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try { setVisits((await api.get('/user/appointments')).appointments) } catch (e) { setError(e.message) }
  }, [])
  useEffect(() => { load() }, [load])

  const cancel = async (visit) => {
    try {
      const data = await api.post('/user/cancel-appointment', { appointmentId: visit._id })
      toast.success(data.message)
      loadDoctors()
    } catch (e) { toast.error(e.message) }
    await load()
  }

  if (error && !visits) return <Notice title="Your appointments did not load" action={<button type="button" className="btn-primary" onClick={load}>Try again</button>}>{error}</Notice>
  if (!visits) return <div className="grid gap-4" role="status" aria-label="Loading appointments"><div className="skeleton h-28" /><div className="skeleton h-28" /></div>
  if (!visits.length) return <Notice title="No appointments yet" action={<Link to="/doctors" className="btn-primary">Find a doctor</Link>}>When you book a visit, it shows up here.</Notice>

  const upcoming = visits.filter(isUpcoming).reverse()
  const past = visits.filter((v) => !isUpcoming(v))
  return (
    <div className="grid gap-12">
      {[['Upcoming', upcoming], ['Past and cancelled', past]].map(([title, rows]) => rows.length > 0 && (
        <section key={title}>
          <h2 className="mb-4 text-xl">{title}</h2>
          <ul className="grid gap-3">{rows.map((v, i) => <Visit key={v._id} visit={v} index={i} onCancel={cancel} />)}</ul>
        </section>
      ))}
    </div>
  )
}

export default function MyAppointment() {
  return (
    <RequireAuth>
      <div className="wrap max-w-4xl! pt-10">
        <h1 className="mb-8 text-4xl">My appointments</h1>
        <Visits />
      </div>
    </RequireAuth>
  )
}
