import { Router, Request, Response } from 'express'
import { db } from '../lib/db'

const router = Router()

/**
 * GET /api/evaluations
 *
 * Returns recent evaluations for the history page.
 * Supports filtering: ?limit=20&serviceKey=checkout&verdict=BLOCK
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const limit      = Math.min(Number(req.query.limit ?? 20), 50)
    const serviceKey = req.query.serviceKey as string | undefined
    const verdict    = req.query.verdict as string | undefined

    const rows = await db.evaluation.findMany({
      where: {
        ...(serviceKey && { serviceKey: { contains: serviceKey, mode: 'insensitive' } }),
        ...(verdict    && { verdict }),
      },
      select: {
        id:            true,
        flagKey:       true,
        serviceKey:    true,
        environment:   true,
        triggerSource: true,
        riskScore:     true,
        verdict:       true,
        coralCacheHit: true,
        createdAt:     true,
      },
      orderBy: { createdAt: 'desc' },
      take:    limit,
    })

    return res.json({
      evaluations: rows.map(r => ({
        ...r,
        evaluationId: r.id,
        createdAt:    r.createdAt.toISOString(),
      })),
      total: rows.length,
    })
  } catch (error) {
    console.error('[GET /api/evaluations]', error)
    return res.status(500).json({ error: 'DB_ERROR', message: 'Failed to fetch evaluations' })
  }
})

/**
 * GET /api/evaluations/:id
 *
 * Returns the full evaluation record for the result detail page.
 * Includes the associated intervention if one exists.
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const evaluation = await db.evaluation.findUnique({
      where: { id: req.params.id },
    })

    if (!evaluation) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Evaluation not found' })
    }

    const intervention = await db.intervention.findFirst({
      where: { evaluationId: req.params.id },
    })

    return res.json({
      evaluationId:     evaluation.id,
      flagKey:          evaluation.flagKey,
      serviceKey:       evaluation.serviceKey,
      environment:      evaluation.environment,
      triggerSource:    evaluation.triggerSource,
      windowHours:      evaluation.windowHours,
      riskScore:        evaluation.riskScore,
      verdict:          evaluation.verdict,
      confidence:       Number(evaluation.confidence),
      summary:          evaluation.summary,
      coralSql:         evaluation.coralSql,
      coralExecutionMs: evaluation.coralExecutionMs,
      coralCacheHit:    evaluation.coralCacheHit,
      cacheAgeSeconds:  null, // historical records don't have live cache age
      evidence:         evaluation.evidence,
      timeline:         evaluation.timeline ?? [],
      intervention:     intervention
        ? {
            interventionId: intervention.id,
            action:         intervention.action,
            status:         intervention.status,
            dryRun:         intervention.dryRun,
            message:        intervention.message,
          }
        : null,
      createdAt: evaluation.createdAt.toISOString(),
    })
  } catch (error) {
    console.error('[GET /api/evaluations/:id]', error)
    return res.status(500).json({ error: 'DB_ERROR', message: 'Failed to fetch evaluation' })
  }
})

/**
 * DELETE /api/evaluations/:id
 *
 * Permanently deletes a single evaluation and its associated intervention.
 * Intervention must be deleted first due to the foreign key constraint.
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params

    const existing = await db.evaluation.findUnique({ where: { id } })
    if (!existing) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Evaluation not found' })
    }

    // Delete intervention first (FK constraint)
    await db.intervention.deleteMany({ where: { evaluationId: id } })
    await db.evaluation.delete({ where: { id } })

    return res.status(204).send()
  } catch (error) {
    console.error('[DELETE /api/evaluations/:id]', error)
    return res.status(500).json({ error: 'DB_ERROR', message: 'Failed to delete evaluation' })
  }
})

export default router
