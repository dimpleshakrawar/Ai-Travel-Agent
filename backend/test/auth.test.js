import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import test from 'node:test'
import { createApp } from '../dist/app.js'
import { AuthService } from '../dist/auth/service.js'
import { AuthError } from '../dist/auth/validation.js'
import { Prisma } from '../dist/generated/prisma/client.js'
import { createAuthRouter } from '../dist/routes/auth.routes.js'

const registration = {
  firstName: ' Ada ',
  lastName: ' Lovelace ',
  email: ' ADA@Example.com ',
  password: 'a long passphrase',
}

function memoryDatabase() {
  const users = new Map()
  const sessions = new Map()
  const matches = (item, where) => Object.entries(where).every(([key, value]) => item[key] === value)
  return {
    users,
    sessions,
    async $transaction(callback) { return callback(this) },
    user: {
      async findUnique({ where }) {
        return [...users.values()].find((user) => matches(user, where)) ?? null
      },
      async create({ data }) {
        if ([...users.values()].some((user) => user.email === data.email || (data.googleId && user.googleId === data.googleId))) {
          throw new Prisma.PrismaClientKnownRequestError('Duplicate account', { code: 'P2002', clientVersion: '7' })
        }
        const user = { id: randomUUID(), passwordHash: null, googleId: null, ...data }
        users.set(user.id, user)
        return user
      },
    },
    session: {
      async create({ data }) {
        sessions.set(data.tokenHash, data)
        return data
      },
      async findUnique({ where }) {
        const session = sessions.get(where.tokenHash)
        return session ? { ...session, user: users.get(session.userId) } : null
      },
      async deleteMany({ where }) {
        sessions.delete(where.tokenHash)
        return { count: 1 }
      },
    },
  }
}

async function fixture(t, verifyGoogle = async () => { throw new AuthError(401, 'Invalid Google token.') }) {
  const db = memoryDatabase()
  const service = new AuthService(() => db, verifyGoogle)
  const server = createApp(createAuthRouter(service)).listen(0, '127.0.0.1')
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
    server.closeAllConnections()
  }))
  await once(server, 'listening')
  const request = (path, body, headers = {}) => fetch(`http://127.0.0.1:${server.address().port}/api/auth/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { db, request }
}

test('registration, login, session restore and logout use hashed credentials and HTTP-only cookies', async (t) => {
  const { db, request } = await fixture(t)
  const response = await request('register', registration)
  assert.equal(response.status, 201)
  const cookie = response.headers.get('set-cookie')
  assert.match(cookie, /HttpOnly/i)
  assert.match(cookie, /SameSite=Lax/i)
  assert.match(cookie, /Max-Age=604800/)
  const { user } = await response.json()
  assert.deepEqual(Object.keys(user).sort(), ['email', 'firstName', 'id', 'lastName'])
  assert.equal(user.firstName, 'Ada')
  assert.equal(user.lastName, 'Lovelace')
  assert.equal(user.email, 'ada@example.com')
  assert.notEqual(db.users.get(user.id).passwordHash, registration.password)
  assert.match(db.users.get(user.id).passwordHash, /^scrypt\$/)
  const token = cookie.split(';')[0].split('=')[1]
  assert.equal(db.sessions.has(token), false)
  assert.equal(db.sessions.has(createHash('sha256').update(token).digest('hex')), true)
  const headers = { Cookie: cookie.split(';')[0] }
  assert.deepEqual(await (await request('me', undefined, headers)).json(), { user })

  assert.equal((await request('login', { email: user.email, password: 'wrong password' })).status, 401)
  assert.equal((await request('login', { email: 'missing@example.com', password: 'wrong password' })).status, 401)
  const login = await request('login', { email: registration.email, password: registration.password })
  assert.equal(login.status, 200)
  assert.notEqual(login.headers.get('set-cookie'), cookie)
  assert.equal((await request('register', registration)).status, 409)

  const signOut = await request('logout', {}, headers)
  assert.equal(signOut.status, 204)
  assert.match(signOut.headers.get('set-cookie'), /Expires=Thu, 01 Jan 1970/)
  assert.equal((await request('me', undefined, headers)).status, 401)
})

test('invalid inputs are rejected with field errors before accessing the database', async (t) => {
  const { db, request } = await fixture(t)
  for (const body of [
    {},
    { firstName: ' ', lastName: ' ', email: 'invalid', password: 'short' },
    { firstName: 'x'.repeat(81), lastName: 'x'.repeat(81), email: `${'x'.repeat(250)}@a.co`, password: 'x'.repeat(129) },
    { firstName: 123, lastName: [], email: {}, password: true },
  ]) {
    const response = await request('register', body)
    assert.equal(response.status, 400)
    assert.deepEqual(Object.keys((await response.json()).fields).sort(), ['email', 'firstName', 'lastName', 'password'])
  }
  assert.equal((await request('register', [])).status, 400)
  assert.equal((await request('login', { email: 'ada@example.com', password: '' })).status, 400)
  assert.equal((await request('google', { credential: '' })).status, 400)
  assert.equal((await request('google', { credential: 'x'.repeat(8193) })).status, 400)
  assert.equal(db.users.size, 0)
})

test('expired, missing and forged sessions cannot access the current user', async (t) => {
  const { db, request } = await fixture(t)
  assert.equal((await request('me')).status, 401)
  assert.equal((await request('me', undefined, { Cookie: `travelmate_session=${'0'.repeat(64)}` })).status, 401)
  const response = await request('register', registration)
  const cookie = response.headers.get('set-cookie').split(';')[0]
  for (const session of db.sessions.values()) session.expiresAt = new Date(Date.now() - 1)
  assert.equal((await request('me', undefined, { Cookie: cookie })).status, 401)
  assert.equal(db.sessions.size, 0)
})

test('Google sign-in accepts only verified identities and never silently links password accounts', async (t) => {
  let identity = {
    sub: 'google-subject', email: 'google@example.com', emailVerified: true, firstName: 'Grace', lastName: 'Hopper',
  }
  const { db, request } = await fixture(t, async (credential) => {
    assert.equal(credential, 'verified-by-google')
    return identity
  })
  const response = await request('google', { credential: 'verified-by-google', email: 'attacker@example.com' })
  assert.equal(response.status, 200)
  const { user } = await response.json()
  assert.equal(user.email, 'google@example.com')
  assert.equal(db.users.get(user.id).passwordHash, null)
  assert.equal((await request('google', { credential: 'verified-by-google' })).status, 200)
  assert.equal(db.users.size, 1)
  assert.equal((await request('login', { email: user.email, password: 'a long passphrase' })).status, 401)
  identity = { ...identity, sub: 'unverified', emailVerified: false }
  assert.equal((await request('google', { credential: 'verified-by-google' })).status, 401)
  await request('register', registration)
  identity = { ...identity, sub: 'different-subject', email: 'ada@example.com', emailVerified: true }
  assert.equal((await request('google', { credential: 'verified-by-google' })).status, 409)
})

test('invalid Google tokens and cross-origin state changes fail explicitly', async (t) => {
  const { request } = await fixture(t)
  assert.equal((await request('google', { credential: 'forged-token' })).status, 401)
  assert.equal((await request('register', registration, { Origin: 'https://untrusted.example' })).status, 403)
  assert.equal((await request('logout', {}, { Origin: 'https://untrusted.example' })).status, 403)
})

test('authentication attempts are rate limited with a JSON response', async (t) => {
  const { request } = await fixture(t)
  for (let attempt = 0; attempt < 20; attempt++) {
    assert.equal((await request('login', {})).status, 400)
  }
  const response = await request('login', {})
  assert.equal(response.status, 429)
  assert.match((await response.json()).message, /Too many/)
})
