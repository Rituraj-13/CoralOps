import useSWR from 'swr'
import { api } from '../lib/api'
import type { Evaluation } from '../lib/types'

export function useEvaluation(id: string | undefined) {
  return useSWR<Evaluation>(
    id ? `evaluation:${id}` : null,
    () => api.getEvaluation(id!),
  )
}
