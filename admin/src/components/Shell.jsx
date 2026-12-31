import { NavLink } from 'react-router-dom'
import { CalendarDays, LayoutDashboard, LogOut, Mail, Stethoscope, UserRound, UserRoundPlus } from 'lucide-react'
import { useStaff } from '../context/StaffContext'

const LINKS = {
  admin: [
    ['/', 'Overview', LayoutDashboard], ['/appointments', 'Appointments', CalendarDays], ['/doctors', 'Doctors', Stethoscope],
    ['/add-doctor', 'Add doctor', UserRoundPlus], ['/messages', 'Messages', Mail],
  ],
  doctor: [['/', 'Overview', LayoutDashboard], ['/appointments', 'Appointments', CalendarDays], ['/profile', 'Profile', UserRound]],
}

export default function Shell({ role, children }) {
  const { setStaff } = useStaff()
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="sticky top-0 z-10 flex flex-col border-b border-line bg-card lg:h-dvh lg:border-r lg:border-b-0 lg:p-4">
        <div className="flex items-center gap-2.5 px-4 pt-3 lg:px-2 lg:pt-2 lg:pb-6">
          <img src="/favicon.svg" alt="" width="30" height="30" />
          <span className="text-lg font-semibold tracking-tight">CureZone</span>
          <span className="rounded-full bg-sunk px-2.5 py-0.5 text-sm">{role === 'admin' ? 'Admin' : 'Doctor'}</span>
          <button type="button" onClick={() => setStaff(null)} className="ml-auto grid size-11 place-items-center rounded-xl hover:bg-sunk lg:hidden" aria-label="Log out"><LogOut size={18} /></button>
        </div>
        <nav aria-label="Main" className="scroll-x flex gap-1 p-2 lg:flex-col lg:p-0">
          {LINKS[role].map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end className="flex min-h-11 shrink-0 items-center gap-3 rounded-xl px-3 font-medium whitespace-nowrap transition hover:bg-sunk aria-[current=page]:bg-hero aria-[current=page]:text-white">
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={() => setStaff(null)} className="mt-auto hidden min-h-11 items-center gap-3 rounded-xl px-3 font-medium hover:bg-sunk lg:flex"><LogOut size={18} />Log out</button>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  )
}
