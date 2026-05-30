import { LLM_CACHE_TTL_SECONDS } from '../constants'

// ─── In-memory TTL cache for LLM responses ───────────────────────────────────
// Keyed by: flagKey + verdict + riskScore
// TTL: 5 minutes — prevents hitting Groq for identical evaluation outputs

interface CacheEntry {
  value: string
  expiresAt: number
}

class InMemoryTTLCache {
  private store = new Map<string, CacheEntry>()

  get(key: string): string | null {
    const entry = this.store.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }
    return entry.value
  }

  set(key: string, value: string, ttlSeconds = LLM_CACHE_TTL_SECONDS): void {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
    })
  }

  has(key: string): boolean {
    return this.get(key) !== null
  }
}

export const llmCache = new InMemoryTTLCache()
