import useSWR from 'swr'
import { api } from '../lib/api'
import type { EvaluationSummary } from '../lib/types'

interface HistoryResponse {
  evaluations: EvaluationSummary[]
  total: number
}

export function useEvaluationHistory(limit = 50) {
  return useSWR<HistoryResponse>(
    `evaluations:${limit}`,
    () => api.getEvaluations({ limit }),
    { refreshInterval: 15000 }, // auto-refresh every 15s for webhook-triggered updates
  )
}
