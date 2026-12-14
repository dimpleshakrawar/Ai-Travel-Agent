import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import test from 'node:test'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../dist/generated/prisma/client.js'
import { createApp } from '../dist/app.js'
import { AuthService } from '../dist/auth/service.js'
import { createAuthRouter } from '../dist/routes/auth.routes.js'

test('PostgreSQL persists users, enforces email uniqueness and revokes sessions', {
  skip: !process.env.AUTH_TEST_DATABASE_URL && 'Set AUTH_TEST_DATABASE_URL to a migrated test database.',
}, async (t) => {
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.AUTH_TEST_DATABASE_URL }) })
  const email = `auth-test-${randomUUID()}@example.com`
  const server = createApp(createAuthRouter(new AuthService(() => db))).listen(0, '127.0.0.1')
  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
      server.closeAllConnections()
    })
    try {
      await db.user.deleteMany({ where: { email } })
    } finally {
      await db.$disconnect()
    }
  })
  await once(server, 'listening')
  const request = (path, body, cookie) => fetch(`http://127.0.0.1:${server.address().port}/api/auth/${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const input = { firstName: 'Ada', lastName: 'Lovelace', email, password: 'a long passphrase' }
  const response = await request('register', input)
  assert.equal(response.status, 201)
  const cookie = response.headers.get('set-cookie').split(';')[0]
  const user = await db.user.findUniqueOrThrow({ where: { email } })
  assert.match(user.passwordHash, /^scrypt\$/)
  assert.equal(await db.session.count({ where: { userId: user.id } }), 1)
  assert.equal((await request('register', { ...input, email: email.toUpperCase() })).status, 409)
  assert.equal((await request('me', undefined, cookie)).status, 200)
  assert.equal((await request('login', { email, password: input.password })).status, 200)
  assert.equal((await request('logout', {}, cookie)).status, 204)
  assert.equal((await request('me', undefined, cookie)).status, 401)
  await db.user.delete({ where: { id: user.id } })
  assert.equal(await db.session.count({ where: { userId: user.id } }), 0)
})
