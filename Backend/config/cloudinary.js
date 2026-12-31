import { v2 as cloudinary } from 'cloudinary'

export const uploadImage = (buffer) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_SECRET_KEY,
  })
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: 'curezone',
          resource_type: 'image',
          allowed_formats: ['jpg', 'png', 'webp'],
          transformation: { width: 800, height: 800, crop: 'limit', quality: 'auto' },
        },
        (error, result) => (error ? reject(error) : resolve(result.secure_url)),
      )
      .end(buffer)
  })
}
