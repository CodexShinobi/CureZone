import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import about from '../assets/about.webp'
import api from '../lib/api'
import { useApp } from '../context/AppContext'

export default function Login() {
  const { token, setToken } = useApp()
  const [params, setParams] = useSearchParams()
  const registering = params.get('mode') === 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // Only follow paths inside this site.
  const next = params.get('next') || ''
  if (token) return <Navigate to={/^\/[^/\\]/.test(next) ? next : '/'} replace />

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) })
  const swap = () => {
    setError('')
    setParams((p) => { registering ? p.delete('mode') : p.set('mode', 'register'); return p }, { replace: true })
  }
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = await api.post(registering ? '/user/register' : '/user/login', form)
      setToken(data.token)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="wrap pt-10">
      <div className="card mx-auto grid max-w-4xl overflow-hidden md:grid-cols-2">
        <form onSubmit={submit} className="p-6 sm:p-10">
          <h1 className="text-3xl">{registering ? 'Create an account' : 'Welcome back'}</h1>
          <p className="mt-2 mb-7 text-soft">{registering ? 'You need one to book and manage visits.' : 'Log in to book and manage visits.'}</p>
          <div className="grid gap-4">
            {registering && <label className="rise"><span className="label">Full name</span><input className="field" required autoComplete="name" maxLength={80} {...bind('name')} /></label>}
            <label><span className="label">Email</span><input className="field" type="email" required autoComplete="email" {...bind('email')} /></label>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input id="password" className="field pr-12!" type={show ? 'text' : 'password'} required minLength={registering ? 8 : undefined} maxLength={72} autoComplete={registering ? 'new-password' : 'current-password'} {...bind('password')} />
                <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-soft hover:text-ink">
                  {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {registering && <p className="mt-1.5 text-sm text-soft">At least 8 characters</p>}
            </div>
            {error && <p role="alert" className="text-sm font-medium text-bad">{error}</p>}
            <button className="btn-primary mt-1" disabled={busy}>{busy ? 'One moment…' : registering ? 'Create account' : 'Log in'}</button>
          </div>
          <p className="mt-6 text-soft">
            {registering ? 'Already have an account?' : 'New to CureZone?'}{' '}
            <button type="button" className="link" onClick={swap}>{registering ? 'Log in' : 'Create an account'}</button>
          </p>
        </form>
        <img src={about} alt="" className="hidden size-full object-cover md:block" />
      </div>
    </div>
  )
}
