import { useState } from 'react'
import AppointmentTable from '../components/AppointmentTable'
import Loadable from '../components/Loadable'
import useLoad from '../lib/useLoad'

const open = (a) => !a.cancelled && !a.isCompleted
const TABS = {
  Upcoming: (rows) => rows.filter((a) => open(a) && !a.started).reverse(),
  'Needs closing': (rows) => rows.filter((a) => open(a) && a.started),
  Completed: (rows) => rows.filter((a) => a.isCompleted),
  Cancelled: (rows) => rows.filter((a) => a.cancelled),
}

export default function Appointments({ role }) {
  const list = useLoad(`/${role}/appointments`)
  const [tab, setTab] = useState('Upcoming')
  const [query, setQuery] = useState('')
  return (
    <>
      <h1 className="mb-6 text-3xl">Appointments</h1>
      <Loadable state={list}>
        {({ appointments }) => {
          const q = query.trim().toLowerCase()
          const found = q ? appointments.filter((a) => `${a.userData?.name} ${a.userData?.email} ${a.docData?.name}`.toLowerCase().includes(q)) : appointments
          return (
            <>
              <div className="mb-4 flex flex-wrap gap-3">
                <div className="scroll-x flex gap-2 py-1" role="group" aria-label="Status">
                  {Object.keys(TABS).map((t) => <button key={t} type="button" className="chip" aria-pressed={tab === t} onClick={() => setTab(t)}>{t} <span className="tabular-nums opacity-75">{TABS[t](found).length}</span></button>)}
                </div>
                <input type="search" className="field sm:ml-auto sm:max-w-64" placeholder="Search by name" aria-label="Search by name" value={query} onChange={(e) => setQuery(e.target.value)} />
              </div>
              <AppointmentTable role={role} rows={TABS[tab](found)} onChange={list.reload} />
            </>
          )
        }}
      </Loadable>
    </>
  )
}
