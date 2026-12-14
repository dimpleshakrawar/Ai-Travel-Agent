import express, { type ErrorRequestHandler } from 'express'
import cookieParser from 'cookie-parser'
import { Prisma } from './generated/prisma/client.ts'
import { AuthError } from './auth/validation.ts'
import { createAuthRouter } from './routes/auth.routes.ts'
import healthRoutes from './routes/health.routes.ts'

export function createApp(authRouter = createAuthRouter()) {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '16kb' }))
  app.use(cookieParser())
  app.use('/health', healthRoutes)
  app.use('/api/auth', authRouter)
  const handleError: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof AuthError) {
      res.status(error.status).json({ message: error.message, fields: error.fields })
    } else if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      res.status(409).json({ message: 'This account is already registered. Please sign in.' })
    } else if (error instanceof Error && 'status' in error && (error.status === 400 || error.status === 413)) {
      res.status(error.status).json({ message: error.status === 413 ? 'Request body is too large.' : 'Invalid JSON request.' })
    } else {
      console.error('API request failed', error)
      res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' })
    }
  }
  app.use(handleError)
  return app
}

const app = createApp()

export default app
