import { Router, Request, Response } from 'express'
import { createHmac, timingSafeEqual } from 'crypto'
import { runEvaluation } from '../lib/evaluation/orchestrator'
import { db } from '../lib/db'
import { generateUlid } from '../lib/utils'

const router = Router()

// IMPORTANT: This router uses express.raw() to parse the raw body for HMAC validation.
// It must be mounted BEFORE express.json() in src/index.ts.
router.use(require('express').raw({ type: 'application/json' }))

/**
 * Validates the LaunchDarkly webhook signature using HMAC SHA256.
 * If LAUNCHDARKLY_WEBHOOK_SECRET is not set, validation is skipped (dev mode).
 */
function validateSignature(body: string, signature: string): boolean {
  const secret = process.env.LAUNCHDARKLY_WEBHOOK_SECRET
  if (!secret) {
    console.warn('[Webhook] LAUNCHDARKLY_WEBHOOK_SECRET not set — skipping HMAC validation')
    return true
  }

  const expected = createHmac('sha256', secret).update(body).digest('hex')
  const sigBuffer = Buffer.from(signature.replace('sha256=', ''), 'hex')
  const expBuffer = Buffer.from(expected, 'hex')

  if (sigBuffer.length !== expBuffer.length) return false
  return timingSafeEqual(sigBuffer, expBuffer)
}

/**
 * POST /api/webhooks/launchdarkly
 *
 * Receives LaunchDarkly flag change events and auto-triggers an evaluation.
 * Raw body is parsed for HMAC signature validation.
 */
router.post('/', async (req: Request, res: Response) => {
  const rawBody   = req.body instanceof Buffer ? req.body.toString() : String(req.body)
  const signature = (req.headers['x-ld-signature'] as string) ?? ''

  if (!validateSignature(rawBody, signature)) {
    return res.status(401).json({
      error: 'INVALID_SIGNATURE',
      message: 'Webhook signature validation failed',
    })
  }

  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return res.status(400).json({ error: 'INVALID_PAYLOAD', message: 'Invalid JSON body' })
  }

  const flagKey    = String(payload.key ?? '')
  const envKey     = String((payload.environment as Record<string, string>)?.key ?? 'production')
  const projectKey = String((payload.project    as Record<string, string>)?.key ?? '')

  if (!flagKey) {
    return res.status(400).json({ error: 'INVALID_PAYLOAD', message: 'Missing flag key in payload' })
  }

  // Audit: record webhook receipt
  await db.auditLog.create({
    data: {
      id:           `aud_${generateUlid()}`,
      evaluationId: 'pending',
      eventType:    'webhook_received',
      payload:      { flagKey, envKey, projectKey, kind: payload.kind ? String(payload.kind) : null },
    },
  })

  // Derive service key from project key (or first segment of flag key)
  const serviceKey = projectKey || flagKey.split('-')[0]

  const evaluation = await runEvaluation({
    flagKey,
    serviceKey,
    environment:   envKey === 'production' ? 'production' : 'staging',
    triggerSource: 'webhook',
    windowHours:   6,
  })

  console.log(`[Webhook] Auto-evaluation completed for ${flagKey} → ${evaluation.verdict}`)

  return res.json({
    received:     true,
    evaluationId: evaluation.evaluationId,
    verdict:      evaluation.verdict,
    riskScore:    evaluation.riskScore,
  })
})

export default router
