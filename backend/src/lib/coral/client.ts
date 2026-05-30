import { exec } from 'child_process'
import { promisify } from 'util'
import { coralCache } from './cache'
import { CORAL_QUERY_TIMEOUT_MS } from '../constants'

// Use promisify(exec) instead of execSync to avoid blocking the Node.js event loop.
// execSync would freeze all concurrent requests during a Coral query (up to 8s timeout).
const execAsync = promisify(exec)

export interface CoralQueryResult {
  rows: Record<string, unknown>[]
  executionMs: number
  rowCount: number
  cacheHit: boolean       // true → served from CoralResultCache
  cacheAgeSeconds: number | null
}

/**
 * Executes a Coral SQL query, with cache-first logic.
 *
 * Flow:
 *   1. Check CoralResultCache — return immediately on hit (cacheHit: true)
 *   2. On miss: run `coral sql "<query>" --format json` via promisify(exec)
 *   3. Populate cache with the result
 *   4. On any error: return empty rows (scoring engine treats as zero signal)
 *
 * Uses promisify(exec) (not execSync) so the event loop remains unblocked
 * while Coral fetches data from the 4 external APIs.
 */
export async function runCoralQuery(
  sql: string,
  cacheKey?: string,
): Promise<CoralQueryResult> {

  // ── Cache check ─────────────────────────────────────────────────────────────
  if (cacheKey) {
    const cached = coralCache.get(cacheKey)
    if (cached) {
      console.log(`[Coral] Cache HIT for key: ${cacheKey} (${coralCache.ageSeconds(cacheKey)}s old)`)
      return {
        rows:            cached.rows,
        executionMs:     cached.executionMs,
        rowCount:        cached.rowCount,
        cacheHit:        true,
        cacheAgeSeconds: coralCache.ageSeconds(cacheKey),
      }
    }
    console.log(`[Coral] Cache MISS for key: ${cacheKey} — executing live query`)
  }

  // ── Live Coral query ─────────────────────────────────────────────────────────
  const start = Date.now()

  try {
    // Coral SQL uses double-quote delimiters per the official CLI spec.
    // Inner double-quotes are escaped; the query is passed as a single argument.
    const escaped = sql.replace(/"/g, '\\"')
    const command = `coral sql "${escaped}" --format json`

    const { stdout } = await execAsync(command, {
      timeout: CORAL_QUERY_TIMEOUT_MS,
      env: {
        ...process.env,
        ...(process.env.CORAL_CONFIG_DIR
          ? { CORAL_CONFIG_DIR: process.env.CORAL_CONFIG_DIR }
          : {}),
      },
    })

    const raw = stdout.toString().trim()
    let parsed: unknown

    try {
      parsed = JSON.parse(raw)
    } catch {
      // Some Coral versions return newline-delimited JSON
      const lines = raw.split('\n').filter(l => l.trim())
      parsed = lines.map(l => JSON.parse(l))
    }

    const rows = Array.isArray(parsed)
      ? (parsed as Record<string, unknown>[])
      : [parsed as Record<string, unknown>]

    const executionMs = Date.now() - start
    const rowCount = rows.length

    console.log(`[Coral] Live query completed in ${executionMs}ms — ${rowCount} rows returned`)

    // ── Populate cache ──────────────────────────────────────────────────────────
    if (cacheKey) {
      coralCache.set(cacheKey, { rows, executionMs, rowCount })
    }

    return { rows, executionMs, rowCount, cacheHit: false, cacheAgeSeconds: null }

  } catch (error) {
    const executionMs = Date.now() - start
    console.error(`[Coral] Query failed after ${executionMs}ms:`, error)
    // Never throw — scoring engine treats empty rows as zero signal
    return {
      rows:            [],
      executionMs,
      rowCount:        0,
      cacheHit:        false,
      cacheAgeSeconds: null,
    }
  }
}
