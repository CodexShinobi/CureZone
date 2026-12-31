import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import adminRouter from './routes/adminRoute.js'
import doctorRouter from './routes/doctorRoute.js'
import userRouter from './routes/userRoute.js'
import contactRouter from './routes/contactRoute.js'
import { isConnected } from './config/mongodb.js'

const app = express()

app.set('trust proxy', 1)
app.use(helmet())
// The site, the admin panel and the API share one origin. Only list extra origins if you split them.
const origins = (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean)
if (origins.length) app.use(cors({ origin: origins }))
app.use(express.json({ limit: '100kb' }))

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
app.get('/api/health', async (req, res) => {
  res.json({ success: true, database: await isConnected() })
})
app.use('/api/admin', adminRouter)
app.use('/api/doctor', doctorRouter)
app.use('/api/user', userRouter)
app.use('/api/contact', contactRouter)

app.use((req, res) => res.status(404).json({ success: false, message: 'Not found' }))

// Express 5 forwards rejected async handlers here.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  let status = err.status || 500
  let message = err.message
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400
    message = 'Some details are not valid. Check them and try again.'
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 413
    message = 'That image is too large. Choose one under 4 MB.'
  } else if (status >= 500 && !err.expose) {
    console.error(err)
    message = 'Something went wrong on our side. Try again in a moment.'
  }
  res.status(status).json({ success: false, message, code: err.publicCode })
})

export default app
