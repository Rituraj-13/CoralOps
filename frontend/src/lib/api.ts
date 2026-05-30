import type { Evaluation, EvaluationSummary, RunEvaluationRequest } from './types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { message?: string }).message ?? `Request failed: ${res.status}`)
  }
  // 204 No Content — nothing to parse
  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return undefined as T
  }
  return res.json() as Promise<T>
}

export const api = {
  runEvaluation: (body: RunEvaluationRequest): Promise<Evaluation> =>
    request('/api/evaluations/run', { method: 'POST', body: JSON.stringify(body) }),

  getEvaluation: (id: string): Promise<Evaluation> =>
    request(`/api/evaluations/${id}`),

  getEvaluations: (params?: {
    limit?: number
    serviceKey?: string
    verdict?: string
  }): Promise<{ evaluations: EvaluationSummary[]; total: number }> => {
    const q = new URLSearchParams()
    if (params?.limit)      q.set('limit',      String(params.limit))
    if (params?.serviceKey) q.set('serviceKey', params.serviceKey)
    if (params?.verdict)    q.set('verdict',    params.verdict)
    return request(`/api/evaluations?${q.toString()}`)
  },

  getHealth: () =>
    request<{ status: string; db: string; coral_sources: string[] }>('/api/health'),

  deleteEvaluation: (id: string): Promise<void> =>
    request(`/api/evaluations/${id}`, { method: 'DELETE' }),
}
