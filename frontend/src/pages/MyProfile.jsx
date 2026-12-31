import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import api from '../lib/api'
import Avatar from '../Components/Avatar'
import RequireAuth from '../Components/RequireAuth'
import { useApp } from '../context/AppContext'

function ProfileForm({ user }) {
  const { setUser } = useApp()
  const [form, setForm] = useState({
    name: user.name, phone: user.phone, dob: user.dob, gender: user.gender,
    line1: user.address?.line1 || '', line2: user.address?.line2 || '',
  })
  const [file, setFile] = useState(null)
  const [busy, setBusy] = useState(false)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const bind = (key) => ({ className: 'field', value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) })
  const pick = (e) => {
    const chosen = e.target.files[0]
    if (chosen && chosen.size > 4 * 1024 * 1024) return toast.error('Choose an image under 4 MB.')
    setFile(chosen || null)
  }
  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    const { line1, line2, ...rest } = form
    const body = new FormData()
    Object.entries(rest).forEach(([k, v]) => body.append(k, v))
    body.append('address', JSON.stringify({ line1, line2 }))
    if (file) body.append('image', file)
    try {
      const data = await api.post('/user/update-profile', body)
      setUser(data.user)
      setFile(null)
      toast.success(data.message)
    } catch (err) { toast.error(err.message) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={save} className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
      <div className="flex items-center gap-4 sm:col-span-2">
        <Avatar user={{ ...user, image: preview || user.image }} className="size-20 text-3xl" />
        <label className="btn-quiet cursor-pointer focus-within:outline-3 focus-within:outline-brand">
          Change photo<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={pick} />
        </label>
      </div>
      <label><span className="label">Full name</span><input required maxLength={80} autoComplete="name" {...bind('name')} /></label>
      <label><span className="label">Email</span><input className="field opacity-60" value={user.email} disabled /></label>
      <label><span className="label">Phone</span><input type="tel" autoComplete="tel" {...bind('phone')} /></label>
      <label><span className="label">Date of birth</span><input type="date" max={new Date().toISOString().slice(0, 10)} {...bind('dob')} /></label>
      <label>
        <span className="label">Gender</span>
        <select {...bind('gender')}>{['', 'Female', 'Male', 'Other'].map((g) => <option key={g} value={g}>{g || 'Prefer not to say'}</option>)}</select>
      </label>
      <label className="sm:col-start-1"><span className="label">Address line 1</span><input autoComplete="address-line1" {...bind('line1')} /></label>
      <label><span className="label">Address line 2</span><input autoComplete="address-line2" {...bind('line2')} /></label>
      <button className="btn-primary sm:col-span-2 sm:justify-self-start" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>
  )
}

export default function MyProfile() {
  const { user } = useApp()
  return (
    <RequireAuth>
      <div className="wrap max-w-3xl! pt-10">
        <h1 className="mb-2 text-4xl">My profile</h1>
        <p className="mb-8 text-soft">Doctors see these details when you book.</p>
        {user ? <ProfileForm key={user._id} user={user} /> : <div className="skeleton h-96" role="status" aria-label="Loading profile" />}
      </div>
    </RequireAuth>
  )
}
