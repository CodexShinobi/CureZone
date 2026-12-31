import multer from 'multer'
import { HttpError } from '../lib/http.js'

// Kept in memory: serverless disks are read-only and the file goes straight to Cloudinary.
export default multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) =>
    ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)
      ? done(null, true)
      : done(new HttpError(400, 'Choose a JPG, PNG or WebP image.')),
})
