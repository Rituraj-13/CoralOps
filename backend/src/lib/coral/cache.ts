import { CORAL_CACHE_TTL_SECONDS } from '../constants'

// ─── Coral result cache ───────────────────────────────────────────────────────
// Demonstrates Coral's caching capability to judges.
// Cache key: "coral:{flagKey}:{serviceKey}:{windowHours}h"
// TTL: 45 seconds — short enough to reflect near-real-time data,
//      long enough to show a visible cache hit when the same flag is checked twice.

interface CoralCacheEntry {
  rows: Record<string, unknown>[]
  executionMs: number
  rowCount: number
  cachedAt: number
}

class CoralResultCache {
  private store = new Map<string, CoralCacheEntry>()
  private readonly TTL_MS = CORAL_CACHE_TTL_SECONDS * 1000

  /**
   * Returns cached entry if it exists and has not expired.
   * Deletes and returns null if expired.
   */
  get(key: string): CoralCacheEntry | null {
    const entry = this.store.get(key)
    if (!entry) return null
    if (Date.now() - entry.cachedAt > this.TTL_MS) {
      this.store.delete(key)
      return null
    }
    return entry
  }

  /**
   * Stores a new cache entry with the current timestamp.
   */
  set(key: string, value: Omit<CoralCacheEntry, 'cachedAt'>): void {
    this.store.set(key, { ...value, cachedAt: Date.now() })
  }

  /**
   * Builds the cache key for a given flag + service + window combination.
   */
  buildKey(flagKey: string, serviceKey: string, windowHours: number): string {
    return `coral:${flagKey}:${serviceKey}:${windowHours}h`
  }

  /**
   * Returns age in seconds of the cached entry, or null if not in cache.
   */
  ageSeconds(key: string): number | null {
    const entry = this.store.get(key)
    if (!entry) return null
    return Math.floor((Date.now() - entry.cachedAt) / 1000)
  }

  /**
   * Removes a specific cache entry (e.g., after a webhook-triggered invalidation).
   */
  invalidate(key: string): void {
    this.store.delete(key)
  }

  /**
   * Returns the number of currently active (non-expired) cache entries.
   */
  size(): number {
    const now = Date.now()
    let count = 0
    for (const entry of this.store.values()) {
      if (now - entry.cachedAt <= this.TTL_MS) count++
    }
    return count
  }
}

// Singleton — shared across all requests in the same Node.js process
export const coralCache = new CoralResultCache()
