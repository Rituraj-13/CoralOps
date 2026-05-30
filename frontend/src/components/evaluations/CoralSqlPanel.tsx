import { useState } from 'react'
import { Copy, Check, Zap, Clock } from 'lucide-react'
import type { SourceName } from '../../lib/types'
import { SOURCE_METADATA } from '../../lib/constants'

interface CoralSqlPanelProps {
  sql: string
  executionMs: number
  sources: SourceName[]
  rowCount: number
  cacheHit: boolean
  cacheAgeSeconds: number | null
}

// Simple SQL syntax highlighter
function highlightSql(sql: string): React.ReactNode {
  const keywords = ['SELECT', 'FROM', 'LEFT', 'JOIN', 'ON', 'WHERE', 'AND', 'OR', 'AS', 'LIKE', 'IN', 'LIMIT', 'NOW', 'INTERVAL', 'DISTINCT']
  const sourceNames: Record<string, SourceName> = {
    'launchdarkly': 'launchdarkly',
    'github':       'github',
    'pagerduty':    'pagerduty',
    'sentry':       'sentry',
    'statuspage':   'statuspage',
  }

  const lines = sql.split('\n')
  return lines.map((line, lineIdx) => {
    const parts: React.ReactNode[] = []
    let remaining = line

    while (remaining.length > 0) {
      let matched = false

      // Check for source table names (schema.table)
      for (const [name, source] of Object.entries(sourceNames)) {
        if (remaining.toLowerCase().startsWith(name)) {
          const meta = SOURCE_METADATA[source]
          parts.push(
            <span key={`src-${lineIdx}-${parts.length}`} style={{ color: meta.color }}>
              {remaining.slice(0, name.length)}
            </span>
          )
          remaining = remaining.slice(name.length)
          matched = true
          break
        }
      }

      if (matched) continue

      // Check for keywords
      const upper = remaining.toUpperCase()
      let kwMatched = false
      for (const kw of keywords) {
        if (upper.startsWith(kw) && (remaining.length === kw.length || !/\w/.test(remaining[kw.length]))) {
          parts.push(
            <span key={`kw-${lineIdx}-${parts.length}`} style={{ color: '#60A5FA' }}>
              {remaining.slice(0, kw.length)}
            </span>
          )
          remaining = remaining.slice(kw.length)
          kwMatched = true
          break
        }
      }

      if (kwMatched) continue

      // Regular character
      const nextSpecial = remaining.search(/(?:SELECT|FROM|LEFT|JOIN|ON|WHERE|AND|OR|AS|LIKE|IN|LIMIT|NOW|INTERVAL|DISTINCT|launchdarkly|github|pagerduty|sentry|statuspage)/i)
      if (nextSpecial > 0) {
        parts.push(<span key={`txt-${lineIdx}-${parts.length}`} style={{ color: '#9E9E9E' }}>{remaining.slice(0, nextSpecial)}</span>)
        remaining = remaining.slice(nextSpecial)
      } else {
        parts.push(<span key={`txt-${lineIdx}-${parts.length}`} style={{ color: '#9E9E9E' }}>{remaining}</span>)
        remaining = ''
      }
    }

    return (
      <div key={lineIdx}>
        {parts}
        {'\n'}
      </div>
    )
  })
}

export default function CoralSqlPanel({
  sql, executionMs, sources, rowCount, cacheHit, cacheAgeSeconds
}: CoralSqlPanelProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(sql)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        backgroundColor: '#2A2A2A',
        border: '1px solid rgba(74,74,255,0.3)',
      }}
    >
      {/* ── Panel Header ───────────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ backgroundColor: '#212121', borderColor: '#3A3A3A' }}
      >
        {/* Left: title + source chips */}
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-semibold" style={{ color: '#F0F0F0' }}>
            Coral Query
          </span>
          <div className="flex items-center gap-1.5">
            {sources.map(source => {
              const meta = SOURCE_METADATA[source]
              return (
                <span
                  key={source}
                  className="px-2 py-0.5 text-xs rounded-full border font-medium"
                  style={{
                    backgroundColor: `${meta.color}22`,
                    color: meta.color,
                    borderColor: `${meta.color}44`,
                  }}
                >
                  {meta.label}
                </span>
              )
            })}
          </div>
        </div>

        {/* Right: cache badge + row count */}
        <div className="flex items-center gap-2">
          {cacheHit ? (
            <>
              <span
                className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border font-medium"
                style={{
                  backgroundColor: '#14532D',
                  color: '#4ADE80',
                  borderColor: '#166534',
                }}
              >
                <Zap size={11} />
                Cache Hit
                {cacheAgeSeconds !== null && (
                  <span style={{ color: '#5A5A72' }}> · {cacheAgeSeconds}s old</span>
                )}
              </span>
            </>
          ) : (
            <span
              className="flex items-center gap-1 px-2.5 py-1 text-xs rounded-full border"
              style={{
                backgroundColor: 'transparent',
                color: '#9E9E9E',
                borderColor: '#3A3A3A',
              }}
            >
              <Clock size={11} />
              {executionMs}ms
            </span>
          )}
          <span
            className="px-2.5 py-1 text-xs rounded-full border"
            style={{ color: '#9E9E9E', borderColor: '#3A3A3A', backgroundColor: 'transparent' }}
          >
            {rowCount} rows
          </span>
        </div>
      </div>

      {/* ── SQL Code Block ─────────────────────────────────────────────────────── */}
      <div className="relative">
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-all z-10"
          style={{
            backgroundColor: copied ? '#14532D' : '#2A2A2A',
            color: copied ? '#4ADE80' : '#9E9E9E',
            borderColor: copied ? '#166534' : '#3A3A3A',
          }}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
        <pre
          className="overflow-x-auto p-4 text-sm leading-relaxed"
          style={{
            backgroundColor: '#2A2A2A',
            fontFamily: 'var(--font-mono)',
            margin: 0,
          }}
        >
          <code>{highlightSql(sql)}</code>
        </pre>
      </div>

      {/* ── Without / With Coral comparison bar ───────────────────────────────── */}
      <div
        className="flex items-stretch border-t"
        style={{ borderColor: '#3A3A3A', backgroundColor: '#212121' }}
      >
        <div className="flex-1 flex items-center gap-2 px-4 py-3">
          <span style={{ color: '#C66060', fontSize: '16px' }}>✗</span>
          <div>
            <p className="text-xs font-medium" style={{ color: '#9E9E9E' }}>Without Coral</p>
            <p className="text-xs" style={{ color: '#5A5A72' }}>
              5 separate API clients · ~240 lines of plumbing code
            </p>
          </div>
        </div>
        <div className="w-px" style={{ backgroundColor: '#3A3A3A' }} />
        <div className="flex-1 flex items-center gap-2 px-4 py-3">
          <span style={{ color: '#73A981', fontSize: '16px' }}>✓</span>
          <div>
            <p className="text-xs font-medium" style={{ color: '#73A981' }}>With Coral</p>
            <p className="text-xs" style={{ color: '#5A5A72' }}>
              1 SQL query · 8 lines
            </p>
          </div>
        </div>
      </div>

      {/* ── Cache status strip ─────────────────────────────────────────────────── */}
      <div
        className="px-4 py-2 border-t"
        style={{
          borderColor: '#3A3A3A',
          backgroundColor: '#2A2A2A',
        }}
      >
        {cacheHit ? (
          <p className="text-xs" style={{ color: '#4ADE80' }}>
            ⚡ Coral cache hit — 5-source JOIN skipped · data is {cacheAgeSeconds}s old
          </p>
        ) : (
          <p className="text-xs" style={{ color: '#5A5A72' }}>
            ⏱ Live query — result cached for 45 seconds
          </p>
        )}
      </div>

      {/* ── Schema learning note ───────────────────────────────────────────────── */}
      <div
        className="px-4 py-2 border-t"
        style={{ borderColor: '#3A3A3A', backgroundColor: '#212121' }}
      >
        <p className="text-xs" style={{ color: '#5A5A72' }}>
          🧠 <span style={{ color: '#9E9E9E' }}>Schema learning:</span>{' '}
          Coral caches each source's schema between queries — the CLI doesn't rediscover the
          LaunchDarkly, GitHub, PagerDuty, or Sentry API structures on every run, which is
          why subsequent queries execute faster.
        </p>
      </div>
    </div>
  )
}
