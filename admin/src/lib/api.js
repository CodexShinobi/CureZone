import axios from 'axios'

const KEY = 'staff'
export const session = {
  get: () => { try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null } },
  set: (value) => (value ? localStorage.setItem(KEY, JSON.stringify(value)) : localStorage.removeItem(KEY)),
}

const api = axios.create({ baseURL: '/api', timeout: 30_000 })
api.interceptors.request.use((config) => {
  const token = session.get()?.token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
api.interceptors.response.use(
  ({ data }) => data,
  (error) => {
    const data = error.response?.data
    if (data?.code === 'AUTH') window.dispatchEvent(new Event('session-expired'))
    return Promise.reject(new Error(data?.message || 'Could not reach the server. Check your connection and try again.'))
  },
)
export default api
