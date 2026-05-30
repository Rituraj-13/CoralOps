import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap, Trash2 } from 'lucide-react'
import { useEvaluationHistory } from '../../hooks/useEvaluationHistory'
import VerdictBadge from '../shared/VerdictBadge'
import { formatRelativeTime } from '../../lib/utils'
import { api } from '../../lib/api'

export default function RecentEvaluationsStrip() {
  const navigate = useNavigate()
  const { data, isLoading, mutate } = useEvaluationHistory(5)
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

  const recent = (data?.evaluations ?? []).slice(0, 5)

  if (isLoading) {
    return (
      <div className="mt-2 lg:mt-0">
        <p className="text-sm font-medium mb-3 text-text-muted">Recent Evaluations</p>
        <div className="flex flex-col gap-3">
          {[1, 2, 3].map(i => (
            <div
              key={i}
              className="h-[80px] w-full rounded-lg animate-pulse bg-surface2"
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mt-2 lg:mt-0">
      <p className="text-sm font-medium mb-3 text-text-muted">Recent Evaluations</p>
      
      {recent.length === 0 ? (
        <div className="bg-surface/30 border border-border/60 border-dashed rounded-xl flex flex-col items-center justify-center text-center h-[280px]">
          <div className="w-12 h-12 rounded-full bg-surface2 flex items-center justify-center mb-4 border border-border/50">
            <Zap size={18} className="text-text-dim" />
          </div>
          <p className="text-sm text-text font-medium">No recent evaluations</p>
          <p className="text-xs text-text-dim mt-2 max-w-[200px]">Run a rollout check to see the autonomous evaluation log here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {recent.map(ev => (
            <div
              key={ev.evaluationId}
              className="w-full rounded-lg p-4 cursor-pointer border transition-all bg-surface border-border hover:border-indigo/50 min-h-[80px] relative group"
              onClick={() => navigate(`/evaluations/${ev.evaluationId}`)}
            >
              <div className="flex items-center justify-between mb-2">
                <VerdictBadge verdict={ev.verdict} size="sm" showEmoji={false} />
                {ev.coralCacheHit && <span title="Cache hit"><Zap size={13} className="text-safe" /></span>}
              </div>
              <p
                className="text-sm font-mono truncate mb-1 text-text"
                title={ev.flagKey}
              >
                {ev.flagKey}
              </p>
              <p className="text-xs text-text-dim">
                {formatRelativeTime(ev.createdAt)}
              </p>

              {/* Delete button — appears on hover */}
              <button
                onClick={e => handleDelete(e, ev.evaluationId)}
                disabled={deletingId === ev.evaluationId}
                title="Delete"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity rounded p-1"
                style={{ color: '#5A5A72' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = '#C66060' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = '#5A5A72' }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
