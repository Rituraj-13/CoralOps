import { Sparkles, AlertCircle } from 'lucide-react'
import type { Verdict } from '../../lib/types'
import { VERDICT_CONFIG } from '../../lib/constants'

interface LlmSummaryProps {
  summary: string
  verdict: Verdict
  isLoading?: boolean
}

export default function LlmSummary({ summary, verdict, isLoading }: LlmSummaryProps) {
  const config = VERDICT_CONFIG[verdict]

  if (isLoading) {
    return (
      <div
        className="rounded-xl p-5 border-l-4"
        style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A', borderLeftColor: '#E5E5E5', borderLeftWidth: '4px' }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles size={14} style={{ color: '#9E9E9E' }} />
          <span className="text-sm font-medium" style={{ color: '#9E9E9E' }}>AI Risk Assessment</span>
        </div>
        <div className="space-y-2 animate-pulse">
          <div className="h-4 rounded" style={{ backgroundColor: '#3A3A3A', width: '95%' }} />
          <div className="h-4 rounded" style={{ backgroundColor: '#3A3A3A', width: '80%' }} />
          <div className="h-4 rounded" style={{ backgroundColor: '#3A3A3A', width: '65%' }} />
        </div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div
        className="rounded-xl p-5 flex items-center gap-3"
        style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A' }}
      >
        <AlertCircle size={16} style={{ color: '#9E9E9E' }} />
        <p className="text-sm" style={{ color: '#9E9E9E' }}>AI explanation unavailable.</p>
      </div>
    )
  }

  return (
    <div
      className="rounded-xl p-5"
      style={{
        backgroundColor: '#212121',
        border: `1px solid #3A3A3A`,
        borderLeft: `4px solid ${config.color}`,
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        <Sparkles size={14} style={{ color: '#9E9E9E' }} />
        <span className="text-sm font-medium" style={{ color: '#9E9E9E' }}>AI Risk Assessment</span>
        <span
          className="px-2 py-0.5 text-xs rounded-full"
          style={{ backgroundColor: '#2A2A2A', color: '#5A5A72' }}
        >
          Groq · llama-3.3-70b
        </span>
      </div>
      <p className="text-xs mb-3" style={{ color: '#5A5A72', fontStyle: 'italic' }}>
        AI translates the deterministic risk score into plain English — scoring itself uses no AI.
      </p>
      <p className="text-sm leading-relaxed" style={{ color: '#F0F0F0', lineHeight: '1.7' }}>
        {summary}
      </p>
    </div>
  )
}
