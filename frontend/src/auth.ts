export type User = { id: string; firstName: string; lastName: string; email: string }
export type AuthForm = { firstName: string; lastName: string; email: string; password: string }
export type FieldErrors = Partial<Record<keyof AuthForm, string>>

export function validateForm(form: AuthForm, register: boolean): FieldErrors {
  const errors: FieldErrors = {}
  const email = form.email.trim()
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Enter a valid email address (up to 254 characters).'
  }
  if (form.password.length > 128 || form.password.length < (register ? 12 : 1)) {
    errors.password = register
      ? 'Use a password between 12 and 128 characters.'
      : 'Enter your password (up to 128 characters).'
  }
  if (register) {
    if (!form.firstName.trim() || form.firstName.trim().length > 80) {
      errors.firstName = 'Enter a first name between 1 and 80 characters.'
    }
    if (!form.lastName.trim() || form.lastName.trim().length > 80) {
      errors.lastName = 'Enter a last name between 1 and 80 characters.'
    }
  }
  return errors
}

export class ApiError extends Error {
  status: number
  fields: FieldErrors

  constructor(status: number, message: string, fields: FieldErrors = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function request(path: string, body?: object, signal?: AbortSignal): Promise<unknown> {
  const response = await fetch(`/api/auth/${path}`, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  })
  if (response.status === 204) return null
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The authentication service is unavailable. Please try again later.')
  }
  const data: unknown = await response.json()
  if (!response.ok) {
    const fields: FieldErrors = {}
    if (isRecord(data) && isRecord(data.fields)) {
      for (const key of ['firstName', 'lastName', 'email', 'password'] as const) {
        if (typeof data.fields[key] === 'string') fields[key] = data.fields[key]
      }
    }
    throw new ApiError(
      response.status,
      isRecord(data) && typeof data.message === 'string' ? data.message : 'Authentication failed. Please try again.',
      fields,
    )
  }
  return data
}

export async function requestUser(path: string, body?: object, signal?: AbortSignal): Promise<User> {
  const data = await request(path, body, signal)
  const user = isRecord(data) ? data.user : undefined
  if (!isRecord(user) || typeof user.id !== 'string' || typeof user.email !== 'string' ||
      typeof user.firstName !== 'string' || typeof user.lastName !== 'string') {
    throw new Error('The authentication service returned an invalid response.')
  }
  return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName }
}

export async function logout() {
  await request('logout', {})
}
