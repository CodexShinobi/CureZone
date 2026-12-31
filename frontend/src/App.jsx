import { Outlet, ScrollRestoration } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import Navbar from './Components/Navbar'
import Footer from './Components/Footer'
import { useApp } from './context/AppContext'

export default function App() {
  const { doctors } = useApp()
  return (
    <>
      <a href="#main" className="btn-primary fixed top-2 left-2 z-50 -translate-y-20 focus:translate-y-0">Skip to content</a>
      {doctors.preview && (
        <p role="status" className="bg-sun px-4 py-2 text-center text-sm font-medium text-[#12163a]">
          Preview: these are sample doctors. Accounts and bookings are switched off for now.
        </p>
      )}
      <Navbar />
      <main id="main" tabIndex={-1} className="min-h-[70vh] outline-none">
        <Outlet />
      </main>
      <Footer />
      <ToastContainer position="bottom-right" autoClose={3500} hideProgressBar />
      <ScrollRestoration />
    </>
  )
}
