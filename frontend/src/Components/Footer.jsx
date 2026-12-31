import { Link } from 'react-router-dom'
import { SPECIALITIES } from '../lib/specialities'
import Logo from './Logo'

export default function Footer() {
  const item = 'inline-block py-1.5 text-soft transition hover:text-brand'
  return (
    <footer className="mt-24 border-t border-line">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-soft">Compare doctors, pick an open time and turn up. You pay at the clinic.</p>
          <p className="mt-4 max-w-sm text-sm text-soft">
            CureZone is not for emergencies. If someone is in danger, call your local emergency number now.
          </p>
        </div>
        <nav aria-label="Specialities">
          <h2 className="mb-2">Specialities</h2>
          <ul>{SPECIALITIES.map((s) => <li key={s.name}><Link className={item} to={`/doctors/${encodeURIComponent(s.name)}`}>{s.name}</Link></li>)}</ul>
        </nav>
        <nav aria-label="CureZone">
          <h2 className="mb-2">CureZone</h2>
          <ul>
            <li><Link className={item} to="/doctors">All doctors</Link></li>
            <li><Link className={item} to="/about">About</Link></li>
            <li><Link className={item} to="/contact">Contact</Link></li>
            <li><Link className={item} to="/my-appointments">My appointments</Link></li>
            <li><a className={item} href="/admin/">Staff login</a></li>
          </ul>
        </nav>
      </div>
      <p className="wrap border-t border-line py-6 text-sm text-soft">© {new Date().getFullYear()} CureZone</p>
    </footer>
  )
}
