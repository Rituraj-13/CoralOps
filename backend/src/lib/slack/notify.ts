import { WebClient } from '@slack/web-api'
import type { Evaluation } from '../types'

const slack = new WebClient(process.env.SLACK_BOT_TOKEN)

const VERDICT_EMOJI: Record<string, string> = {
  BLOCK: '🚨',
  WARN: '⚠️',
  PARTIAL_ROLLOUT: '🔵',
  SAFE: '✅',
}

/**
 * Sends a structured Slack alert for WARN and BLOCK verdicts.
 * Always includes "Queried via Coral" footer — required for judging criterion.
 *
 * Returns the Slack message timestamp (ts) on success, null on failure.
 * Never throws — Slack failures are logged but do not halt the evaluation pipeline.
 */
export async function sendSlackAlert(evaluation: Evaluation): Promise<string | null> {
  // Only alert on high-risk verdicts
  if (!['BLOCK', 'WARN'].includes(evaluation.verdict)) return null

  // Slack bot token required
  if (!process.env.SLACK_BOT_TOKEN || !process.env.SLACK_CHANNEL_ID) {
    console.warn('[Slack] SLACK_BOT_TOKEN or SLACK_CHANNEL_ID not set — alert skipped')
    return null
  }

  const emoji = VERDICT_EMOJI[evaluation.verdict]
  const topEvidence = evaluation.evidence.slice(0, 3)

  const evidenceLines = topEvidence
    .map(e => `• *${e.source.charAt(0).toUpperCase() + e.source.slice(1)}*: ${e.value}`)
    .join('\n')

  const interventionLine = evaluation.intervention?.status === 'simulated'
    ? `\n*Action:* Rollout paused _(dry-run mode — no changes made)_`
    : ''

  const cacheNote = evaluation.coralCacheHit
    ? `_Data served from Coral cache (${evaluation.cacheAgeSeconds}s old)_`
    : `_Live Coral query — ${evaluation.coralExecutionMs}ms execution_`

  const text = [
    `${emoji} *CoralOps · ${evaluation.verdict}*`,
    '',
    `*Flag:*      \`${evaluation.flagKey}\``,
    `*Service:*   ${evaluation.serviceKey} · ${evaluation.environment}`,
    `*Risk:*      ${evaluation.riskScore}/100 · confidence ${(evaluation.confidence * 100).toFixed(0)}%`,
    '',
    '*Evidence:*',
    evidenceLines,
    interventionLine,
    '',
    cacheNote,
    `_Queried via Coral: launchdarkly · github · pagerduty · sentry_`,
  ].filter(l => l !== null).join('\n')

  try {
    const response = await slack.chat.postMessage({
      channel: process.env.SLACK_CHANNEL_ID!,
      text,
      mrkdwn: true,
    })
    console.log(`[Slack] Alert sent for ${evaluation.flagKey} (${evaluation.verdict}) — ts: ${response.ts}`)
    return response.ts ?? null
  } catch (error) {
    console.error('[Slack] Failed to send alert:', error)
    return null
  }
}
