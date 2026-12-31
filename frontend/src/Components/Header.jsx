import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import team from '../assets/team.webp'

export default function Header() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const search = (e) => {
    e.preventDefault()
    navigate(`/doctors${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`, { viewTransition: true })
  }
  return (
    <section className="overflow-hidden bg-hero text-white">
      <div className="wrap grid items-end gap-x-8 md:grid-cols-[1.1fr_1fr]">
        <div className="pt-14 pb-10 md:self-center md:pt-16 md:pb-36">
          <h1 className="rise text-5xl leading-[1.02] font-bold tracking-[-0.035em] sm:text-6xl lg:text-7xl">See a doctor this week.</h1>
          <p className="rise mt-5 max-w-md text-lg text-white/90" style={{ '--i': 1 }}>
            Every time you see here is open to book. Know the fee before you choose, and pay at the clinic.
          </p>
          <form onSubmit={search} role="search" style={{ '--i': 2 }} className="rise mt-8 flex max-w-lg gap-2 rounded-2xl bg-white p-2 text-[#12163a]">
            <label className="flex min-w-0 grow items-center gap-2 pl-2">
              <Search size={20} className="shrink-0 text-[#555c80]" />
              <span className="sr-only">Symptom, speciality or doctor</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} type="search" placeholder="Try “migraine” or “acne”"
                className="min-h-11 w-full min-w-0 bg-transparent outline-none placeholder:text-[#555c80]" />
            </label>
            <button className="btn bg-sun text-[#12163a] hover:bg-[#ffd566]">Search</button>
          </form>
        </div>
        <img src={team} alt="Three doctors in white coats and scrubs" width="734" height="596" fetchPriority="high"
          className="rise mx-auto w-full max-w-sm md:mb-20 md:max-w-none" style={{ '--i': 2 }} />
      </div>
    </section>
  )
}
