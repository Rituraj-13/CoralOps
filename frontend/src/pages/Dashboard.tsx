import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useSWR from 'swr'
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

  const { data: health } = useSWR('health', api.getHealth, { refreshInterval: 10000 })
  const isConnected = health?.status === 'ok'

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

        {/* Local Backend Connection Alert */}
        {!isConnected && (
          <div className="mb-8 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 text-sm flex gap-3 items-start shadow-[0_0_15px_rgba(239,68,68,0.05)] mt-6">
            <span className="text-lg leading-none mt-0.5">⚠️</span>
            <div>
              <strong className="text-white block mb-1">Local Backend Connection Required</strong>
              <p className="text-text-muted leading-relaxed m-0">
                Only the CoralOps frontend UI is deployed on this cloud preview. To execute live evaluations, risk scoring, and autonomous rollbacks, please ensure the backend is running locally on <code className="bg-black/30 border border-border px-1.5 py-0.5 rounded text-xs text-[#EF4444] font-mono">port 4000</code> by running <code className="bg-black/30 border border-border px-1.5 py-0.5 rounded text-xs text-white font-mono">npm run dev</code> inside the cloned backend directory.
              </p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 mt-8 items-start">
          <EvaluationForm onSubmit={handleSubmit} error={error} isLoading={isLoading} />
          <RecentEvaluationsStrip />
        </div>
      </main>
    </>
  )
}
