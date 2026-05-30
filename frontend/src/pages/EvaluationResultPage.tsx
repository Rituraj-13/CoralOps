import { useParams, Link } from 'react-router-dom'
import AppNav from '../components/shared/AppNav'
import EvaluationResult from '../components/evaluations/EvaluationResult'
import { useEvaluation } from '../hooks/useEvaluation'

function EvaluationResultSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* Header skeleton */}
      <div className="rounded-xl p-6 flex gap-6" style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A' }}>
        <div className="rounded-full flex-shrink-0" style={{ width: '160px', height: '160px', backgroundColor: '#2A2A2A' }} />
        <div className="flex-1 space-y-3 pt-4">
          <div className="h-8 w-40 rounded-full" style={{ backgroundColor: '#2A2A2A' }} />
          <div className="h-6 w-64 rounded" style={{ backgroundColor: '#2A2A2A' }} />
          <div className="h-4 w-48 rounded" style={{ backgroundColor: '#2A2A2A' }} />
          <div className="h-2 rounded-full" style={{ backgroundColor: '#2A2A2A' }} />
        </div>
      </div>
      {/* LLM skeleton */}
      <div className="rounded-xl p-5" style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A', borderLeft: '4px solid #E5E5E5' }}>
        <div className="space-y-2">
          <div className="h-4 w-full rounded" style={{ backgroundColor: '#2A2A2A' }} />
          <div className="h-4 w-4/5 rounded" style={{ backgroundColor: '#2A2A2A' }} />
          <div className="h-4 w-3/5 rounded" style={{ backgroundColor: '#2A2A2A' }} />
        </div>
      </div>
      {/* Evidence skeleton */}
      <div className="grid grid-cols-3 gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="rounded-xl p-4 h-32" style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A' }} />
        ))}
      </div>
    </div>
  )
}

export default function EvaluationResultPage() {
  const { id } = useParams<{ id: string }>()
  const { data: evaluation, error, isLoading } = useEvaluation(id)

  return (
    <>
      <AppNav />
      <main className="max-w-4xl mx-auto px-8 py-8">
        {isLoading && <EvaluationResultSkeleton />}
        {error && (
          <div className="text-center py-24">
            <div
              className="mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{ width: '80px', height: '80px', backgroundColor: '#450A0A' }}
            >
              <span style={{ fontSize: '32px' }}>🚨</span>
            </div>
            <p className="text-base font-semibold mb-2" style={{ color: '#FCA5A5' }}>
              Failed to load evaluation
            </p>
            <p className="text-sm mb-6" style={{ color: '#9E9E9E' }}>
              {error.message || 'Evaluation not found or backend unreachable'}
            </p>
            <Link
              to="/"
              className="px-4 py-2 rounded-lg text-sm font-medium no-underline"
              style={{ backgroundColor: '#E5E5E5', color: '#191919' }}
            >
              Run a new evaluation →
            </Link>
          </div>
        )}
        {evaluation && <EvaluationResult evaluation={evaluation} />}
      </main>
    </>
  )
}
