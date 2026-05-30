import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { runEvaluation } from '../lib/evaluation/orchestrator'

const router = Router()

const RequestSchema = z.object({
  flagKey:        z.string().min(1).max(200),
  serviceKey:     z.string().min(1).max(200),
  environment:    z.enum(['production', 'staging']),
  windowHours:    z.number().int().min(1).max(24).optional().default(6),
  /**
   * When true and verdict is BLOCK, CoralOps calls the LaunchDarkly API
   * to turn the flag OFF (rollout paused) — a real, live write action.
   * Requires LAUNCHDARKLY_API_KEY, LAUNCHDARKLY_PROJECT_KEY, and
   * LAUNCHDARKLY_ENV_KEY to be configured in the backend environment.
   * Defaults to false (dry-run / simulation mode).
   */
  autonomousMode: z.boolean().optional().default(false),
})

/**
 * POST /api/evaluations/run
 *
 * Runs the full evaluation pipeline:
 *   Coral query → risk score → LLM explanation → Prisma persist → Slack alert
 *   → (optional) real LaunchDarkly API call when autonomousMode: true + verdict: BLOCK
 *
 * Returns the complete Evaluation object including coralCacheHit.
 */
router.post('/run', async (req: Request, res: Response) => {
  const parsed = RequestSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      error: 'INVALID_INPUT',
      message: parsed.error.issues[0]?.message ?? 'Invalid request body',
    })
  }

  try {
    const evaluation = await runEvaluation({
      ...parsed.data,
      triggerSource: 'manual',
    })
    return res.status(200).json(evaluation)
  } catch (error) {
    console.error('[POST /api/evaluations/run]', error)
    return res.status(500).json({
      error: 'PIPELINE_FAILED',
      message: 'Evaluation pipeline failed — check server logs',
    })
  }
})

export default router

