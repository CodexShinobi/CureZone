import { Navigate, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import { useStaff } from './context/StaffContext'
import Shell from './components/Shell'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Appointments from './pages/Appointments'
import AddDoctor from './pages/AddDoctor'
import DoctorList from './pages/DoctorList'
import Messages from './pages/Messages'
import DoctorProfile from './pages/DoctorProfile'

export default function App() {
  const { staff } = useStaff()
  return (
    <>
      {!staff ? <Login /> : (
        <Shell role={staff.role}>
          <Routes>
            <Route path="/" element={<Dashboard role={staff.role} />} />
            <Route path="/appointments" element={<Appointments role={staff.role} />} />
            {staff.role === 'admin' ? (
              <>
                <Route path="/doctors" element={<DoctorList />} />
                <Route path="/add-doctor" element={<AddDoctor />} />
                <Route path="/messages" element={<Messages />} />
              </>
            ) : <Route path="/profile" element={<DoctorProfile />} />}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Shell>
      )}
      <ToastContainer position="bottom-right" autoClose={3500} hideProgressBar />
    </>
  )
}
