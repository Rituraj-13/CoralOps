import { useState } from 'react'
import { AlertCircle, Loader2, Zap, ShieldAlert } from 'lucide-react'
import type { RunEvaluationRequest, Environment } from '../../lib/types'

interface EvaluationFormProps {
  onSubmit: (req: RunEvaluationRequest) => void
  error: string | null
  isLoading?: boolean
}

const WINDOW_OPTIONS = [
  { value: 1, label: '1 hour' },
  { value: 3, label: '3 hours' },
  { value: 6, label: '6 hours (default)' },
  { value: 12, label: '12 hours' },
  { value: 24, label: '24 hours' },
]

export default function EvaluationForm({ onSubmit, error, isLoading }: EvaluationFormProps) {
  const [flagKey, setFlagKey] = useState('')
  const [serviceKey, setServiceKey] = useState('')
  const [environment, setEnvironment] = useState<Environment>('production')
  const [windowHours, setWindowHours] = useState(6)
  const [autonomousMode, setAutonomousMode] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!flagKey.trim() || !serviceKey.trim()) return
    onSubmit({ flagKey: flagKey.trim(), serviceKey: serviceKey.trim(), environment, windowHours, autonomousMode })
  }


  const labelStyle = {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    color: '#F0F0F0',
    marginBottom: '6px',
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl p-8 bg-surface/50 backdrop-blur-xl border border-border shadow-[0_8px_30px_rgb(0,0,0,0.4)]"
    >
      {/* Flag Key */}
      <div className="mb-5">
        <label style={labelStyle}>Feature Flag Key</label>
        <input
          type="text"
          value={flagKey}
          onChange={e => setFlagKey(e.target.value)}
          placeholder="checkout-v2-enabled"
          className="w-full bg-[#151515] border border-border text-text rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo transition-colors placeholder:text-[#5A5A72]"
          required
        />
        <p style={{ color: '#5A5A72', fontSize: '12px', marginTop: '4px' }}>
          The exact LaunchDarkly feature flag key to evaluate
        </p>
      </div>

      {/* Service Key */}
      <div className="mb-5">
        <label style={labelStyle}>Service Key</label>
        <input
          type="text"
          value={serviceKey}
          onChange={e => setServiceKey(e.target.value)}
          placeholder="checkout-api"
          className="w-full bg-[#151515] border border-border text-text rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo transition-colors placeholder:text-[#5A5A72]"
          required
        />
        <p style={{ color: '#5A5A72', fontSize: '12px', marginTop: '4px' }}>
          The <strong style={{ color: '#9E9E9E' }}>common identifier</strong> shared across GitHub repos, PagerDuty services, and Sentry projects — Coral correlates all 4 sources using this string (e.g. <code style={{ color: '#73A981' }}>checkout-api</code>).
        </p>
      </div>

      {/* Environment toggle */}
      <div className="mb-5">
        <label style={labelStyle}>Environment</label>
        <div className="flex gap-2">
          {(['production', 'staging'] as Environment[]).map(env => (
            <button
              key={env}
              type="button"
              onClick={() => setEnvironment(env)}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-bold border transition-all capitalize ${
                environment === env
                  ? env === 'production'
                    ? 'bg-block/10 text-block border-block/30 shadow-[0_0_15px_rgba(198,96,96,0.1)]'
                    : 'bg-partial/10 text-partial border-partial/30 shadow-[0_0_15px_rgba(96,133,198,0.1)]'
                  : 'bg-surface2 text-text-muted border-border hover:bg-surface border-transparent hover:border-border-focus'
              }`}
            >
              {env}
            </button>
          ))}
        </div>
      </div>

      {/* Lookback Window */}
      <div className="mb-5">
        <label style={{ ...labelStyle, color: '#9E9E9E' }}>Lookback Window</label>
        <div className="relative">
          <select
            value={windowHours}
            onChange={e => setWindowHours(Number(e.target.value))}
            className="w-full bg-[#151515] border border-border text-text rounded-lg px-4 py-3 text-sm outline-none focus:border-indigo transition-colors appearance-none cursor-pointer"
          >
            {WINDOW_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value} className="bg-[#151515]">
                {opt.label}
              </option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>
      </div>

      {/* Autonomous Intervention Toggle */}
      <div
        className="mb-7 p-4 rounded-xl border transition-all"
        style={{
          backgroundColor: autonomousMode ? 'rgba(198,96,96,0.06)' : '#1A1A1A',
          borderColor:     autonomousMode ? 'rgba(198,96,96,0.35)' : '#3A3A3A',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <ShieldAlert size={15} style={{ color: autonomousMode ? '#FCA5A5' : '#5A5A72' }} />
            <span className="text-sm font-semibold" style={{ color: autonomousMode ? '#FCA5A5' : '#9E9E9E' }}>
              Enable Autonomous Intervention
            </span>
          </div>
          {/* Toggle switch */}
          <button
            type="button"
            id="autonomous-mode-toggle"
            role="switch"
            aria-checked={autonomousMode}
            onClick={() => setAutonomousMode(v => !v)}
            className="relative flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none"
            style={{
              width: '44px',
              height: '24px',
              backgroundColor: autonomousMode ? '#C66060' : '#3A3A3A',
            }}
          >
            <span
              className="absolute top-1 transition-transform duration-200"
              style={{
                left:            '4px',
                width:           '16px',
                height:          '16px',
                borderRadius:    '50%',
                backgroundColor: '#F0F0F0',
                transform:       autonomousMode ? 'translateX(20px)' : 'translateX(0)',
              }}
            />
          </button>
        </div>

        {autonomousMode ? (
          <div className="flex items-start gap-2 mt-2">
            <Zap size={13} style={{ color: '#FCA5A5', flexShrink: 0, marginTop: '2px' }} />
            <p className="text-xs leading-relaxed" style={{ color: '#FCA5A5' }}>
              <strong>LIVE MODE:</strong> On a BLOCK verdict, CoralOps will call the LaunchDarkly API
              and <strong>turn the flag OFF</strong> in your configured environment. This is a real,
              irreversible write action. Requires <code style={{ color: '#FDA4AF' }}>LAUNCHDARKLY_API_KEY</code>,{' '}
              <code style={{ color: '#FDA4AF' }}>LAUNCHDARKLY_PROJECT_KEY</code>, and{' '}
              <code style={{ color: '#FDA4AF' }}>LAUNCHDARKLY_ENV_KEY</code> in the backend environment.
            </p>
          </div>
        ) : (
          <p className="text-xs" style={{ color: '#5A5A72' }}>
            Off — evaluation runs in safe dry-run mode. No changes will be made to LaunchDarkly.
          </p>
        )}
      </div>

      {/* Error */}
      {error && (
        <div
          className="flex items-center gap-2 p-3 rounded-lg mb-4"
          style={{ backgroundColor: '#450A0A', border: '1px solid #7F1D1D' }}
        >
          <AlertCircle size={16} style={{ color: '#FCA5A5', flexShrink: 0 }} />
          <p className="text-sm" style={{ color: '#FCA5A5' }}>{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading || !flagKey.trim() || !serviceKey.trim()}
        className={`w-full py-3.5 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-all ${
          isLoading || !flagKey.trim() || !serviceKey.trim()
            ? 'bg-surface2 text-text-dim cursor-not-allowed border border-border'
            : 'bg-text text-background hover:scale-[1.02] hover:bg-white shadow-[0_0_20px_rgba(255,255,255,0.1)]'
        }`}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin text-text-dim" />
            <span className="text-text-dim">Querying Coral...</span>
          </>
        ) : (
          'Check Rollout Safety →'
        )}
      </button>
    </form>
  )
}
