import { GitPullRequest, AlertTriangle, ExternalLink, Flame, GitCommit } from 'lucide-react'
import type { EvidenceItem } from '../../lib/types'

interface CrashingPRBannerProps {
  evidence: EvidenceItem[]
}

/**
 * Shown when both a Sentry error AND a GitHub PR signal are detected.
 * Draws a clear visual connection: "This PR is causing your app to crash."
 */
export default function CrashingPRBanner({ evidence }: CrashingPRBannerProps) {
  const sentryEvidence = evidence.filter(e => e.source === 'sentry')
  const githubEvidence = evidence.filter(e => e.source === 'github')

  // Only show when BOTH signals are present
  if (sentryEvidence.length === 0 || githubEvidence.length === 0) return null

  const isFatal = sentryEvidence.some(e => e.severity === 'fatal')
  const primaryError = sentryEvidence.find(e => e.label === 'Active Error Detected') ?? sentryEvidence[0]
  const primaryPR    = githubEvidence.find(e => e.label === 'Recent PR Merged')     ?? githubEvidence[0]

  // Extract PR metadata from the evidence value string
  // Value format: "<title> · +<n> additions · by <author> · <n> min ago"
  const prValue = primaryPR.value
  const prTitleMatch  = prValue.match(/^(.+?)\s·/)
  const prTitle       = prTitleMatch ? prTitleMatch[1].trim() : prValue
  const prAuthorMatch = prValue.match(/by\s(.+?)\s·/)
  const prAuthor      = prAuthorMatch ? prAuthorMatch[1].trim() : null
  const prAddMatch    = prValue.match(/\+(\d+)\s*additions/)
  const prAdditions   = prAddMatch ? parseInt(prAddMatch[1]) : null
  const prAgoMatch    = prValue.match(/(\d+)\s*min ago/)
  const prAgo         = prAgoMatch ? `${prAgoMatch[1]}min ago` : null

  // Extract error info
  const errorTitle    = primaryError.value.split('·')[0].trim()
  const errorCountMatch = primaryError.value.match(/×(\d+)/)
  const errorCount    = errorCountMatch ? parseInt(errorCountMatch[1]) : null

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        border: '1px solid',
        borderColor: isFatal ? '#7F1D1D' : '#78350F',
        backgroundColor: isFatal ? '#1A0A0A' : '#1A1200',
      }}
    >
      {/* Header bar */}
      <div
        className="px-4 py-2.5 flex items-center gap-2.5"
        style={{
          backgroundColor: isFatal ? '#7F1D1D40' : '#78350F40',
          borderBottom: `1px solid ${isFatal ? '#7F1D1D' : '#78350F'}`,
        }}
      >
        <Flame
          size={14}
          className={isFatal ? 'text-red-400' : 'text-amber-400'}
          style={{ flexShrink: 0 }}
        />
        <p
          className="text-xs font-semibold tracking-wide uppercase"
          style={{ color: isFatal ? '#FCA5A5' : '#FCD34D' }}
        >
          {isFatal ? 'App Is Crashing' : 'Errors Detected'} — Suspected Causal PR Identified
        </p>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col md:flex-row gap-4">

        {/* Left: The crash */}
        <div
          className="flex-1 rounded-lg p-3.5"
          style={{ backgroundColor: '#2A1010', border: '1px solid #7F1D1D60' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={13} className="text-red-400" style={{ flexShrink: 0 }} />
            <span className="text-xs font-semibold text-red-400 uppercase tracking-wide">
              {isFatal ? 'Fatal Crash' : 'Active Error'} · Sentry
            </span>
          </div>
          <p className="text-sm font-mono font-medium" style={{ color: '#FCA5A5' }}>
            {errorTitle}
          </p>
          {errorCount && (
            <p className="text-xs mt-1.5" style={{ color: '#9E9E9E' }}>
              <span
                className="inline-block px-1.5 py-0.5 rounded text-red-300 font-semibold mr-1"
                style={{ backgroundColor: '#7F1D1D' }}
              >
                ×{errorCount.toLocaleString()}
              </span>
              occurrences and counting
            </p>
          )}
        </div>

        {/* Arrow connector */}
        <div className="hidden md:flex items-center justify-center px-1" style={{ color: '#5A5A5A' }}>
          <svg width="32" height="16" viewBox="0 0 32 16" fill="none">
            <path d="M0 8 H24 M20 4 L28 8 L20 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>

        {/* Right: The PR */}
        <div
          className="flex-1 rounded-lg p-3.5"
          style={{ backgroundColor: '#0D1117', border: '1px solid #E6EDF326' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <GitPullRequest size={13} style={{ color: '#E6EDF3', flexShrink: 0 }} />
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#E6EDF3' }}>
              Likely Causal PR · GitHub
            </span>
          </div>
          <p className="text-sm font-medium leading-snug mb-2" style={{ color: '#F0F0F0' }}>
            {prTitle}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {prAuthor && (
              <span className="flex items-center gap-1 text-xs" style={{ color: '#9E9E9E' }}>
                <GitCommit size={10} />
                {prAuthor}
              </span>
            )}
            {prAdditions !== null && (
              <span
                className="px-1.5 py-0.5 rounded text-xs font-semibold"
                style={{
                  backgroundColor: prAdditions > 400 ? '#7F1D1D' : '#78350F',
                  color: prAdditions > 400 ? '#FCA5A5' : '#FCD34D',
                }}
              >
                +{prAdditions.toLocaleString()} lines
              </span>
            )}
            {prAgo && (
              <span className="text-xs" style={{ color: '#5A5A72' }}>
                merged {prAgo}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer callout */}
      <div
        className="px-4 py-2.5 flex items-start gap-2"
        style={{
          backgroundColor: '#12121280',
          borderTop: `1px solid ${isFatal ? '#7F1D1D' : '#78350F'}`,
        }}
      >
        <ExternalLink size={11} className="mt-0.5 flex-shrink-0" style={{ color: '#5A5A72' }} />
        <p className="text-xs leading-relaxed" style={{ color: '#9E9E9E' }}>
          The {isFatal ? 'fatal crash' : 'error spike'} in Sentry started{' '}
          <strong style={{ color: '#F0F0F0' }}>after this PR was merged</strong>.{' '}
          Correlation is high — rolling out this flag will expose
          {isFatal ? ' all users to the crashing code path' : ' more users to this error'}.
          {' '}Review or revert the PR before enabling the flag.
        </p>
      </div>
    </div>
  )
}
