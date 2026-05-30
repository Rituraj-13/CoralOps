import { useEffect, useState } from 'react'
import type { Verdict } from '../../lib/types'
import { VERDICT_CONFIG } from '../../lib/constants'

interface RiskScoreRingProps {
  score: number
  verdict: Verdict
  confidence?: number
  size?: 'sm' | 'md' | 'lg'
}

export default function RiskScoreRing({ score, verdict, confidence, size = 'md' }: RiskScoreRingProps) {
  const [displayedScore, setDisplayedScore] = useState(0)
  const config = VERDICT_CONFIG[verdict]

  const dimensions = {
    sm:  { viewBox: 40,  r: 16,  strokeWidth: 3,  fontSize: 11 },
    md:  { viewBox: 100, r: 40,  strokeWidth: 7,  fontSize: 28 },
    lg:  { viewBox: 160, r: 64,  strokeWidth: 10, fontSize: 44 },
  }

  const { viewBox, r, strokeWidth, fontSize } = dimensions[size]
  const circumference = 2 * Math.PI * r
  const center = viewBox / 2

  // Animate score from 0 to target on mount
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDisplayedScore(score)
    }, 100)
    return () => clearTimeout(timeout)
  }, [score])

  const strokeDashoffset = circumference - (displayedScore / 100) * circumference

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={viewBox}
        height={viewBox}
        viewBox={`0 0 ${viewBox} ${viewBox}`}
        style={{ transform: 'rotate(-90deg)' }}
      >
        {/* Background ring */}
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke="#3A3A3A"
          strokeWidth={strokeWidth}
        />
        {/* Score ring */}
        <circle
          cx={center}
          cy={center}
          r={r}
          fill="none"
          stroke={config.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 800ms ease-out',
            filter: `drop-shadow(0 0 6px ${config.color}66)`,
          }}
        />
        {/* Score text — rotated back to normal */}
        <text
          x={center}
          y={center}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={config.color}
          fontSize={fontSize}
          fontWeight="bold"
          fontFamily="Inter, sans-serif"
          style={{ transform: `rotate(90deg)`, transformOrigin: `${center}px ${center}px` }}
        >
          {displayedScore}
        </text>
      </svg>
      {size !== 'sm' && (
        <div className="text-center">
          <p className="text-xs" style={{ color: '#5A5A72' }}>Risk Score</p>
          {confidence !== undefined && (
            <p className="text-xs mt-0.5" style={{ color: '#9E9E9E' }}>
              {(confidence * 100).toFixed(0)}% confidence
            </p>
          )}
        </div>
      )}
    </div>
  )
}
