import assert from 'node:assert/strict'
import test from 'node:test'
import { ApiError, logout, requestUser, validateForm } from '../src/auth.ts'

const form = { firstName: ' Ada ', lastName: ' Lovelace ', email: ' ada@example.com ', password: 'a long passphrase' }

test('registration validates required names, email and password bounds', () => {
  assert.deepEqual(validateForm(form, true), {})
  const errors = validateForm({ firstName: ' ', lastName: '', email: 'invalid', password: 'short' }, true)
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'firstName', 'lastName', 'password'])
  assert.deepEqual(Object.keys(validateForm({
    firstName: 'x'.repeat(81), lastName: 'x'.repeat(81), email: `${'x'.repeat(250)}@a.co`, password: 'x'.repeat(129),
  }, true)).sort(), ['email', 'firstName', 'lastName', 'password'])
  assert.deepEqual(validateForm({ ...form, password: 'x'.repeat(12) }, true), {})
  assert.deepEqual(validateForm({ ...form, password: 'x'.repeat(128) }, true), {})
})

test('login does not require names or enforce a new password policy', () => {
  assert.deepEqual(validateForm({ ...form, firstName: '', lastName: '', password: 'existing' }, false), {})
  assert.ok(validateForm({ ...form, password: '' }, false).password)
})

test('API client sends cookies and surfaces validation, network and malformed response errors', async (t) => {
  const user = { id: 'id', firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/auth/login')
    assert.equal(options.credentials, 'same-origin')
    assert.equal(options.method, 'POST')
    return Response.json({ user })
  })
  assert.deepEqual(await requestUser('login', form), user)

  t.mock.method(globalThis, 'fetch', async () => Response.json({
    message: 'Invalid input', fields: { email: 'Invalid email', unexpected: 'ignore' },
  }, { status: 400 }))
  await assert.rejects(requestUser('register', form), (error) =>
    error instanceof ApiError && error.status === 400 && error.fields.email === 'Invalid email')

  t.mock.method(globalThis, 'fetch', async () => Response.json({ user: { id: 'id' } }))
  await assert.rejects(requestUser('me'), /invalid response/)
  t.mock.method(globalThis, 'fetch', async () => new Response('<html>Unavailable</html>', { status: 502 }))
  await assert.rejects(requestUser('me'), /unavailable/)
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Network unavailable') })
  await assert.rejects(requestUser('me'), /Network unavailable/)
})

test('logout uses a cookie-authenticated POST', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/auth/logout')
    assert.equal(options.method, 'POST')
    assert.equal(options.credentials, 'same-origin')
    return new Response(null, { status: 204 })
  })
  await logout()
})
