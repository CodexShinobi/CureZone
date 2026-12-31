import { useState } from 'react'
import contact from '../assets/contact.webp'
import api from '../lib/api'

const EMPTY = { name: '', email: '', message: '' }

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [state, setState] = useState({ status: 'idle' })
  const bind = (key) => ({ className: 'field', required: true, value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) })
  const send = async (e) => {
    e.preventDefault()
    setState({ status: 'busy' })
    try {
      await api.post('/contact', form)
      setForm(EMPTY)
      setState({ status: 'sent' })
    } catch (error) { setState({ status: 'error', message: error.message }) }
  }
  return (
    <div className="wrap grid items-center gap-10 pt-10 md:grid-cols-2">
      <div>
        <h1 className="text-4xl sm:text-5xl">Contact us</h1>
        <p className="mt-4 mb-8 text-lg text-soft">Questions about a booking or your account? Write to us. For anything urgent, call your local emergency number.</p>
        <form onSubmit={send} className="grid gap-4">
          <label><span className="label">Name</span><input autoComplete="name" maxLength={80} {...bind('name')} /></label>
          <label><span className="label">Email</span><input type="email" autoComplete="email" {...bind('email')} /></label>
          <label><span className="label">Message</span><textarea rows={5} maxLength={3000} {...bind('message')} /></label>
          <button className="btn-primary justify-self-start" disabled={state.status === 'busy'}>{state.status === 'busy' ? 'Sending…' : 'Send message'}</button>
          <p role="status" className={`min-h-6 font-medium ${state.status === 'error' ? 'text-bad' : 'text-open'}`}>
            {state.status === 'sent' ? 'Message sent. We will reply by email.' : state.message}
          </p>
        </form>
      </div>
      <img src={contact} alt="A doctor vaccinating a child while a parent looks on" width="800" height="800" className="rise w-full rounded-3xl object-cover" />
    </div>
  )
}
