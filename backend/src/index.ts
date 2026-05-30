import express from 'express'
import cors from 'cors'
import 'dotenv/config'

import evaluationsRunRouter from './routes/evaluations.run'
import evaluationsRouter from './routes/evaluations'
import webhooksLaunchDarklyRouter from './routes/webhooks.launchdarkly'
import healthRouter from './routes/health'

const app = express()
const PORT = process.env.PORT ?? 4000

// ── CORS ─────────────────────────────────────────────────────────────────────
// Must be the FIRST middleware
app.use(cors({
  origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  methods: ['GET', 'POST', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// ── Webhook route — MUST be mounted BEFORE express.json() ────────────────────
// express.raw() preserves the raw body for HMAC signature validation
app.use('/api/webhooks/launchdarkly', webhooksLaunchDarklyRouter)

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/evaluations', evaluationsRunRouter)  // POST /api/evaluations/run
app.use('/api/evaluations', evaluationsRouter)     // GET  /api/evaluations, /api/evaluations/:id
app.use('/api/health', healthRouter)          // GET  /api/health

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Express] Unhandled error:', err)
  res.status(500).json({ error: 'INTERNAL_ERROR', message: err.message })
})

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: 'Route not found' })
})

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`╔════════════════════════════════════════════╗`)
  console.log(`║  CoralOps Backend                    ║`)
  console.log(`║  Running at http://localhost:${PORT}          ║`)
  console.log(`║  Environment: ${process.env.NODE_ENV ?? 'development'}                ║`)
  console.log(`╚════════════════════════════════════════════╝`)
})

export default app
