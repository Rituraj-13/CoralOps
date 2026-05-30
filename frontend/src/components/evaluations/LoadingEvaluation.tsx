import { useEffect, useState } from 'react'
import { Shield, Clock } from 'lucide-react'
import { LOADING_STEPS } from '../../lib/constants'

export default function LoadingEvaluation() {
  const [currentStep, setCurrentStep] = useState(0)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const startTime = useState(() => Date.now())[0]

  // Cycle through loading steps every 1.5s
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(prev => Math.min(prev + 1, LOADING_STEPS.length - 1))
    }, 1500)
    return () => clearInterval(interval)
  }, [])

  // Elapsed time counter
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(parseFloat(((Date.now() - startTime) / 1000).toFixed(1)))
    }, 100)
    return () => clearInterval(interval)
  }, [startTime])

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: '#191919' }}
    >
      <div
        className="w-full max-w-md p-12 rounded-2xl text-center"
        style={{ backgroundColor: '#212121', border: '1px solid #3A3A3A' }}
      >
        {/* Animated shield spinner */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            {/* Spinning ring */}
            <svg width="80" height="80" viewBox="0 0 80 80" className="animate-spin-ring absolute inset-0">
              <circle
                cx="40" cy="40" r="34"
                fill="none"
                stroke="#E5E5E5"
                strokeWidth="3"
                strokeDasharray="60 155"
                strokeLinecap="round"
              />
            </svg>
            {/* Static shield */}
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'rgba(74,74,255,0.1)' }}
            >
              <Shield size={32} style={{ color: '#E5E5E5' }} />
            </div>
          </div>
        </div>

        <h2 className="text-xl font-semibold mb-2" style={{ color: '#F0F0F0' }}>
          Evaluating Rollout Safety
        </h2>
        <p className="text-sm mb-8" style={{ color: '#9E9E9E' }}>
          Querying Coral across 5 live data sources...
        </p>

        {/* Step list */}
        <div className="text-left space-y-3 mb-8">
          {LOADING_STEPS.map((step, idx) => {
            const isCompleted = idx < currentStep
            const isActive    = idx === currentStep

            return (
              <div key={idx} className="flex items-center gap-3">
                {/* Status indicator */}
                <div
                  className="flex-shrink-0 rounded-full flex items-center justify-center"
                  style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: isCompleted
                      ? '#14532D'
                      : isActive
                        ? 'rgba(74,74,255,0.2)'
                        : '#2A2A2A',
                    border: `1px solid ${isCompleted ? '#166534' : isActive ? '#E5E5E5' : '#3A3A3A'}`,
                  }}
                >
                  {isCompleted && (
                    <span style={{ color: '#4ADE80', fontSize: '11px' }}>✓</span>
                  )}
                  {isActive && (
                    <div
                      className="rounded-full animate-pulse"
                      style={{ width: '8px', height: '8px', backgroundColor: '#E5E5E5' }}
                    />
                  )}
                </div>

                {/* Step text */}
                <span
                  className="text-sm"
                  style={{
                    color: isCompleted
                      ? '#4ADE80'
                      : isActive
                        ? '#F0F0F0'
                        : '#5A5A72',
                  }}
                >
                  {step}
                  {isActive && '..'}
                </span>
              </div>
            )
          })}
        </div>

        {/* Elapsed time */}
        <div className="flex items-center justify-center gap-2" style={{ color: '#5A5A72' }}>
          <Clock size={12} />
          <span className="text-xs font-mono">{elapsedSeconds.toFixed(1)}s</span>
        </div>

        <p className="text-xs mt-2" style={{ color: '#5A5A72' }}>
          Executing Coral SQL across 5 live data sources...
        </p>
      </div>
    </div>
  )
}
