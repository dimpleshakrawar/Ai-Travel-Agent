import { Router, type CookieOptions } from 'express'
import { rateLimit } from 'express-rate-limit'
import { AuthService, SESSION_MAX_AGE } from '../auth/service.ts'
import { AuthError, validateCredentials } from '../auth/validation.ts'

const cookieName = 'travelmate_session'
const cookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
})

export function createAuthRouter(service = new AuthService()) {
  const router = Router()
  const credentialsLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Too many authentication attempts. Please try again in 15 minutes.' },
  })

  router.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'GET' && req.headers.origin &&
        req.headers.origin !== (process.env.APP_ORIGIN ?? 'http://localhost:5173')) {
      throw new AuthError(403, 'This request origin is not allowed.')
    }
    next()
  })

  router.post('/register', credentialsLimit, async (req, res) => {
    const result = await service.register(validateCredentials(req.body, true))
    res.cookie(cookieName, result.token, { ...cookieOptions(), maxAge: SESSION_MAX_AGE })
    res.status(201).json({ user: result.user })
  })

  router.post('/login', credentialsLimit, async (req, res) => {
    const result = await service.login(validateCredentials(req.body))
    res.cookie(cookieName, result.token, { ...cookieOptions(), maxAge: SESSION_MAX_AGE })
    res.json({ user: result.user })
  })

  router.post('/google', credentialsLimit, async (req, res) => {
    const credential: unknown = req.body?.credential
    if (typeof credential !== 'string' || !credential.trim() || credential.length > 8192) {
      throw new AuthError(400, 'A Google sign-in credential is required.')
    }
    const result = await service.google(credential)
    res.cookie(cookieName, result.token, { ...cookieOptions(), maxAge: SESSION_MAX_AGE })
    res.json({ user: result.user })
  })

  router.get('/me', async (req, res) => {
    const user = await service.currentUser(req.cookies[cookieName])
    res.json({ user })
  })

  router.post('/logout', async (req, res) => {
    await service.logout(req.cookies[cookieName])
    res.clearCookie(cookieName, cookieOptions())
    res.status(204).end()
  })

  return router
}
