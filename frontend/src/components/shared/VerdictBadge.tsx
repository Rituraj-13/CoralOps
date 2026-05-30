import type { Verdict } from '../../lib/types'
import { VERDICT_CONFIG } from '../../lib/constants'
import { cn } from '../../lib/utils'

interface VerdictBadgeProps {
  verdict: Verdict
  size?: 'sm' | 'md' | 'lg'
  showEmoji?: boolean
}

export default function VerdictBadge({ verdict, size = 'md', showEmoji = true }: VerdictBadgeProps) {
  const config = VERDICT_CONFIG[verdict]

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base font-semibold',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border',
        config.bgClass,
        config.textClass,
        config.borderClass,
        sizeClasses[size],
      )}
    >
      {showEmoji && <span>{config.emoji}</span>}
      {config.label.toUpperCase()}
    </span>
  )
}
