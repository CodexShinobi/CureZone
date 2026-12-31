import { useState } from 'react'
import { toast } from 'react-toastify'
import { Check, X } from 'lucide-react'
import api from '../lib/api'
import { fullDate, money, time } from '../lib/format'
import Avatar from './Avatar'

const statusOf = (a) =>
  a.cancelled ? ['Cancelled', 'text-bad'] : a.isCompleted ? ['Completed', 'text-open'] : a.started ? ['Needs closing', 'text-brand'] : ['Upcoming', 'text-soft']

export default function AppointmentTable({ rows, role, onChange }) {
  const [asking, setAsking] = useState('')
  const [busy, setBusy] = useState('')
  const update = async (a, status) => {
    setBusy(a._id)
    try {
      await api.post(`/${role}/appointment-status`, { appointmentId: a._id, status })
      toast.success(status === 'completed' ? 'Marked as completed' : 'Appointment cancelled')
    } catch (e) { toast.error(e.message) }
    setAsking('')
    await onChange()
    setBusy('')
  }
  if (!rows.length) return <p className="card p-10 text-center text-soft">No appointments here.</p>
  return (
    <ul className="card divide-y divide-line">
      {rows.map((a) => {
        const [label, tone] = statusOf(a)
        const open = !a.cancelled && !a.isCompleted
        return (
          <li key={a._id} className="grid items-center gap-x-6 gap-y-2 p-4 md:grid-cols-[1.4fr_1.2fr_1fr_auto]">
            <div className="flex items-center gap-3">
              <Avatar user={a.userData} className="size-10 shrink-0" />
              <div className="min-w-0">
                <p className="font-medium">{a.userData?.name || 'Patient'}</p>
                <p className="truncate text-sm text-soft">{a.userData?.phone || a.userData?.email}</p>
              </div>
            </div>
            <div>
              <p className="font-medium">{fullDate(a.slotDate)}</p>
              <p className="text-sm text-soft">{time(a.slotTime)}{role === 'admin' && `, ${a.docData?.name}`}</p>
            </div>
            <p className="text-sm"><span className={`font-medium ${tone}`}>{label}</span> <span className="text-soft">{money(a.amount)}</span></p>
            <div className="flex min-h-11 gap-2 md:w-56 md:justify-end">
              {open && asking === a._id ? (
                <>
                  <button type="button" className="btn-quiet px-3! text-bad" disabled={busy === a._id} onClick={() => update(a, 'cancelled')}>Cancel visit</button>
                  <button type="button" className="btn-quiet px-3!" onClick={() => setAsking('')}>Keep</button>
                </>
              ) : open && (
                <>
                  {a.started && <button type="button" className="btn-quiet px-3!" disabled={busy === a._id} onClick={() => update(a, 'completed')}><Check size={18} />Complete</button>}
                  <button type="button" className="btn-quiet px-3!" aria-label={`Cancel visit for ${a.userData?.name}`} title="Cancel visit" disabled={busy === a._id} onClick={() => setAsking(a._id)}><X size={18} /></button>
                </>
              )}
            </div>
            {a.reason && <p className="text-sm text-soft md:col-span-4 md:pl-13">Note: {a.reason}</p>}
          </li>
        )
      })}
    </ul>
  )
}
