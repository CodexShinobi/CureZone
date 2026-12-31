import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { session } from '../lib/api'

const StaffContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useStaff = () => useContext(StaffContext)

/** `staff` is { role: 'admin' | 'doctor', token } or null. */
export default function StaffProvider({ children }) {
  const [staff, setStaffState] = useState(session.get)
  const setStaff = useCallback((next) => { session.set(next); setStaffState(next) }, [])
  useEffect(() => {
    const expire = () => setStaff(null)
    window.addEventListener('session-expired', expire)
    return () => window.removeEventListener('session-expired', expire)
  }, [setStaff])
  const value = useMemo(() => ({ staff, setStaff }), [staff, setStaff])
  return <StaffContext.Provider value={value}>{children}</StaffContext.Provider>
}
