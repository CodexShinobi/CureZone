import { useState } from 'react'
import api from '../lib/api'
import { useStaff } from '../context/StaffContext'

export default function Login() {
  const { setStaff } = useStaff()
  const [role, setRole] = useState('admin')
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { token } = await api.post(`/${role}/login`, form)
      setStaff({ role, token })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center bg-hero p-4">
      <form onSubmit={submit} className="card rise w-full max-w-md p-6 sm:p-9">
        <img src="/favicon.svg" alt="" width="40" height="40" />
        <h1 className="mt-5 text-3xl">Staff login</h1>
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-sunk p-1" role="group" aria-label="Account type">
          {[['admin', 'Admin'], ['doctor', 'Doctor']].map(([key, label]) => (
            <button key={key} type="button" aria-pressed={role === key} onClick={() => { setRole(key); setError('') }} className="min-h-10 rounded-lg font-medium transition aria-pressed:bg-card aria-pressed:shadow-sm">{label}</button>
          ))}
        </div>
        <div className="mt-5 grid gap-4">
          <label><span className="label">Email</span><input className="field" type="email" required autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label><span className="label">Password</span><input className="field" type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          {error && <p role="alert" className="text-sm font-medium text-bad">{error}</p>}
          <button className="btn-primary" disabled={busy}>{busy ? 'One moment…' : 'Log in'}</button>
        </div>
        <p className="mt-6 text-sm text-soft">Looking for an appointment? <a className="link" href="/">Go to the patient site</a></p>
      </form>
    </main>
  )
}
