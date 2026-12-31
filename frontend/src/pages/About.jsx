import { Link } from 'react-router-dom'
import about from '../assets/about.webp'

const POINTS = [
  ['Real open times', 'The calendar you see is the one the clinic uses. When a time is taken, it disappears for everyone.'],
  ['The fee up front', 'Each doctor’s consultation fee is on their card, so you can compare before you choose.'],
  ['Easy to change your mind', 'Cancel in two taps, any time before the visit starts.'],
]

export default function About() {
  return (
    <div className="wrap pt-10">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <h1 className="text-4xl sm:text-5xl">Booking a doctor should take a minute</h1>
          <p className="mt-5 max-w-prose text-lg text-soft">
            Finding care often means calling around, waiting on hold and guessing at the cost. CureZone puts doctors, their fees and their open times on one page, so you can decide and get on with your day.
          </p>
          <Link to="/doctors" viewTransition className="btn-primary mt-7">Find a doctor</Link>
        </div>
        <img src={about} alt="Two smiling doctors in an exam room" width="657" height="668" className="rise w-full rounded-3xl object-cover" />
      </div>
      <dl className="mt-20 grid gap-8 border-t border-line pt-10 md:grid-cols-3">
        {POINTS.map(([title, body]) => (
          <div key={title} className="reveal"><dt className="text-xl font-semibold tracking-tight">{title}</dt><dd className="mt-2 text-soft">{body}</dd></div>
        ))}
      </dl>
    </div>
  )
}
