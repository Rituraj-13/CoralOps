import type { Evaluation } from '../../lib/types'
import RiskScoreRing from '../shared/RiskScoreRing'
import VerdictBadge from '../shared/VerdictBadge'
import LlmSummary from './LlmSummary'
import EventTimeline from './EventTimeline'
import EvidenceGrid from './EvidenceGrid'
import CoralSqlPanel from './CoralSqlPanel'
import InterventionPanel from './InterventionPanel'
import CrashingPRBanner from './CrashingPRBanner'
import type { SourceName } from '../../lib/types'
import { Zap, Webhook, MousePointerClick, Calendar } from 'lucide-react'
import { formatFullDate, formatRelativeTime } from '../../lib/utils'

interface EvaluationResultProps {
  evaluation: Evaluation
}

export default function EvaluationResult({ evaluation }: EvaluationResultProps) {
  const sources = ['launchdarkly', 'github', 'pagerduty', 'sentry'] as SourceName[]

  // Determine which sources actually have data
  const activeSources = sources.filter(s =>
    evaluation.evidence.some(e => e.source === s)
  )
  const allSources = activeSources.length > 0 ? sources : sources

  return (
    <div className="space-y-6 animate-fade-in">
      {/* ── Section 1: Verdict Header ─────────────────────────────────────────── */}
      <div
        className="rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center gap-6"
        style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A' }}
      >
        {/* Risk Score Ring */}
        <div className="flex-shrink-0">
          <RiskScoreRing
            score={evaluation.riskScore}
            verdict={evaluation.verdict}
            confidence={evaluation.confidence}
            size="lg"
          />
        </div>

        {/* Verdict details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-3">
            <VerdictBadge verdict={evaluation.verdict} size="lg" />
            {evaluation.coralCacheHit && (
              <span
                className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border font-medium"
                style={{ backgroundColor: '#14532D', color: '#4ADE80', borderColor: '#166534' }}
              >
                <Zap size={11} />
                Cache Hit · {evaluation.cacheAgeSeconds}s old
              </span>
            )}
          </div>

          <p
            className="text-lg font-mono font-semibold mb-1 truncate"
            style={{ color: '#F0F0F0' }}
          >
            {evaluation.flagKey}
          </p>
          <p className="text-sm mb-3" style={{ color: '#9E9E9E' }}>
            {evaluation.serviceKey} · {evaluation.environment}
          </p>

          {/* Confidence bar */}
          <div className="mb-4">
            <div className="flex justify-between text-xs mb-1">
              <span style={{ color: '#5A5A72' }}>Confidence</span>
              <span style={{ color: '#9E9E9E' }}>{(evaluation.confidence * 100).toFixed(0)}%</span>
            </div>
            <div className="h-1.5 rounded-full" style={{ backgroundColor: '#3A3A3A' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${evaluation.confidence * 100}%`,
                  backgroundColor: '#E5E5E5',
                  boxShadow: '0 0 8px rgba(74,74,255,0.5)',
                }}
              />
            </div>
          </div>

          {/* Meta chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border"
              style={{ color: '#9E9E9E', borderColor: '#3A3A3A', backgroundColor: '#2A2A2A' }}
            >
              {evaluation.triggerSource === 'webhook'
                ? <><Webhook size={11} /> Webhook Triggered</>
                : <><MousePointerClick size={11} /> Manual Evaluation</>
              }
            </span>
            <span
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border"
              style={{ color: '#9E9E9E', borderColor: '#3A3A3A', backgroundColor: '#2A2A2A' }}
              title={formatFullDate(evaluation.createdAt)}
            >
              <Calendar size={11} />
              {formatRelativeTime(evaluation.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {/* ── Section 2: Crash ↔ PR Correlation Banner (shown only when both signals fire) */}
      <CrashingPRBanner evidence={evaluation.evidence} />

      {/* ── Section 3: AI Explanation ─────────────────────────────────────────── */}
      <LlmSummary summary={evaluation.summary} verdict={evaluation.verdict} />

      {/* ── Section 3: Event Timeline ─────────────────────────────────────────── */}
      {evaluation.timeline && evaluation.timeline.length > 0 && (
        <EventTimeline events={evaluation.timeline} evaluatedAt={evaluation.createdAt} />
      )}

      {/* ── Section 4: Evidence Grid ──────────────────────────────────────────── */}
      <div>
        <h2 className="text-sm font-semibold mb-4" style={{ color: '#F0F0F0' }}>
          Evidence Signals
          <span
            className="ml-2 px-2 py-0.5 text-xs rounded-full"
            style={{ backgroundColor: '#2A2A2A', color: '#9E9E9E' }}
          >
            {evaluation.evidence.length} signals
          </span>
        </h2>
        <EvidenceGrid evidence={evaluation.evidence} />
      </div>

      {/* ── Section 5: Coral SQL Panel (HERO) ────────────────────────────────── */}
      <div>
        <h2 className="text-sm font-semibold mb-4" style={{ color: '#F0F0F0' }}>
          Coral Query Transparency
        </h2>
        <CoralSqlPanel
          sql={evaluation.coralSql}
          executionMs={evaluation.coralExecutionMs}
          sources={allSources}
          rowCount={evaluation.evidence.length}
          cacheHit={evaluation.coralCacheHit}
          cacheAgeSeconds={evaluation.cacheAgeSeconds}
        />
      </div>

      {/* ── Section 6: Intervention Panel (BLOCK/WARN only) ──────────────────── */}
      {evaluation.intervention && (
        <div>
          <h2 className="text-sm font-semibold mb-4" style={{ color: '#F0F0F0' }}>
            Autonomous Intervention
          </h2>
          <InterventionPanel
            intervention={evaluation.intervention}
            verdict={evaluation.verdict}
          />
        </div>
      )}

      {/* ── Section 7: Audit Footer ───────────────────────────────────────────── */}
      <div
        className="rounded-xl p-4 flex flex-wrap items-center gap-4"
        style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A' }}
      >
        <div>
          <p className="text-xs" style={{ color: '#5A5A72' }}>EVALUATION ID</p>
          <p className="text-xs font-mono mt-0.5" style={{ color: '#9E9E9E' }}>
            {evaluation.evaluationId}
          </p>
        </div>
        <div className="w-px h-8" style={{ backgroundColor: '#3A3A3A' }} />
        <div>
          <p className="text-xs" style={{ color: '#5A5A72' }}>TRIGGER</p>
          <p className="text-xs mt-0.5 capitalize" style={{ color: '#9E9E9E' }}>
            {evaluation.triggerSource}
          </p>
        </div>
        <div className="w-px h-8" style={{ backgroundColor: '#3A3A3A' }} />
        <div>
          <p className="text-xs" style={{ color: '#5A5A72' }}>CORAL QUERY</p>
          <p className="text-xs mt-0.5" style={{ color: '#9E9E9E' }}>
            {evaluation.coralCacheHit
              ? `⚡ Cache hit · ${evaluation.cacheAgeSeconds}s old`
              : `Live · ${evaluation.coralExecutionMs}ms`
            }
          </p>
        </div>
        <div className="w-px h-8" style={{ backgroundColor: '#3A3A3A' }} />
        <div>
          <p className="text-xs" style={{ color: '#5A5A72' }}>TIMESTAMP</p>
          <p className="text-xs mt-0.5" style={{ color: '#9E9E9E' }}>
            {formatFullDate(evaluation.createdAt)}
          </p>
        </div>
      </div>
    </div>
  )
}
