export type FieldErrors = Record<string, string>
export type Credentials = { email: string; password: string }
export type Registration = Credentials & { firstName: string; lastName: string }

export class AuthError extends Error {
  status: number
  fields?: FieldErrors

  constructor(
    status: number,
    message: string,
    fields?: FieldErrors,
  ) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

export function validateCredentials(body: unknown, register = false): Registration {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AuthError(400, 'A JSON object is required.')
  }
  const input = body as Record<string, unknown>
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : ''
  const password = typeof input.password === 'string' ? input.password : ''
  const firstName = typeof input.firstName === 'string' ? input.firstName.trim() : ''
  const lastName = typeof input.lastName === 'string' ? input.lastName.trim() : ''
  const fields: FieldErrors = {}
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fields.email = 'Enter a valid email address (up to 254 characters).'
  }
  if (password.length > 128 || password.length < (register ? 12 : 1)) {
    fields.password = register
      ? 'Use a password between 12 and 128 characters.'
      : 'Enter your password (up to 128 characters).'
  }
  if (register) {
    if (!firstName || firstName.length > 80) fields.firstName = 'Enter a first name between 1 and 80 characters.'
    if (!lastName || lastName.length > 80) fields.lastName = 'Enter a last name between 1 and 80 characters.'
  }
  if (Object.keys(fields).length) throw new AuthError(400, 'Please correct the highlighted fields.', fields)
  return { email, password, firstName, lastName }
}
