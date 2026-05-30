import { Router, Request, Response } from 'express'
import { db } from '../lib/db'
import { runCoralQuery } from '../lib/coral/client'
import { buildHealthQuery } from '../lib/coral/queries'
import { coralCache } from '../lib/coral/cache'
import { CORAL_CACHE_TTL_SECONDS } from '../lib/constants'

const router = Router()

/**
 * GET /api/health
 *
 * Returns system health status:
 *  - DB connectivity (via Prisma $queryRaw SELECT 1)
 *  - Coral source availability (via coral.tables schema query)
 *  - Cache stats
 */
router.get('/', async (_req: Request, res: Response) => {
  let dbStatus: 'connected' | 'error' = 'error'
  let dbError: string | undefined

  try {
    await db.$queryRaw`SELECT 1`
    dbStatus = 'connected'
  } catch (err) {
    dbError = String(err)
  }

  let coralSources: string[] = []
  let coralError: string | undefined

  try {
    const { rows } = await runCoralQuery(buildHealthQuery())
    coralSources = rows.map(r => String(r.schema_name)).filter(Boolean)
  } catch (err) {
    coralError = String(err)
  }

  const status = dbStatus === 'connected' ? 'ok' : 'degraded'

  return res.status(status === 'ok' ? 200 : 503).json({
    status,
    db: dbStatus,
    ...(dbError ? { db_error: dbError } : {}),
    coral_sources:     coralSources,
    coral_source_count: coralSources.length,
    coral_cache_ttl_s: CORAL_CACHE_TTL_SECONDS,
    coral_cache_entries: coralCache.size(),
    ...(coralError ? { coral_error: coralError } : {}),
    timestamp: new Date().toISOString(),
  })
})

export default router
