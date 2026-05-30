// ─── Verdict & environment types ─────────────────────────────────────────────
export type Verdict = 'SAFE' | 'PARTIAL_ROLLOUT' | 'WARN' | 'BLOCK'
export type Environment = 'production' | 'staging'
export type TriggerSource = 'manual' | 'webhook'
export type SourceName = 'launchdarkly' | 'github' | 'pagerduty' | 'sentry' | 'statuspage'
export type Severity = 'low' | 'medium' | 'high' | 'fatal'

// ─── Coral types ──────────────────────────────────────────────────────────────
export interface CoralRow {
  flag_key: string | null
  flag_enabled: boolean | string | null
  pr_title: string | null
  pr_author: string | null
  pr_merged_at: string | null
  pr_additions: number | null
  pr_deletions: number | null
  incident_title: string | null
  incident_status: string | null
  incident_urgency: string | null
  incident_started_at: string | null
  error_title: string | null
  error_level: string | null
  error_frequency: number | null
  error_first_seen: string | null
  error_last_seen: string | null
  // Statuspage.io fields (5th custom source)
  sp_incident_name: string | null
  sp_incident_status: string | null
  sp_incident_impact: string | null
  sp_incident_created_at: string | null
}

export interface ParsedIncident {
  incidentTitle: string
  incidentStatus: string
  incidentUrgency: string
  incidentStartedAt: Date | null
}

export interface ParsedPullRequest {
  prTitle: string
  prAuthor: string
  prMergedAt: Date | null
  prAdditions: number
  prDeletions: number
}

export interface ParsedSentryError {
  errorTitle: string
  errorLevel: 'error' | 'fatal'
  errorFrequency: number
  errorFirstSeen: Date | null
  errorLastSeen: Date | null
}

export interface ParsedStatuspageIncident {
  spName: string
  spStatus: string
  spImpact: string
  spCreatedAt: Date | null
}

export interface ParsedCoralData {
  incidents: ParsedIncident[]
  pullRequests: ParsedPullRequest[]
  sentryErrors: ParsedSentryError[]
  statuspageIncidents: ParsedStatuspageIncident[]
  flagEnabled: boolean
}

// ─── Evidence & timeline types ────────────────────────────────────────────────
export interface EvidenceItem {
  source: SourceName
  label: string
  value: string
  severity: Severity
  scoreContribution: number
}

export interface TimelineEvent {
  time: string           // Display string: "T-28min"
  offsetMinutes: number  // Negative integer: -28
  source: SourceName
  event: string          // "PR merged: payment-refactor (+412 lines)"
}

// ─── Intervention ─────────────────────────────────────────────────────────────
export interface InterventionResult {
  interventionId: string
  action: 'pause_rollout' | 'block_change' | 'notify_only'
  status: 'simulated' | 'applied' | 'skipped'
  dryRun: boolean
  message: string
}

// ─── Evaluation ───────────────────────────────────────────────────────────────
export interface Evaluation {
  evaluationId: string
  flagKey: string
  serviceKey: string
  environment: Environment
  triggerSource: TriggerSource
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
  createdAt: string
}

// ─── API request types ────────────────────────────────────────────────────────
export interface RunEvaluationInput {
  flagKey: string
  serviceKey: string
  environment: Environment
  windowHours?: number
  triggerSource?: TriggerSource
}
