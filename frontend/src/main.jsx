import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/onest'
import './index.css'
import App from './App'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import AppContextProvider from './context/AppContext'

// After a new deploy, an open tab can ask for a chunk that is gone. Reload once to pick up the new build.
window.addEventListener('vite:preloadError', () => {
  if (sessionStorage.getItem('reloaded')) return
  sessionStorage.setItem('reloaded', '1')
  window.location.reload()
})

const page = (load) => async () => ({ Component: (await load()).default })

const router = createBrowserRouter([
  {
    element: <App />,
    errorElement: <NotFound crashed />,
    hydrateFallbackElement: <div className="min-h-dvh" />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/doctors/:speciality?', lazy: page(() => import('./pages/Doctors')) },
      { path: '/appointments/:docId', lazy: page(() => import('./pages/Appointment')) },
      { path: '/about', lazy: page(() => import('./pages/About')) },
      { path: '/contact', lazy: page(() => import('./pages/Contact')) },
      { path: '/login', lazy: page(() => import('./pages/Login')) },
      { path: '/my-profile', lazy: page(() => import('./pages/MyProfile')) },
      { path: '/my-appointments', lazy: page(() => import('./pages/MyAppointment')) },
      { path: '*', element: <NotFound /> },
    ],
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppContextProvider>
      <RouterProvider router={router} />
    </AppContextProvider>
  </StrictMode>,
)
