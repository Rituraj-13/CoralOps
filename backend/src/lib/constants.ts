import type { Verdict } from './types'

export const VERDICT_THRESHOLDS: Record<Verdict, [number, number]> = {
  SAFE:            [0,  39],
  PARTIAL_ROLLOUT: [40, 59],
  WARN:            [60, 79],
  BLOCK:           [80, 100],
}

export interface ScoringRule {
  signal: string
  points: number
  label: string
}

export const SCORING_RULES: ScoringRule[] = [
  { signal: 'active_incident',    points: 35, label: 'Active incident detected' },
  { signal: 'high_urgency',       points: 15, label: 'High-urgency classification' },
  { signal: 'recent_pr',          points: 15, label: 'Recent code changes in window' },
  { signal: 'large_pr',           points: 15, label: 'Large PR: >200 additions' },
  { signal: 'sentry_errors',      points: 15, label: 'Error activity in Sentry' },
  { signal: 'fatal_sentry_error', points: 15, label: 'Fatal error level' },
]

export const CORAL_CACHE_TTL_SECONDS = 45
export const LLM_CACHE_TTL_SECONDS = 300 // 5 minutes
export const CORAL_QUERY_TIMEOUT_MS = 30000 // 30s — full 5-source JOIN takes ~10s
