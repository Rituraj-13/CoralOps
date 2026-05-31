import type { ParsedCoralData, EvidenceItem, TimelineEvent, Verdict } from '../types'

export interface RiskResult {
  score: number
  verdict: Verdict
  confidence: number
  evidence: EvidenceItem[]
  timeline: TimelineEvent[]
}

/**
 * Deterministic, rule-based risk scoring engine.
 * No ML, no historical priors — fast to build and fully explainable to judges.
 *
 * Max possible score: 100 points
 *   Incident signals:   up to 50 pts (35 active PD incident + 15 high-urgency)
 *   PR signals:         up to 30 pts (15 recent + 15 large)
 *   Sentry signals:     up to 30 pts (15 active + 15 fatal)
 *   Statuspage signal:  up to 25 pts (20 active infra incident + 5 critical impact)
 *   Score is capped at 100.
 *
 * Verdict thresholds:
 *   0–39  → SAFE
 *   40–59 → PARTIAL_ROLLOUT
 *   60–79 → WARN
 *   80+   → BLOCK
 */
function formatOffsetMinutes(offsetMin: number): string {
  if (offsetMin === 0) return 'T-0'
  const abs = Math.abs(offsetMin)
  if (abs < 60) {
    return `T-${abs}m`
  }
  const hours = Math.floor(abs / 60)
  const mins = abs % 60
  return mins > 0 ? `T-${hours}h ${mins}m` : `T-${hours}h`
}

export function computeRiskScore(data: ParsedCoralData, windowHours: number): RiskResult {
  let score = 0
  const evidence: EvidenceItem[] = []
  const timeline: TimelineEvent[] = []
  const now = Date.now()

  // ── PagerDuty Incident signals (max 50 pts) ────────────────────────────────
  const activeIncidents = data.incidents.filter(i =>
    ['triggered', 'acknowledged'].includes(i.incidentStatus)
  )

  if (activeIncidents.length > 0) {
    const inc = activeIncidents[0]
    const offsetMs = inc.incidentStartedAt ? inc.incidentStartedAt.getTime() - now : 0
    const offsetMin = Math.round(offsetMs / 60000)
    let contribution = 35

    evidence.push({
      source: 'pagerduty',
      label: 'Active Incident',
      value: `${inc.incidentTitle} · ${inc.incidentStatus}${offsetMin ? ` · started ${Math.abs(offsetMin)} min ago` : ''}`,
      severity: 'high',
      scoreContribution: 35,
    })

    if (inc.incidentUrgency === 'high') {
      contribution += 15
      evidence.push({
        source: 'pagerduty',
        label: 'High-Urgency Classification',
        value: 'Incident is marked high urgency — immediate attention required',
        severity: 'high',
        scoreContribution: 15,
      })
    }

    score += contribution

    if (inc.incidentStartedAt) {
      timeline.push({
        time: formatOffsetMinutes(offsetMin),
        offsetMinutes: offsetMin,
        source: 'pagerduty',
        event: `Incident opened: ${inc.incidentTitle}`,
      })
    }
  }

  // ── GitHub PR signals (max 30 pts) ────────────────────────────────────────
  if (data.pullRequests.length > 0) {
    const pr = data.pullRequests[0]
    const offsetMs = pr.prMergedAt ? pr.prMergedAt.getTime() - now : 0
    const offsetMin = Math.round(offsetMs / 60000)

    score += 15
    evidence.push({
      source: 'github',
      label: 'Recent PR Merged',
      value: `${pr.prTitle} · +${pr.prAdditions} additions${pr.prAuthor ? ` · by ${pr.prAuthor}` : ''}${offsetMin ? ` · ${Math.abs(offsetMin)} min ago` : ''}`,
      severity: pr.prAdditions > 400 ? 'high' : 'medium',
      scoreContribution: 15,
    })

    if (pr.prAdditions > 200) {
      score += 15
      evidence.push({
        source: 'github',
        label: 'Large PR',
        value: `${pr.prAdditions} additions — high-risk change volume (threshold: 200)`,
        severity: pr.prAdditions > 500 ? 'high' : 'medium',
        scoreContribution: 15,
      })
    }

    if (pr.prMergedAt) {
      timeline.push({
        time: formatOffsetMinutes(offsetMin),
        offsetMinutes: offsetMin,
        source: 'github',
        event: `PR merged: ${pr.prTitle} (+${pr.prAdditions} lines)`,
      })
    }
  }

  // ── Sentry error signals (max 30 pts) ─────────────────────────────────────
  const fatalErrors = data.sentryErrors.filter(e => e.errorLevel === 'fatal')

  if (data.sentryErrors.length > 0) {
    const err = data.sentryErrors[0]
    const offsetMs = err.errorLastSeen ? err.errorLastSeen.getTime() - now : 0
    const offsetMin = Math.round(offsetMs / 60000)

    score += 15
    evidence.push({
      source: 'sentry',
      label: 'Active Error Detected',
      value: `${err.errorTitle} · ×${err.errorFrequency} occurrences${offsetMin ? ` · last seen ${Math.abs(offsetMin)} min ago` : ''}`,
      severity: err.errorLevel === 'fatal' ? 'fatal' : 'high',
      scoreContribution: 15,
    })

    if (fatalErrors.length > 0) {
      score += 15
      evidence.push({
        source: 'sentry',
        label: 'Fatal Error Level',
        value: `${fatalErrors[0].errorTitle} — fatal severity, immediate investigation needed`,
        severity: 'fatal',
        scoreContribution: 15,
      })
    }

    if (err.errorLastSeen) {
      timeline.push({
        time: formatOffsetMinutes(offsetMin),
        offsetMinutes: offsetMin,
        source: 'sentry',
        event: `${err.errorLevel === 'fatal' ? 'Fatal' : ''} error spike: ${err.errorTitle} ×${err.errorFrequency}`.trim(),
      })
    }
  }

  // ── Statuspage.io signals (max 25 pts) ────────────────────────────────────
  // 5th custom source: answers "Is infrastructure currently degraded?"
  // A live statuspage incident is strong evidence the infrastructure supporting
  // this service is already compromised — rolling out more code during an
  // active outage is a high-risk action.
  if (data.statuspageIncidents.length > 0) {
    const sp = data.statuspageIncidents[0]
    const isCritical = ['major', 'critical'].includes(sp.spImpact)
    const offsetMs = sp.spCreatedAt ? sp.spCreatedAt.getTime() - now : 0
    const offsetMin = Math.round(offsetMs / 60000)

    score += 20
    evidence.push({
      source: 'statuspage',
      label: 'Active Infrastructure Incident',
      value: `${sp.spName} · status: ${sp.spStatus} · impact: ${sp.spImpact}${offsetMin ? ` · started ${Math.abs(offsetMin)} min ago` : ''}`,
      severity: isCritical ? 'fatal' : 'high',
      scoreContribution: 20,
    })

    if (isCritical) {
      score += 5
      evidence.push({
        source: 'statuspage',
        label: 'Critical/Major Impact',
        value: `${sp.spName} is classified as "${sp.spImpact}" impact — do not roll out under active outage`,
        severity: 'fatal',
        scoreContribution: 5,
      })
    }

    if (sp.spCreatedAt) {
      timeline.push({
        time: formatOffsetMinutes(offsetMin),
        offsetMinutes: offsetMin,
        source: 'statuspage',
        event: `Infra incident: ${sp.spName} (${sp.spStatus})`,
      })
    }
  }

  // ── LaunchDarkly T-0 node — always the rightmost event ────────────────────
  timeline.push({
    time: 'T-0',
    offsetMinutes: 0,
    source: 'launchdarkly',
    event: 'Flag evaluated',
  })

  // Sort by offset (most negative first = earliest event)
  timeline.sort((a, b) => a.offsetMinutes - b.offsetMinutes)

  // ── Final score and verdict ────────────────────────────────────────────────
  const finalScore = Math.min(100, score)

  let verdict: Verdict
  if (finalScore >= 80)      verdict = 'BLOCK'
  else if (finalScore >= 60) verdict = 'WARN'
  else if (finalScore >= 40) verdict = 'PARTIAL_ROLLOUT'
  else                       verdict = 'SAFE'

  // Confidence: 0.6 base + up to 0.4 based on how many sources returned signal
  const sourcesWithSignal = [
    activeIncidents.length > 0,
    data.pullRequests.length > 0,
    data.sentryErrors.length > 0,
    data.statuspageIncidents.length > 0,
  ].filter(Boolean).length

  const confidence = parseFloat((0.6 + (sourcesWithSignal / 4) * 0.4).toFixed(3))

  return { score: finalScore, verdict, confidence, evidence, timeline }
}
