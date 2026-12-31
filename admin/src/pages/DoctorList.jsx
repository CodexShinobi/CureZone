import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import Loadable from '../components/Loadable'
import api from '../lib/api'
import useLoad from '../lib/useLoad'
import { money } from '../lib/format'

export default function DoctorList() {
  const list = useLoad('/admin/all-doctors')
  const [busy, setBusy] = useState('')
  const toggle = async (doc) => {
    setBusy(doc._id)
    try { await api.post('/admin/change-availability', { docId: doc._id }) } catch (e) { toast.error(e.message) }
    await list.reload()
    setBusy('')
  }
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4"><h1 className="text-3xl">Doctors</h1><Link to="/add-doctor" className="btn-primary">Add doctor</Link></div>
      <Loadable state={list}>
        {({ doctors }) => !doctors.length ? <p className="card p-10 text-center text-soft">No doctors yet. Add the first one to open bookings.</p> : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {doctors.map((d) => (
              <li key={d._id} className="card flex gap-4 p-4">
                <img src={d.image} alt="" loading="lazy" className="size-24 shrink-0 rounded-xl bg-sunk object-cover object-top" />
                <div className="min-w-0 grow">
                  <p className="truncate font-semibold">{d.name}</p>
                  <p className="text-sm text-soft">{d.speciality}, {money(d.fees)}</p>
                  <p className="truncate text-sm text-soft">{d.email}</p>
                  <button type="button" role="switch" aria-checked={d.available} aria-label={`${d.name} takes bookings`} disabled={busy === d._id} onClick={() => toggle(d)} className="group mt-1 flex min-h-10 items-center gap-2.5 text-sm font-medium disabled:opacity-60">
                    <span className="h-6 w-10 rounded-full bg-soft/50 p-0.5 transition group-aria-checked:bg-open"><span className="block size-5 rounded-full bg-white transition group-aria-checked:translate-x-4" /></span>
                    {d.available ? 'Taking bookings' : 'Paused'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Loadable>
    </>
  )
}
