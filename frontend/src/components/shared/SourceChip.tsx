import type { SourceName } from '../../lib/types'
import { SOURCE_METADATA } from '../../lib/constants'
import { cn } from '../../lib/utils'

interface SourceChipProps {
  source: SourceName
  size?: 'sm' | 'md'
  showLabel?: boolean
}

export default function SourceChip({ source, size = 'sm', showLabel = true }: SourceChipProps) {
  const meta = SOURCE_METADATA[source]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        meta.bgClass,
        meta.textClass,
        meta.borderClass,
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
      )}
    >
      {showLabel && meta.label}
    </span>
  )
}
