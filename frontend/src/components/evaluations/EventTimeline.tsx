import type { TimelineEvent } from '../../lib/types'
import { SOURCE_METADATA } from '../../lib/constants'
import SourceChip from '../shared/SourceChip'
import { Clock } from 'lucide-react'

interface EventTimelineProps {
  events: TimelineEvent[]
  evaluatedAt: string
}

export default function EventTimeline({ events }: EventTimelineProps) {
  if (events.length === 0) {
    return (
      <div
        className="rounded-xl p-5 border text-center"
        style={{ backgroundColor: '#212121', borderColor: '#3A3A3A' }}
      >
        <p className="text-sm" style={{ color: '#9E9E9E' }}>
          No timeline events — no signal activity in the query window.
        </p>
      </div>
    )
  }

  // Sort events chronologically (oldest to newest):
  const sorted = [...events].sort((a, b) => a.offsetMinutes - b.offsetMinutes)


  return (
    <div
      className="rounded-xl p-6 border"
      style={{ backgroundColor: '#212121', borderColor: '#3A3A3A' }}
    >
      {/* Header section */}
      <div className="flex items-center justify-between mb-6 pb-3 border-b" style={{ borderColor: '#3A3A3A' }}>
        <div>
          <h2 className="text-sm font-semibold" style={{ color: '#F0F0F0' }}>
            Cross-Source Event Timeline
          </h2>
          <p className="text-xs mt-1" style={{ color: '#9E9E9E' }}>
            Progression of signal events leading up to evaluation
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono" style={{ color: '#9E9E9E' }}>
          <Clock className="w-3.5 h-3.5" />
          <span>6h Window</span>
        </div>
      </div>

      {/* Timeline flow */}
      <div className="relative pl-10">
        {/* Continuous vertical line track */}
        <div
          className="absolute left-[17px] top-2 bottom-2 w-0.5"
          style={{ backgroundColor: '#3A3A3A' }}
        />

        <div className="space-y-6">
          {sorted.map((event, idx) => {
            const isT0 = event.offsetMinutes === 0
            const meta = SOURCE_METADATA[event.source]

            return (
              <div key={idx} className="relative group">
                {/* Timeline Marker (Circle on line) */}
                <div
                  className="absolute left-[-35px] top-1.5 rounded-full border-4 flex items-center justify-center transition-all duration-300 group-hover:scale-110 z-10"
                  style={{
                    width: '24px',
                    height: '24px',
                    backgroundColor: '#212121',
                    borderColor: meta.color,
                    boxShadow: isT0 ? `0 0 10px ${meta.color}` : `0 0 4px ${meta.color}66`,
                  }}
                >
                  <div
                    className={`rounded-full ${isT0 ? 'w-2 h-2 animate-pulse' : 'w-1.5 h-1.5'}`}
                    style={{ backgroundColor: meta.color }}
                  />
                </div>

                {/* Event Details Card */}
                <div
                  className="rounded-xl p-4 border transition-all duration-200 hover:border-gray-500"
                  style={{
                    backgroundColor: '#1E1E1E',
                    borderColor: '#303030',
                  }}
                >
                  <div className="mb-2">
                    <SourceChip source={event.source} size="sm" />
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed font-medium">
                    {event.event}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
