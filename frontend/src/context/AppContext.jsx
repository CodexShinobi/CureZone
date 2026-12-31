import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import api, { session } from '../lib/api'

const AppContext = createContext(null)
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(AppContext)

export default function AppContextProvider({ children }) {
  const [doctors, setDoctors] = useState({ status: 'loading', list: [], preview: false })
  const [token, setTokenState] = useState(session.get)
  const [user, setUser] = useState(null)

  const loadDoctors = useCallback(async () => {
    try {
      const data = await api.get('/doctor/list')
      setDoctors({ status: 'ready', list: data.doctors, preview: data.preview })
    } catch (error) {
      setDoctors((d) => (d.list.length ? d : { status: 'error', list: [], preview: false, message: error.message }))
    }
  }, [])

  const setToken = useCallback((next) => {
    session.set(next)
    setTokenState(next)
    if (!next) setUser(null)
  }, [])

  useEffect(() => { loadDoctors() }, [loadDoctors])

  useEffect(() => {
    const expire = () => setToken('')
    window.addEventListener('session-expired', expire)
    return () => window.removeEventListener('session-expired', expire)
  }, [setToken])

  useEffect(() => {
    if (!token) return
    let live = true
    api.get('/user/get-profile').then((d) => live && setUser(d.user), () => {})
    return () => { live = false }
  }, [token])

  const value = useMemo(
    () => ({ doctors, loadDoctors, token, setToken, user, setUser }),
    [doctors, loadDoctors, token, setToken, user],
  )
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
