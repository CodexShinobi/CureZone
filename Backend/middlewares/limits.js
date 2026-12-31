import { rateLimit } from 'express-rate-limit'

const limit = (minutes, max, message) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit: () => (process.env.NODE_ENV === 'test' ? 10_000 : max),
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  })

export const loginLimit = limit(15, 20, 'Too many attempts. Wait 15 minutes and try again.')
export const messageLimit = limit(60, 10, 'Too many messages. Try again in an hour.')
