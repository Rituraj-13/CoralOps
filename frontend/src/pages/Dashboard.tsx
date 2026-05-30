import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppNav from '../components/shared/AppNav'
import PageHeader from '../components/shared/PageHeader'
import EvaluationForm from '../components/evaluations/EvaluationForm'
import LoadingEvaluation from '../components/evaluations/LoadingEvaluation'
import RecentEvaluationsStrip from '../components/evaluations/RecentEvaluationsStrip'
import { api } from '../lib/api'
import type { RunEvaluationRequest } from '../lib/types'
import { Shield } from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(req: RunEvaluationRequest) {
    setIsLoading(true)
    setError(null)
    try {
      const evaluation = await api.runEvaluation(req)
      navigate(`/evaluations/${evaluation.evaluationId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Evaluation failed — check backend connection')
      setIsLoading(false)
    }
  }

  if (isLoading) return <LoadingEvaluation />

  return (
    <>
      <AppNav />
      <main className="max-w-[1100px] mx-auto px-6 py-12 relative z-10">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-full max-w-[800px] h-[600px] opacity-[0.15] pointer-events-none z-[-1]"
             style={{ background: 'radial-gradient(circle at center top, rgba(115, 169, 129, 0.5) 0%, transparent 60%)' }} />
        <PageHeader
          title="Check Rollout Safety"
          subtitle="Query LaunchDarkly, GitHub, PagerDuty, Sentry, and Statuspage via Coral in a single SQL join."
          badge={
            <span
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-full border text-indigo border-indigo/30 bg-indigo/10"
            >
              <Shield size={11} />
              Powered by Coral
            </span>
          }
        />
        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 mt-8 items-start">
          <EvaluationForm onSubmit={handleSubmit} error={error} isLoading={isLoading} />
          <RecentEvaluationsStrip />
        </div>
      </main>
    </>
  )
}
