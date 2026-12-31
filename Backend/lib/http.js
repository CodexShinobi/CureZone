export class HttpError extends Error {
  constructor(status, message, publicCode) {
    super(message)
    this.status = status
    this.publicCode = publicCode
    this.expose = true
  }
}

// Request bodies can hold objects such as {"$ne": null}. Only ever let strings through.
export const text = (value, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export const parseAddress = (value) => {
  let raw = value
  if (typeof value === 'string') {
    try { raw = JSON.parse(value) } catch { raw = { line1: value } }
  }
  return { line1: text(raw?.line1), line2: text(raw?.line2) }
}
