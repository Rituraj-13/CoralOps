import type { EvidenceItem } from '../../lib/types'
import EvidenceCard from './EvidenceCard'

interface EvidenceGridProps {
  evidence: EvidenceItem[]
}

export default function EvidenceGrid({ evidence }: EvidenceGridProps) {
  if (evidence.length === 0) {
    return (
      <div
        className="rounded-xl p-8 text-center border"
        style={{ backgroundColor: '#212121', borderColor: '#3A3A3A' }}
      >
        <p className="text-sm" style={{ color: '#9E9E9E' }}>
          No evidence signals detected from connected sources.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {evidence.map((item, idx) => (
        <EvidenceCard key={`${item.source}-${idx}`} evidence={item} />
      ))}
    </div>
  )
}
