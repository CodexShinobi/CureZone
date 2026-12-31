import { Navigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function RequireAuth({ children }) {
  const { token } = useApp()
  const { pathname } = useLocation()
  return token ? children : <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />
}
