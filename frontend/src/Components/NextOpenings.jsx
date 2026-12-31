import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { SPECIALITIES, bySoonest } from '../lib/specialities'
import DoctorCard, { CardSkeletons } from './DoctorCard'

/** The soonest open time for each speciality, overlapping the hero. */
export default function NextOpenings() {
  const { doctors, loadDoctors } = useApp()
  const [speciality, setSpeciality] = useState('')

  const shown = useMemo(() => {
    const open = doctors.list.filter((d) => d.nextSlot && (!speciality || d.speciality === speciality)).sort(bySoonest)
    if (speciality) return open.slice(0, 4)
    // Without a filter, show variety: one doctor per speciality.
    const seen = new Set()
    return open.filter((d) => !seen.has(d.speciality) && seen.add(d.speciality)).slice(0, 4)
  }, [doctors.list, speciality])

  return (
    <section aria-labelledby="openings" className="wrap relative md:-mt-20">
      <div className="card -mx-4 rounded-none border-x-0 p-4 sm:mx-0 sm:rounded-3xl sm:border-x sm:p-6 md:shadow-2xl md:shadow-hero/10">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="openings" className="text-2xl">Next open times</h2>
          <Link to="/doctors" viewTransition className="link inline-flex items-center gap-1">All doctors <ArrowRight size={16} /></Link>
        </div>
        <div className="scroll-x -mx-4 mb-5 flex gap-2 px-4 py-1 sm:-mx-6 sm:px-6" role="group" aria-label="Filter by speciality">
          {['', ...SPECIALITIES.map((s) => s.name)].map((name) => (
            <button key={name} type="button" className="chip" aria-pressed={speciality === name} onClick={() => setSpeciality(name)}>{name || 'Any speciality'}</button>
          ))}
        </div>
        <div key={speciality} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.status === 'loading' && <CardSkeletons />}
          {shown.map((d, i) => <DoctorCard key={d._id} doctor={d} index={i} />)}
        </div>
        {doctors.status === 'error' && (
          <p className="py-10 text-center text-soft">{doctors.message} <button type="button" className="link" onClick={loadDoctors}>Try again</button></p>
        )}
        {doctors.status === 'ready' && !shown.length && (
          <p className="py-10 text-center text-soft">No open times here this week. Try another speciality.</p>
        )}
      </div>
    </section>
  )
}
