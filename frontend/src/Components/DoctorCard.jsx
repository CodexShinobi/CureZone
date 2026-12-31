import { Link, useViewTransitionState } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { specialityOf } from '../lib/specialities'
import { money, slotLabel, years } from '../lib/format'

export function DoctorPhoto({ doctor, className = '', morph = false, eager = false }) {
  return (
    <div className={`tint overflow-hidden ${className}`} style={{ '--hue': specialityOf(doctor.speciality).hue }}>
      <img src={doctor.image} alt="" width="411" height="411" loading={eager ? 'eager' : 'lazy'} decoding="async"
        className="size-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        style={morph ? { viewTransitionName: 'doctor-photo' } : undefined} />
    </div>
  )
}

export default function DoctorCard({ doctor, index = 0 }) {
  const to = `/appointments/${doctor._id}`
  // Only the clicked card carries the name, so its photo grows into the booking page.
  const morph = useViewTransitionState(to)
  const { hue, icon: Icon } = specialityOf(doctor.speciality)
  return (
    <Link to={to} viewTransition style={{ '--i': Math.min(index, 8) }}
      className="rise card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-xl hover:shadow-hero/10">
      <DoctorPhoto doctor={doctor} morph={morph} className="aspect-[5/4]" />
      <div className="flex grow flex-col p-4">
        <p className="tone flex items-center gap-1.5 text-sm font-medium" style={{ '--hue': hue }}><Icon size={16} />{doctor.speciality}</p>
        <h3 className="mt-1 text-lg">{doctor.name}</h3>
        <p className="mb-4 text-sm text-soft">{years(doctor.experience)} of experience, {money(doctor.fees)} a visit</p>
        <p className={`mt-auto flex items-center gap-1.5 border-t border-line pt-3 text-sm font-medium ${doctor.nextSlot ? 'text-open' : 'text-soft'}`}>
          <Clock size={16} />{doctor.nextSlot ? slotLabel(doctor.nextSlot) : 'Not taking bookings'}
        </p>
      </div>
    </Link>
  )
}

export const CardSkeletons = ({ count = 4 }) =>
  Array.from({ length: count }, (_, i) => <div key={i} className="skeleton h-80" aria-hidden="true" />)
