import type { TimelineEvent } from '../../lib/types'
import { SOURCE_METADATA } from '../../lib/constants'
import SourceChip from '../shared/SourceChip'

interface EventTimelineProps {
  events: TimelineEvent[]
  evaluatedAt: string
}

export default function EventTimeline({ events }: EventTimelineProps) {
  if (events.length === 0) {
    return (
      <div
        className="rounded-xl p-5 border"
        style={{ backgroundColor: '#212121', borderColor: '#3A3A3A' }}
      >
        <p className="text-sm text-center" style={{ color: '#9E9E9E' }}>
          No timeline events — no signal activity in the query window.
        </p>
      </div>
    )
  }

  const sorted = [...events].sort((a, b) => a.offsetMinutes - b.offsetMinutes)
  const earliest = sorted[0]?.offsetMinutes ?? -60
  const latest = 0
  const range = Math.abs(earliest - latest) || 60

  function getPosition(offset: number): number {
    // Convert offset to 0–90% (rightmost 10% reserved for T-0)
    return ((offset - earliest) / range) * 90
  }

  return (
    <div
      className="rounded-xl p-5 border overflow-hidden"
      style={{ backgroundColor: '#212121', borderColor: '#3A3A3A' }}
    >
      <p className="text-sm font-semibold mb-6" style={{ color: '#F0F0F0' }}>
        Cross-Source Event Timeline
      </p>

      <div className="relative overflow-x-auto pb-4">
        <div style={{ minWidth: '600px', paddingBottom: '60px', paddingTop: '30px' }}>
          {/* Timeline line */}
          <div
            className="absolute"
            style={{
              left: '0',
              right: '0',
              height: '1px',
              backgroundColor: '#3A3A3A',
              top: '50%',
              transform: 'translateY(-50%)',
            }}
          />

          {/* Events */}
          {sorted.map((event, idx) => {
            const pos = getPosition(event.offsetMinutes)
            const isT0 = event.offsetMinutes === 0
            const meta = SOURCE_METADATA[event.source]
            const isAbove = idx % 2 === 0

            return (
              <div
                key={idx}
                className="absolute flex flex-col items-center"
                style={{ left: `${pos}%`, top: '50%', transform: 'translateX(-50%)' }}
                title={event.event}
              >
                {/* Above: source chip */}
                {isAbove && (
                  <div className="absolute" style={{ bottom: '18px' }}>
                    <SourceChip source={event.source} size="sm" />
                  </div>
                )}

                {/* Dot */}
                <div
                  className="rounded-full border-2 relative z-10"
                  style={{
                    width: isT0 ? '14px' : '10px',
                    height: isT0 ? '14px' : '10px',
                    backgroundColor: meta.color,
                    borderColor: '#191919',
                    transform: 'translateY(-50%)',
                    boxShadow: `0 0 8px ${meta.color}88`,
                  }}
                />

                {/* Below: time label + event */}
                <div
                  className="absolute text-center"
                  style={{ top: '8px', width: '120px', left: '-60px' }}
                >
                  <p className="text-xs font-mono font-semibold" style={{ color: meta.color }}>
                    {event.time}
                  </p>
                  {!isAbove && (
                    <SourceChip source={event.source} size="sm" />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-2 pt-3 border-t" style={{ borderColor: '#3A3A3A' }}>
        {sorted.map((event, idx) => {
          const meta = SOURCE_METADATA[event.source]
          return (
            <div key={idx} className="flex items-center gap-1.5">
              <div className="rounded-full" style={{ width: '6px', height: '6px', backgroundColor: meta.color }} />
              <span className="text-xs" style={{ color: '#9E9E9E' }}>{event.time}: {event.event}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
