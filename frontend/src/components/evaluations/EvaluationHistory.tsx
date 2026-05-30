import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { RefreshCw, Filter, Zap, Webhook, MousePointerClick, Trash2 } from 'lucide-react'
import { useEvaluationHistory } from '../../hooks/useEvaluationHistory'
import VerdictBadge from '../shared/VerdictBadge'
import RiskScoreRing from '../shared/RiskScoreRing'
import type { Verdict } from '../../lib/types'
import { formatRelativeTime, formatFullDate } from '../../lib/utils'
import { VERDICT_CONFIG } from '../../lib/constants'
import { api } from '../../lib/api'

const VERDICT_FILTERS: (Verdict | 'ALL')[] = ['ALL', 'BLOCK', 'WARN', 'PARTIAL_ROLLOUT', 'SAFE']

export default function EvaluationHistory() {
  const navigate = useNavigate()
  const { data, isLoading, mutate } = useEvaluationHistory(50)
  const [serviceFilter, setServiceFilter] = useState('')
  const [verdictFilter, setVerdictFilter] = useState<Verdict | 'ALL'>('ALL')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation()
    if (!confirm('Delete this evaluation? This cannot be undone.')) return
    setDeletingId(id)
    try {
      await api.deleteEvaluation(id)
      await mutate()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to delete')
    } finally {
      setDeletingId(null)
    }
  }

  const evaluations = data?.evaluations ?? []

  const filtered = evaluations.filter(ev => {
    const matchService = !serviceFilter ||
      ev.serviceKey.toLowerCase().includes(serviceFilter.toLowerCase()) ||
      ev.flagKey.toLowerCase().includes(serviceFilter.toLowerCase())
    const matchVerdict = verdictFilter === 'ALL' || ev.verdict === verdictFilter
    return matchService && matchVerdict
  })

  return (
    <div>
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Text search */}
        <input
          type="text"
          placeholder="Filter by service or flag..."
          value={serviceFilter}
          onChange={e => setServiceFilter(e.target.value)}
          className="flex-1 min-w-48"
          style={{
            backgroundColor: '#212121',
            border: '1px solid #3A3A3A',
            color: '#F0F0F0',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '14px',
            outline: 'none',
          }}
          onFocus={e => { e.target.style.borderColor = '#E5E5E5' }}
          onBlur={e => { e.target.style.borderColor = '#3A3A3A' }}
        />

        {/* Verdict pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {VERDICT_FILTERS.map(v => {
            const isActive = verdictFilter === v
            const config = v !== 'ALL' ? VERDICT_CONFIG[v] : null

            return (
              <button
                key={v}
                onClick={() => setVerdictFilter(v)}
                className="px-3 py-1.5 text-xs rounded-full border font-medium transition-all"
                style={isActive ? {
                  backgroundColor: config?.bgClass ? config.color + '22' : '#E5E5E522',
                  color: config?.color ?? '#E5E5E5',
                  borderColor: config?.color ?? '#E5E5E5',
                } : {
                  backgroundColor: 'transparent',
                  color: '#9E9E9E',
                  borderColor: '#3A3A3A',
                }}
              >
                {v === 'PARTIAL_ROLLOUT' ? 'PARTIAL' : v}
              </button>
            )
          })}
        </div>

        {/* Auto-refresh indicator */}
        <div className="flex items-center gap-1.5 ml-auto">
          <div
            className="rounded-full animate-pulse"
            style={{ width: '6px', height: '6px', backgroundColor: '#E5E5E5' }}
          />
          <span className="text-xs" style={{ color: '#5A5A72' }}>Auto-refreshing every 15s</span>
          <button onClick={() => mutate()} style={{ color: '#5A5A72' }}>
            <RefreshCw size={12} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A' }}
      >
        {/* Header */}
        <div
          className="grid text-xs font-medium px-5 py-3 border-b"
          style={{
            gridTemplateColumns: '2fr 1.5fr 100px 80px 140px 110px 90px 44px',
            borderColor: '#3A3A3A',
            backgroundColor: '#2A2A2A',
            color: '#5A5A72',
          }}
        >
          <span>FLAG KEY</span>
          <span>SERVICE</span>
          <span>ENV</span>
          <span>SCORE</span>
          <span>VERDICT</span>
          <span>TRIGGER</span>
          <span>TIME</span>
          <span></span>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="p-8 text-center">
            <RefreshCw size={24} className="animate-spin mx-auto mb-3" style={{ color: '#E5E5E5' }} />
            <p className="text-sm" style={{ color: '#9E9E9E' }}>Loading evaluations...</p>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && filtered.length === 0 && (
          <div className="p-12 text-center">
            <div
              className="mx-auto mb-4 rounded-full flex items-center justify-center"
              style={{ width: '64px', height: '64px', backgroundColor: '#2A2A2A' }}
            >
              <Filter size={28} style={{ color: '#5A5A72' }} />
            </div>
            <p className="text-sm font-medium mb-2" style={{ color: '#9E9E9E' }}>
              No evaluations found
            </p>
            <p className="text-xs" style={{ color: '#5A5A72' }}>
              {serviceFilter || verdictFilter !== 'ALL'
                ? 'Try clearing your filters'
                : 'Run your first evaluation →'
              }
            </p>
          </div>
        )}

        {/* Rows */}
        {!isLoading && filtered.map((ev, idx) => (
          <div
            key={ev.evaluationId}
            className="grid items-center px-5 py-3 border-b cursor-pointer transition-colors"
            style={{
              gridTemplateColumns: '2fr 1.5fr 100px 80px 140px 110px 90px 44px',
              borderColor: '#3A3A3A',
              height: '56px',
              backgroundColor: idx % 2 === 0 ? '#212121' : '#111118',
            }}
            onClick={() => navigate(`/evaluations/${ev.evaluationId}`)}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = '#2A2A2A' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = idx % 2 === 0 ? '#212121' : '#111118' }}
          >
            {/* Flag key */}
            <span
              className="text-sm font-mono truncate"
              style={{ color: '#F0F0F0' }}
              title={ev.flagKey}
            >
              {ev.flagKey.length > 24 ? ev.flagKey.slice(0, 24) + '…' : ev.flagKey}
            </span>

            {/* Service */}
            <span className="text-sm truncate" style={{ color: '#9E9E9E' }}>
              {ev.serviceKey}
            </span>

            {/* Environment */}
            <span>
              <span
                className="px-2 py-0.5 text-xs rounded-full border"
                style={ev.environment === 'production'
                  ? { color: '#FCA5A5', borderColor: '#7F1D1D', backgroundColor: '#450A0A' }
                  : { color: '#93C5FD', borderColor: '#1E40AF', backgroundColor: '#1E3A5F' }
                }
              >
                {ev.environment === 'production' ? 'prod' : 'staging'}
              </span>
            </span>

            {/* Score ring (small) */}
            <div>
              <RiskScoreRing score={ev.riskScore} verdict={ev.verdict} size="sm" />
            </div>

            {/* Verdict */}
            <div className="flex items-center gap-1.5">
              <VerdictBadge verdict={ev.verdict} size="sm" />
              {ev.coralCacheHit && (
                <span title="Cache hit"><Zap size={11} style={{ color: '#4ADE80' }} /></span>
              )}
            </div>

            {/* Trigger */}
            <span className="flex items-center gap-1 text-xs" style={{ color: '#9E9E9E' }}>
              {ev.triggerSource === 'webhook'
                ? <><Webhook size={11} /> Webhook</>
                : <><MousePointerClick size={11} /> Manual</>
              }
            </span>

            {/* Time */}
            <span
              className="text-xs"
              style={{ color: '#9E9E9E' }}
              title={formatFullDate(ev.createdAt)}
            >
              {formatRelativeTime(ev.createdAt)}
            </span>

            {/* Delete */}
            <button
              onClick={e => handleDelete(e, ev.evaluationId)}
              disabled={deletingId === ev.evaluationId}
              title="Delete evaluation"
              className="flex items-center justify-center rounded-md transition-colors"
              style={{
                width: '28px', height: '28px',
                color: deletingId === ev.evaluationId ? '#5A5A72' : '#5A5A72',
                backgroundColor: 'transparent',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#C66060' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#5A5A72' }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Count */}
      {!isLoading && (
        <p className="text-xs mt-3 text-right" style={{ color: '#5A5A72' }}>
          Showing {filtered.length} of {evaluations.length} evaluations
        </p>
      )}
    </div>
  )
}
