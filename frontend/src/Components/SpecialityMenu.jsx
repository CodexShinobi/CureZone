import { Link } from 'react-router-dom'
import { SPECIALITIES } from '../lib/specialities'

export default function SpecialityMenu() {
  return (
    <section id="speciality" className="wrap mt-24">
      <h2 className="text-3xl sm:text-4xl">Not sure who to see?</h2>
      <p className="mt-3 max-w-xl text-lg text-soft">Start from what is bothering you.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SPECIALITIES.map(({ name, icon: Icon, hue, reasons }) => (
          <div key={name} style={{ '--hue': hue }} className="reveal tint rounded-3xl p-5">
            <Link to={`/doctors/${encodeURIComponent(name)}`} viewTransition className="tone group flex items-center gap-3 rounded-xl text-xl font-semibold tracking-tight">
              <Icon size={28} strokeWidth={1.75} className="transition-transform duration-300 group-hover:scale-110" />
              <span className="group-hover:underline group-hover:underline-offset-4">{name}</span>
            </Link>
            <ul className="mt-5 flex flex-wrap gap-2">
              {reasons.map((r) => (
                <li key={r}>
                  <Link to={`/doctors/${encodeURIComponent(name)}`} viewTransition className="inline-flex min-h-10 items-center rounded-full bg-card/75 px-3.5 text-sm transition hover:bg-card">{r}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
