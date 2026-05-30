import { runCoralQuery } from '../coral/client'
import { buildRiskQuery } from '../coral/queries'
import { coralCache } from '../coral/cache'
import { parseCoralRows } from '../coral/parser'
import { computeRiskScore } from '../scoring/engine'
import { generateRiskExplanation } from '../llm/groq'
import { sendSlackAlert } from '../slack/notify'
import { pauseRollout } from '../launchdarkly/intervention'
import { db } from '../db'
import { generateUlid } from '../utils'
import type { Evaluation, Environment, TriggerSource, InterventionResult } from '../types'

interface OrchestratorInput {
  flagKey: string
  serviceKey: string
  environment: Environment
  windowHours?: number
  triggerSource?: TriggerSource
  /** When true and verdict is BLOCK, calls the LaunchDarkly API to turn the flag OFF. */
  autonomousMode?: boolean
}

/**
 * Main evaluation pipeline — 7 steps:
 *  1. Build Coral SQL + check cache
 *  2. Parse raw rows into typed domain objects
 *  3. Compute deterministic risk score
 *  4. Generate LLM explanation (Groq)
 *  5. Persist evaluation via Prisma
 *  6. Write audit log
 *  7. WARN/BLOCK: create intervention + send Slack alert + write audit logs
 */
export async function runEvaluation(input: OrchestratorInput): Promise<Evaluation> {
  const {
    flagKey,
    serviceKey,
    environment,
    windowHours = 6,
    triggerSource = 'manual',
    autonomousMode = false,
  } = input

  // ── Step 1: Build Coral query + check cache ──────────────────────────────────
  const sql = buildRiskQuery({ flagKey, serviceKey, windowHours })
  const cacheKey = coralCache.buildKey(flagKey, serviceKey, windowHours)
  const { rows, executionMs, rowCount, cacheHit, cacheAgeSeconds } =
    await runCoralQuery(sql, cacheKey)

  // ── Step 2: Parse raw Coral rows ────────────────────────────────────────────
  const parsed = parseCoralRows(rows)

  // ── Step 3: Compute deterministic risk score ─────────────────────────────────
  const { score, verdict, confidence, evidence, timeline } =
    computeRiskScore(parsed, windowHours)

  // ── Step 4: Generate LLM explanation ────────────────────────────────────────
  const summary = await generateRiskExplanation({
    flagKey, serviceKey, environment,
    riskScore: score, verdict, evidence,
  })

  // ── Step 5: Persist evaluation (Prisma) ──────────────────────────────────────
  const evaluationId = `eval_${generateUlid()}`

  await db.evaluation.create({
    data: {
      id:               evaluationId,
      flagKey,
      serviceKey,
      environment,
      triggerSource,
      windowHours,
      riskScore:        score,
      verdict,
      confidence,
      summary,
      coralSql:         sql,
      coralExecutionMs: executionMs,
      coralCacheHit:    cacheHit,
      evidence:         evidence as object,
      timeline:         timeline as object,
    },
  })

  // ── Step 6: Write audit log ──────────────────────────────────────────────────
  await db.auditLog.create({
    data: {
      id:           `aud_${generateUlid()}`,
      evaluationId,
      eventType:    'evaluation_created',
      payload:      { score, verdict, rowCount, executionMs, cacheHit, cacheAgeSeconds },
    },
  })

  // ── Step 7: WARN/BLOCK intervention + Slack alert ───────────────────────────
  let intervention: InterventionResult | null = null

  if (['BLOCK', 'WARN'].includes(verdict)) {
    const interventionId = `int_${generateUlid()}`
    const action = verdict === 'BLOCK' ? 'pause_rollout' : 'notify_only'

    // ── Autonomous intervention: call real LaunchDarkly API ──────────────────
    let status: 'simulated' | 'applied' | 'skipped' = 'simulated'
    let dryRun = true
    let message: string

    if (autonomousMode && verdict === 'BLOCK') {
      console.log(`[Orchestrator] Autonomous mode enabled — calling LaunchDarkly API to pause flag "${flagKey}"`)
      const ldResult = await pauseRollout(flagKey, undefined, environment)

      if (ldResult.applied) {
        status  = 'applied'
        dryRun  = false
        message = ldResult.message
      } else {
        // API call failed or not configured — fall back to dry-run
        status  = 'simulated'
        dryRun  = true
        message = `Autonomous intervention attempted but fell back to dry-run: ${ldResult.message}`
      }
    } else if (verdict === 'BLOCK') {
      message = 'Rollout pause would have been executed. Autonomous intervention is disabled — no changes were made to LaunchDarkly.'
    } else {
      message = 'Notification sent to #eng-deploys. No automated flag changes made.'
    }

    await db.intervention.create({
      data: {
        id: interventionId,
        evaluationId,
        action,
        status,
        dryRun,
        message,
      },
    })

    intervention = { interventionId, action, status, dryRun, message }

    // Build the full Evaluation object to pass to Slack
    const evalForSlack: Evaluation = {
      evaluationId, flagKey, serviceKey, environment, triggerSource,
      riskScore: score, verdict, confidence, summary, coralSql: sql,
      coralExecutionMs: executionMs, coralCacheHit: cacheHit, cacheAgeSeconds,
      evidence, timeline, intervention,
      createdAt: new Date().toISOString(),
    }

    const slackTs = await sendSlackAlert(evalForSlack)

    await db.auditLog.create({
      data: {
        id:           `aud_${generateUlid()}`,
        evaluationId,
        eventType:    'alert_sent',
        payload:      { slackTs, channel: process.env.SLACK_CHANNEL_ID ?? '' },
      },
    })

    if (verdict === 'BLOCK') {
      await db.auditLog.create({
        data: {
          id:           `aud_${generateUlid()}`,
          evaluationId,
          eventType:    'intervention_triggered',
          payload:      { interventionId, action, status: 'simulated', dryRun: true },
        },
      })
    }
  }

  return {
    evaluationId, flagKey, serviceKey, environment, triggerSource,
    riskScore: score, verdict, confidence, summary, coralSql: sql,
    coralExecutionMs: executionMs, coralCacheHit: cacheHit,
    cacheAgeSeconds: cacheHit ? cacheAgeSeconds : null,
    evidence, timeline, intervention,
    createdAt: new Date().toISOString(),
  }
}
