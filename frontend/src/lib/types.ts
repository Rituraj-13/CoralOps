// ─── Verdict & environment types ─────────────────────────────────────────────
export type Verdict = 'SAFE' | 'PARTIAL_ROLLOUT' | 'WARN' | 'BLOCK'
export type Environment = 'production' | 'staging'
export type TriggerSource = 'manual' | 'webhook'
export type Severity = 'low' | 'medium' | 'high' | 'fatal'
export type SourceName = 'launchdarkly' | 'github' | 'pagerduty' | 'sentry' | 'statuspage'

export interface EvidenceItem {
  source: SourceName
  label: string
  value: string
  severity: Severity
  scoreContribution: number
}

export interface TimelineEvent {
  time: string          // e.g. "T-28min"
  offsetMinutes: number // negative number, e.g. -28
  source: SourceName
  event: string
}

export interface InterventionResult {
  interventionId: string
  action: 'pause_rollout' | 'block_change' | 'notify_only'
  status: 'simulated' | 'applied' | 'skipped'
  dryRun: boolean
  message: string
}

export interface Evaluation {
  evaluationId: string
  flagKey: string
  serviceKey: string
  environment: Environment
  triggerSource: TriggerSource
  windowHours?: number
  riskScore: number
  verdict: Verdict
  confidence: number
  summary: string
  coralSql: string
  coralExecutionMs: number
  coralCacheHit: boolean
  cacheAgeSeconds: number | null
  evidence: EvidenceItem[]
  timeline: TimelineEvent[]
  intervention: InterventionResult | null
  createdAt: string
}

export interface EvaluationSummary {
  evaluationId: string
  flagKey: string
  serviceKey: string
  environment: Environment
  triggerSource: TriggerSource
  riskScore: number
  verdict: Verdict
  coralCacheHit?: boolean
  createdAt: string
}

export interface RunEvaluationRequest {
  flagKey: string
  serviceKey: string
  environment: Environment
  windowHours?: number
  /**
   * When true and verdict is BLOCK, the backend calls the LaunchDarkly API
   * to turn the flag OFF. Requires LD API key + project key configured server-side.
   * Defaults to false (safe dry-run mode).
   */
  autonomousMode?: boolean
}
