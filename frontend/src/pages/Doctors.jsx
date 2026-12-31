import { useMemo } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import DoctorCard, { CardSkeletons } from '../Components/DoctorCard'
import Notice from '../Components/Notice'
import { useApp } from '../context/AppContext'
import { SPECIALITIES, bySoonest, matches } from '../lib/specialities'

const SORTS = {
  soonest: ['Soonest time', bySoonest],
  fee: ['Lowest fee', (a, b) => a.fees - b.fees || bySoonest(a, b)],
  experience: ['Most experience', (a, b) => b.experience - a.experience || bySoonest(a, b)],
}

export default function Doctors() {
  const { doctors, loadDoctors } = useApp()
  const { speciality = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const query = params.get('q') || ''
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'soonest'

  const set = (key, value) => setParams((p) => { value ? p.set(key, value) : p.delete(key); return p }, { replace: true, preventScrollReset: true })
  const choose = (name) => navigate({ pathname: name ? `/doctors/${encodeURIComponent(name)}` : '/doctors', search: params.toString() }, { preventScrollReset: true })

  const shown = useMemo(
    () => doctors.list.filter((d) => (!speciality || d.speciality === speciality) && matches(d, query)).sort(SORTS[sort][1]),
    [doctors.list, speciality, query, sort],
  )

  return (
    <div className="wrap pt-10">
      <h1 className="text-4xl sm:text-5xl">{speciality ? `${speciality}s` : 'Find a doctor'}</h1>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative grow">
          <span className="sr-only">Search by symptom or name</span>
          <Search size={20} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-soft" />
          <input type="search" value={query} onChange={(e) => set('q', e.target.value)} placeholder="Symptom or doctor’s name" className="field pl-11!" />
        </label>
        <label className="flex items-center gap-2 text-sm whitespace-nowrap text-soft">
          Sort by
          <select value={sort} onChange={(e) => set('sort', e.target.value === 'soonest' ? '' : e.target.value)} className="field sm:w-48">
            {Object.entries(SORTS).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="scroll-x -mx-4 mt-4 flex gap-2 px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Speciality">
        {['', ...SPECIALITIES.map((s) => s.name)].map((name) => (
          <button key={name} type="button" className="chip" aria-pressed={speciality === name} onClick={() => choose(name)}>{name || 'All'}</button>
        ))}
      </div>

      <p role="status" className="mt-6 mb-4 text-sm text-soft">
        {doctors.status === 'ready' && `${shown.length} ${shown.length === 1 ? 'doctor' : 'doctors'}`}
        {doctors.status === 'loading' && 'Loading doctors'}
      </p>
      {doctors.status === 'error' ? (
        <Notice title="Doctors did not load" action={<button type="button" className="btn-primary" onClick={loadDoctors}>Try again</button>}>{doctors.message}</Notice>
      ) : doctors.status === 'ready' && !shown.length ? (
        <Notice title="No doctors match" action={<button type="button" className="btn-primary" onClick={() => navigate('/doctors')}>Clear filters</button>}>
          Try a simpler word, or look at every speciality.
        </Notice>
      ) : (
        <div key={`${speciality}|${sort}`} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.status === 'loading' ? <CardSkeletons count={8} /> : shown.map((d, i) => <DoctorCard key={d._id} doctor={d} index={i} />)}
        </div>
      )}
    </div>
  )
}
