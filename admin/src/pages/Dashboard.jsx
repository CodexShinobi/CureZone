import { Link } from 'react-router-dom'
import AppointmentTable from '../components/AppointmentTable'
import Loadable from '../components/Loadable'
import useLoad from '../lib/useLoad'
import { money, shortDate, weekday } from '../lib/format'

function Week({ week }) {
  const max = Math.max(1, ...week.map((d) => d.count))
  return (
    <section className="card p-5">
      <h2 className="text-lg">Visits in the next 7 days</h2>
      <ol className="mt-5 grid grid-cols-7 gap-2 sm:gap-4">
        {week.map((d) => (
          <li key={d.date} className="text-center text-sm">
            <div className="flex h-36 flex-col justify-end">
              <span className="mb-1 font-semibold tabular-nums">{d.count}</span>
              <div className="mx-auto w-full max-w-12 rounded-t-md bg-brand transition-[height] duration-500" style={{ height: `${(d.count / max) * 80}%`, minHeight: 2 }} />
            </div>
            <p className="mt-2 border-t border-line pt-2 font-medium">{weekday(d.date)}</p>
            <p className="text-xs text-soft">{shortDate(d.date)}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function Dashboard({ role }) {
  const stats = useLoad(`/${role}/dashboard`)
  const list = useLoad(`/${role}/appointments`)
  const refresh = () => Promise.all([stats.reload(), list.reload()])
  return (
    <>
      <h1 className="mb-6 text-3xl">Overview</h1>
      <div className="grid gap-6">
        <Loadable state={stats}>
          {({ stats: s }) => (
            <>
              <dl className="card grid grid-cols-2 gap-y-5 p-5 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
                {[['Appointments', s.appointments], ['Patients', s.patients], ...(role === 'admin' ? [['Doctors', s.doctors]] : []), ['Earned from completed visits', money(s.earnings)]].map(([label, value]) => (
                  <div key={label} className="flex flex-col-reverse justify-end"><dt className="text-sm text-soft">{label}</dt><dd className="text-3xl font-semibold tracking-tight tabular-nums">{value}</dd></div>
                ))}
              </dl>
              <Week week={s.week} />
              <section>
                <div className="mb-3 flex items-baseline justify-between"><h2 className="text-lg">Next visits</h2><Link className="link" to="/appointments">All appointments</Link></div>
                <Loadable state={list}>
                  {({ appointments }) => <AppointmentTable role={role} onChange={refresh} rows={appointments.filter((a) => !a.cancelled && !a.isCompleted && !a.started).reverse().slice(0, 5)} />}
                </Loadable>
              </section>
            </>
          )}
        </Loadable>
      </div>
    </>
  )
}
