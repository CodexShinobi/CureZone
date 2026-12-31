import jwt from 'jsonwebtoken'
import { HttpError } from '../lib/http.js'

const LIFETIME = { user: '7d', doctor: '1d', admin: '1d' }

export const signToken = (role, id) =>
  jwt.sign({ role, id: String(id) }, process.env.JWT_SECRET, { expiresIn: LIFETIME[role] })

// The role lives in the token, so a patient token can never open admin or doctor routes.
export const requireRole = (role) => (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '')
  let claims
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch {
    throw new HttpError(401, 'Log in to continue.', 'AUTH')
  }
  if (claims.role !== role) throw new HttpError(403, 'This account cannot do that.')
  req.auth = claims
  next()
}
