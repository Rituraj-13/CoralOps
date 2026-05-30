import { ShieldAlert, Zap, CheckCircle2 } from 'lucide-react'
import type { InterventionResult, Verdict } from '../../lib/types'

interface InterventionPanelProps {
  intervention: InterventionResult
  verdict: Verdict
}

const ACTION_LABELS: Record<string, string> = {
  pause_rollout: 'Pause Rollout',
  block_change:  'Block Change',
  notify_only:   'Notify Team',
}

export default function InterventionPanel({ intervention, verdict }: InterventionPanelProps) {
  if (!['BLOCK', 'WARN'].includes(verdict)) return null

  const borderColor = verdict === 'BLOCK' ? '#C66060' : '#C69B60'
  const bgColor     = verdict === 'BLOCK' ? '#450A0A' : '#451A03'
  const textColor   = verdict === 'BLOCK' ? '#FCA5A5' : '#FCD34D'

  const isApplied = intervention.status === 'applied' && !intervention.dryRun

  return (
    <div
      className="rounded-xl p-5"
      style={{
        backgroundColor: '#212121',
        border: `1px solid #3A3A3A`,
        borderLeft: `4px solid ${borderColor}`,
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className="p-2 rounded-lg"
          style={{ backgroundColor: isApplied ? 'rgba(34,197,94,0.1)' : bgColor }}
        >
          {isApplied
            ? <CheckCircle2 size={18} style={{ color: '#4ADE80' }} />
            : <ShieldAlert  size={18} style={{ color: textColor }} />
          }
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold" style={{ color: '#F0F0F0' }}>
              Autonomous Intervention
            </h3>
            {isApplied ? (
              <span
                className="flex items-center gap-1.5 px-2 py-0.5 text-xs rounded-full font-medium"
                style={{ backgroundColor: 'rgba(34,197,94,0.12)', color: '#4ADE80', border: '1px solid rgba(34,197,94,0.3)' }}
              >
                {/* Pulse dot */}
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                APPLIED — LIVE
              </span>
            ) : (
              <span
                className="px-2 py-0.5 text-xs rounded-full font-medium"
                style={{ backgroundColor: '#2A2A2A', color: '#9E9E9E', border: '1px solid #3A3A3A' }}
              >
                DRY-RUN MODE
              </span>
            )}
          </div>
          <p className="text-xs mt-0.5" style={{ color: '#9E9E9E' }}>
            {isApplied
              ? 'Real action executed — LaunchDarkly flag has been modified'
              : 'What would happen in production mode'}
          </p>
        </div>
      </div>

      {/* Action + status */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-xs mb-1" style={{ color: '#5A5A72' }}>ACTION</p>
          <p className="text-sm font-semibold" style={{ color: isApplied ? '#4ADE80' : textColor }}>
            {ACTION_LABELS[intervention.action] ?? intervention.action}
          </p>
        </div>
        <div>
          <p className="text-xs mb-1" style={{ color: '#5A5A72' }}>STATUS</p>
          <div className="flex items-center gap-1.5">
            <div
              className="rounded-full"
              style={{
                width:           '6px',
                height:          '6px',
                backgroundColor: isApplied ? '#4ADE80' : '#C69B60',
              }}
            />
            <p className="text-sm font-semibold" style={{ color: isApplied ? '#4ADE80' : '#FCD34D' }}>
              {isApplied ? 'Applied (Live)' : 'Simulated (Dry-Run)'}
            </p>
          </div>
        </div>
      </div>

      {/* Message */}
      <div
        className="p-3 rounded-lg mb-4"
        style={{ backgroundColor: isApplied ? 'rgba(34,197,94,0.08)' : bgColor }}
      >
        <p className="text-sm" style={{ color: isApplied ? '#4ADE80' : textColor }}>
          {intervention.message}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-start gap-2">
        <Zap size={12} style={{ color: '#5A5A72', flexShrink: 0, marginTop: '2px' }} />
        <p className="text-xs italic" style={{ color: '#5A5A72', lineHeight: '1.5' }}>
          {isApplied
            ? `The LaunchDarkly flag "${verdict === 'BLOCK' ? 'was turned OFF' : 'alert was sent'}" — this was a real API call, not a simulation.`
            : intervention.action === 'pause_rollout'
              ? 'In live mode, this would call the LaunchDarkly API to pause the rollout by turning the flag OFF. Enable "Autonomous Intervention" on the form to execute real actions.'
              : 'In live mode, this would send an alert to the engineering team in #eng-deploys.'
          }
        </p>
      </div>
    </div>
  )
}
