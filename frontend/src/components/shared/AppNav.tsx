import { ShieldAlert, Activity } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import useSWR from 'swr'
import { api } from '../../lib/api'

export default function AppNav() {
  const location = useLocation()
  const { data: health } = useSWR('health', api.getHealth, { refreshInterval: 30000 })

  const isConnected = health?.status === 'ok'
  const coralSources = health?.coral_sources ?? []

  return (
    <nav
      className="w-full flex items-center justify-between px-6 border-b bg-surface2 border-border"
      style={{ height: '56px' }}
    >
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 no-underline">
        <ShieldAlert size={20} className="text-text" />
        <span className="text-sm font-semibold text-text">CoralOps</span>
      </Link>

      {/* Nav links + health */}
      <div className="flex items-center gap-6">
        <Link
          to="/dashboard"
          className="text-sm no-underline transition-colors"
          style={{ color: location.pathname === '/dashboard' ? 'var(--tw-colors-text)' : 'var(--tw-colors-text-muted)' }}
        >
          Evaluate
        </Link>
        <Link
          to="/history"
          className="text-sm no-underline transition-colors"
          style={{ color: location.pathname === '/history' ? 'var(--tw-colors-text)' : 'var(--tw-colors-text-muted)' }}
        >
          History
        </Link>

        {/* Health dot */}
        <div className="flex items-center gap-1.5" title={
          isConnected
            ? `Connected · Coral: ${coralSources.join(', ') || 'checking...'}`
            : 'Backend not reachable'
        }>
          <div
            className="rounded-full"
            style={{
              width: '8px',
              height: '8px',
              backgroundColor: health === undefined
                ? 'var(--tw-colors-text-dim)'
                : isConnected ? '#73A981' : '#C66060',
              boxShadow: health && isConnected
                ? '0 0 6px rgba(115, 169, 129, 0.6)'
                : undefined,
            }}
          />
          <Activity size={12} className="text-text-dim" />
        </div>
      </div>
    </nav>
  )
}
