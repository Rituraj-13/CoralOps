import AppNav from '../components/shared/AppNav'
import PageHeader from '../components/shared/PageHeader'
import EvaluationHistory from '../components/evaluations/EvaluationHistory'
import { useEvaluationHistory } from '../hooks/useEvaluationHistory'

export default function HistoryPage() {
  const { data } = useEvaluationHistory(50)
  const total = data?.total ?? 0

  return (
    <>
      <AppNav />
      <main className="max-w-5xl mx-auto px-8 py-8">
        <PageHeader
          title="Evaluation History"
          subtitle="All release safety checks, ordered by most recent."
          badge={
            total > 0 ? (
              <span
                className="px-2.5 py-0.5 text-xs rounded-full font-medium"
                style={{ backgroundColor: '#2A2A2A', color: '#9E9E9E', border: '1px solid #3A3A3A' }}
              >
                {total} total
              </span>
            ) : undefined
          }
        />
        <EvaluationHistory />
      </main>
    </>
  )
}
