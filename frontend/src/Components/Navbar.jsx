import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { CalendarDays, LogOut, Menu, Moon, Sun, UserRound, X } from 'lucide-react'
import { useApp } from '../context/AppContext'
import Avatar from './Avatar'
import Logo from './Logo'

const LINKS = [['/doctors', 'Doctors'], ['/about', 'About'], ['/contact', 'Contact']]

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const apply = () => {
      document.documentElement.classList.toggle('dark', !dark)
      localStorage.setItem('theme', dark ? 'light' : 'dark')
    }
    if (document.startViewTransition) document.startViewTransition(apply)
    else apply()
    setDark(!dark)
  }
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Use light theme' : 'Use dark theme'}
      className="grid size-11 place-items-center rounded-xl transition hover:bg-sunk active:scale-90">
      {dark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}

function AccountMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.type === 'keydown' ? e.key === 'Escape' : !box.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  const item = 'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-sunk'
  return (
    <div className="relative" ref={box}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Your account" className="grid size-11 place-items-center rounded-full transition active:scale-90">
        <Avatar user={user} />
      </button>
      {open && (
        <div className="pop card absolute right-0 z-20 mt-2 w-56 origin-top-right p-1.5 shadow-xl shadow-black/10" onClick={() => setOpen(false)}>
          <Link className={item} to="/my-appointments"><CalendarDays size={18} />My appointments</Link>
          <Link className={item} to="/my-profile"><UserRound size={18} />My profile</Link>
          <button type="button" className={item} onClick={onLogout}><LogOut size={18} />Log out</button>
        </div>
      )}
    </div>
  )
}

export default function Navbar() {
  const { token, setToken, user } = useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === pathname // navigating closes the menu

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-page/90 backdrop-blur-md">
      <div className="wrap flex h-16 items-center gap-2">
        <Link to="/" aria-label="CureZone home" className="mr-auto rounded-lg"><Logo /></Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} viewTransition
              className={({ isActive }) => `rounded-xl px-4 py-2.5 font-medium transition hover:bg-sunk ${isActive ? 'text-brand' : ''}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <ThemeToggle />
        {token
          ? <AccountMenu user={user} onLogout={() => { setToken(''); navigate('/') }} />
          : <Link to="/login" className="btn-primary hidden md:inline-flex">Log in</Link>}
        <button type="button" onClick={() => setOpenAt(open ? null : pathname)} aria-expanded={open} aria-label="Menu" className="grid size-11 place-items-center rounded-xl hover:bg-sunk md:hidden">
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav aria-label="Main" className="pop wrap grid gap-1 pb-4 md:hidden">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className="rounded-xl px-4 py-3 text-lg font-medium hover:bg-sunk aria-[current=page]:text-brand">{label}</NavLink>
          ))}
          {!token && <Link to="/login" className="btn-primary mt-2">Log in</Link>}
        </nav>
      )}
    </header>
  )
}
