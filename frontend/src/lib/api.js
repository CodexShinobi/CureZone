import axios from 'axios'

const TOKEN = 'token'
export const session = {
  get: () => localStorage.getItem(TOKEN) || '',
  set: (token) => (token ? localStorage.setItem(TOKEN, token) : localStorage.removeItem(TOKEN)),
}

const api = axios.create({ baseURL: '/api', timeout: 20_000 })

api.interceptors.request.use((config) => {
  const token = session.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Every failure reaches the caller as an Error with a message fit to show.
api.interceptors.response.use(
  ({ data }) => data,
  (error) => {
    const data = error.response?.data
    if (data?.code === 'AUTH') window.dispatchEvent(new Event('session-expired'))
    const failure = new Error(data?.message || 'Could not reach CureZone. Check your connection and try again.')
    failure.code = data?.code
    return Promise.reject(failure)
  },
)

export default api
