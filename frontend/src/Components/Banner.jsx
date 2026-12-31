import { Link } from 'react-router-dom'
import guide from '../assets/guide.webp'
import { useApp } from '../context/AppContext'

export default function Banner() {
  const { token } = useApp()
  return (
    <section className="wrap mt-24">
      <div className="reveal relative overflow-hidden rounded-3xl bg-hero px-6 pt-12 text-white sm:px-12 md:py-16">
        <div className="max-w-md">
          <h2 className="text-3xl sm:text-4xl">Keep every visit in one place</h2>
          <p className="mt-3 text-white/90">See what is coming up, cancel without a phone call, and add visits to your calendar.</p>
          <Link to={token ? '/my-appointments' : '/login?mode=register'} viewTransition className="btn mt-7 bg-white text-[#12163a] hover:bg-sun">
            {token ? 'My appointments' : 'Create an account'}
          </Link>
        </div>
        <img src={guide} alt="" width="560" height="617" loading="lazy" className="mx-auto mt-8 w-64 md:absolute md:right-12 md:bottom-0 md:mt-0 md:w-72" />
      </div>
    </section>
  )
}
