import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { ImagePlus } from 'lucide-react'
import api from '../lib/api'
import { SPECIALITIES } from '../lib/format'

const EMPTY = { name: '', email: '', password: '', speciality: SPECIALITIES[0], degree: '', experience: '', fees: '', line1: '', line2: '', about: '' }

export default function AddDoctor() {
  const [form, setForm] = useState(EMPTY)
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const input = (key, label, props = {}) => (
    <label><span className="label">{label}</span><input className="field" required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} /></label>
  )
  const save = async (e) => {
    e.preventDefault()
    setError('')
    if (!file) return setError('Add a photo of the doctor.')
    if (file.size > 4 * 1024 * 1024) return setError('Choose a photo under 4 MB.')
    setBusy(true)
    const { line1, line2, ...rest } = form
    const body = new FormData()
    Object.entries(rest).forEach(([k, v]) => body.append(k, v))
    body.append('address', JSON.stringify({ line1, line2 }))
    body.append('image', file)
    try {
      const data = await api.post('/admin/add-doctor', body)
      toast.success(data.message)
      setForm(EMPTY)
      setFile(null)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return (
    <form onSubmit={save} className="max-w-4xl">
      <h1 className="mb-6 text-3xl">Add doctor</h1>
      <div className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
        <label className="flex cursor-pointer items-center gap-4 rounded-2xl focus-within:outline-3 focus-within:outline-brand sm:col-span-2">
          {preview ? <img src={preview} alt="" className="size-24 rounded-2xl object-cover" /> : <span className="grid size-24 place-items-center rounded-2xl border-2 border-dashed border-line text-soft"><ImagePlus /></span>}
          <span><span className="block font-medium text-brand">{file ? 'Change photo' : 'Choose a photo'}</span><span className="text-sm text-soft">JPG, PNG or WebP, up to 4 MB</span></span>
          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        {input('name', 'Name', { maxLength: 80, placeholder: 'Dr. ' })}
        <label><span className="label">Speciality</span><select className="field" value={form.speciality} onChange={(e) => setForm({ ...form, speciality: e.target.value })}>{SPECIALITIES.map((s) => <option key={s}>{s}</option>)}</select></label>
        {input('email', 'Login email', { type: 'email', autoComplete: 'off' })}
        {input('password', 'Login password (8 or more characters)', { type: 'password', minLength: 8, maxLength: 72, autoComplete: 'new-password' })}
        {input('degree', 'Degree', { maxLength: 80 })}
        {input('experience', 'Years of experience', { type: 'number', min: 0, max: 70 })}
        {input('fees', 'Fee per visit ($)', { type: 'number', min: 0 })}
        {input('line1', 'Clinic address', { className: 'field' })}
        <div className="sm:col-start-2">{input('line2', 'Address line 2 (optional)', { required: false })}</div>
        <label className="sm:col-span-2"><span className="label">About</span><textarea className="field" rows={4} required maxLength={2000} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} /></label>
        {error && <p role="alert" className="font-medium text-bad sm:col-span-2">{error}</p>}
        <button className="btn-primary justify-self-start" disabled={busy}>{busy ? 'Adding…' : 'Add doctor'}</button>
      </div>
    </form>
  )
}
