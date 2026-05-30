import { monotonicFactory } from 'ulid'

const ulid = monotonicFactory()

/**
 * Generates a monotonically increasing ULID string.
 * Used as the unique ID prefix for evaluations, interventions, and audit logs.
 */
export function generateUlid(): string {
  return ulid()
}

/**
 * Returns a human-readable relative time string.
 * e.g. "just now", "5 minutes ago", "2 hours ago", "3 days ago"
 */
export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const diffMs = Date.now() - d.getTime()
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin < 1)   return 'just now'
  if (diffMin < 60)  return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24)   return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`
  const diffDay = Math.floor(diffHr / 24)
  return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`
}
