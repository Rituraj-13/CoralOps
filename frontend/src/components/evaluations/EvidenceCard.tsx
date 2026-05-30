import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import type { EvidenceItem } from '../../lib/types'
import { SOURCE_METADATA, SEVERITY_CONFIG } from '../../lib/constants'
import SourceChip from '../shared/SourceChip'

interface EvidenceCardProps {
  evidence: EvidenceItem
}

export default function EvidenceCard({ evidence }: EvidenceCardProps) {
  const [expanded, setExpanded] = useState(false)
  const meta = SOURCE_METADATA[evidence.source]
  const severity = SEVERITY_CONFIG[evidence.severity]

  return (
    <div
      className="rounded-xl p-4 border-l-2 cursor-pointer hover:brightness-110 transition-all"
      style={{
        backgroundColor: '#212121',
        border: `1px solid ${meta.color}26`,
        borderLeftColor: meta.color,
        borderLeftWidth: '3px',
      }}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <SourceChip source={evidence.source} size="sm" />
        <span
          className="px-2 py-0.5 text-xs rounded-full font-medium"
          style={{
            backgroundColor: severity.bgClass.includes('bg-[') ? `${meta.color}22` : undefined,
            color: severity.textClass.includes('text-[') ? '#9E9E9E' : undefined,
          }}
        >
          <span className={severity.textClass}>{severity.label}</span>
        </span>
      </div>

      {/* Body */}
      <p className="text-sm font-medium mb-1" style={{ color: '#F0F0F0' }}>
        {evidence.label}
      </p>
      <p className="text-sm leading-relaxed" style={{ color: '#9E9E9E' }}>
        {evidence.value}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t" style={{ borderColor: '#3A3A3A' }}>
        <p className="text-xs" style={{ color: '#5A5A72' }}>
          Contributed <span style={{ color: meta.color }}>+{evidence.scoreContribution} pts</span> to risk score
        </p>
        <button className="text-xs flex items-center gap-1" style={{ color: '#5A5A72' }}>
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {expanded ? 'Hide' : 'Raw'}
        </button>
      </div>

      {/* Raw JSON expansion */}
      {expanded && (
        <pre
          className="mt-3 p-3 rounded-lg text-xs overflow-x-auto"
          style={{
            backgroundColor: '#2A2A2A',
            color: '#9E9E9E',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {JSON.stringify(evidence, null, 2)}
        </pre>
      )}
    </div>
  )
}
