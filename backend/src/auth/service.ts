import { createHash, randomBytes } from 'node:crypto'
import { OAuth2Client } from 'google-auth-library'
import { createDatabaseClient } from '../database/client.ts'
import type { PrismaClient, User } from '../generated/prisma/client.ts'
import { hashPassword, verifyPassword } from './password.ts'
import { AuthError, type Credentials, type Registration } from './validation.ts'

export const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000
const googleClient = new OAuth2Client()
let database: PrismaClient | undefined
const getDatabase = () => database ??= createDatabaseClient()
const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex')

export type GoogleIdentity = {
  sub: string
  email: string
  emailVerified: boolean
  firstName: string
  lastName: string
}

export async function verifyGoogleCredential(credential: string): Promise<GoogleIdentity> {
  const audience = process.env.GOOGLE_CLIENT_ID
  if (!audience) throw new AuthError(503, 'Google sign-in is not configured.')
  // Fetch failures are server errors, not invalid user credentials.
  await googleClient.getFederatedSignonCertsAsync()
  let payload
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience })
    payload = ticket.getPayload()
  } catch {
    throw new AuthError(401, 'Google sign-in could not be verified. Please try again.')
  }
  if (!payload?.sub || !payload.email || !payload.email_verified) {
    throw new AuthError(401, 'A verified Google email address is required.')
  }
  return {
    sub: payload.sub,
    email: payload.email,
    emailVerified: payload.email_verified,
    firstName: (payload.given_name ?? payload.name ?? 'Google user').slice(0, 80),
    lastName: (payload.family_name ?? '').slice(0, 80),
  }
}

export const publicUser = (user: User) => ({
  id: user.id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
})

export class AuthService {
  private db: () => PrismaClient
  private verifyGoogle: (credential: string) => Promise<GoogleIdentity>

  constructor(
    db: () => PrismaClient = getDatabase,
    verifyGoogle: (credential: string) => Promise<GoogleIdentity> = verifyGoogleCredential,
  ) {
    this.db = db
    this.verifyGoogle = verifyGoogle
  }

  async register(input: Registration) {
    const passwordHash = await hashPassword(input.password)
    return this.db().$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { firstName: input.firstName, lastName: input.lastName, email: input.email, passwordHash },
      })
      return this.createSession(user, tx)
    })
  }

  async login(input: Credentials) {
    const user = await this.db().user.findUnique({ where: { email: input.email } })
    // Keep password work equivalent for missing accounts and Google-only accounts.
    const dummyHash = `scrypt$00000000000000000000000000000000$${'0'.repeat(128)}`
    const matches = await verifyPassword(input.password, user?.passwordHash ?? dummyHash)
    if (!user?.passwordHash || !matches) throw new AuthError(401, 'Invalid email or password.')
    return this.createSession(user)
  }

  async google(credential: string) {
    const identity = await this.verifyGoogle(credential)
    if (!identity.emailVerified) throw new AuthError(401, 'A verified Google email address is required.')
    return this.db().$transaction(async (tx) => {
      let user = await tx.user.findUnique({ where: { googleId: identity.sub } })
      if (!user) {
        const email = identity.email.trim().toLowerCase()
        const existing = await tx.user.findUnique({ where: { email } })
        if (existing) {
          throw new AuthError(409, 'This email is already registered. Sign in with your password instead.')
        }
        user = await tx.user.create({
          data: { email, googleId: identity.sub, firstName: identity.firstName, lastName: identity.lastName },
        })
      }
      return this.createSession(user, tx)
    })
  }

  private async createSession(user: User, db: Pick<PrismaClient, 'session'> = this.db()) {
    const token = randomBytes(32).toString('hex')
    await db.session.create({
      data: { tokenHash: tokenHash(token), userId: user.id, expiresAt: new Date(Date.now() + SESSION_MAX_AGE) },
    })
    return { user: publicUser(user), token }
  }

  async currentUser(token: unknown) {
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) {
      throw new AuthError(401, 'Please sign in to continue.')
    }
    const session = await this.db().session.findUnique({
      where: { tokenHash: tokenHash(token) },
      include: { user: true },
    })
    if (!session) throw new AuthError(401, 'Please sign in to continue.')
    if (session.expiresAt.getTime() <= Date.now()) {
      await this.db().session.deleteMany({ where: { tokenHash: tokenHash(token) } })
      throw new AuthError(401, 'Your session has expired. Please sign in again.')
    }
    return publicUser(session.user)
  }

  async logout(token: unknown) {
    if (typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)) {
      await this.db().session.deleteMany({ where: { tokenHash: tokenHash(token) } })
    }
  }
}
