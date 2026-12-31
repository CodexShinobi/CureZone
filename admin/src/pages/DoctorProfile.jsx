import { useState } from 'react'
import { toast } from 'react-toastify'
import Loadable from '../components/Loadable'
import api from '../lib/api'
import useLoad from '../lib/useLoad'

function Form({ doctor }) {
  const [form, setForm] = useState({ fees: doctor.fees, about: doctor.about, available: doctor.available, line1: doctor.address?.line1 || '', line2: doctor.address?.line2 || '' })
  const [busy, setBusy] = useState(false)
  const bind = (key) => ({ className: 'field', value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) })
  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    const { line1, line2, ...rest } = form
    try { toast.success((await api.post('/doctor/update-profile', { ...rest, address: { line1, line2 } })).message) } catch (err) { toast.error(err.message) }
    setBusy(false)
  }
  return (
    <form onSubmit={save} className="card grid max-w-3xl gap-5 p-5 sm:grid-cols-2 sm:p-8">
      <div className="flex items-center gap-4 sm:col-span-2">
        <img src={doctor.image} alt="" className="size-24 rounded-2xl bg-sunk object-cover object-top" />
        <div><p className="text-xl font-semibold">{doctor.name}</p><p className="text-soft">{doctor.speciality}, {doctor.degree}</p></div>
      </div>
      <label className="flex min-h-11 items-center gap-3 font-medium sm:col-span-2"><input type="checkbox" className="size-5 accent-hero" checked={form.available} onChange={(e) => setForm({ ...form, available: e.target.checked })} />Taking new bookings</label>
      <label className="sm:col-span-2"><span className="label">Fee per visit ($)</span><input type="number" min="0" required {...bind('fees')} /></label>
      <label><span className="label">Clinic address</span><input {...bind('line1')} /></label>
      <label><span className="label">Address line 2</span><input {...bind('line2')} /></label>
      <label className="sm:col-span-2"><span className="label">About</span><textarea rows={5} required maxLength={2000} {...bind('about')} /></label>
      <button className="btn-primary justify-self-start" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  )
}

export default function DoctorProfile() {
  const state = useLoad('/doctor/profile')
  return <><h1 className="mb-6 text-3xl">Profile</h1><Loadable state={state}>{({ doctor }) => <Form doctor={doctor} />}</Loadable></>
}
