import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowRight, ShieldAlert, Zap, Lock, Activity, Eye, Play, X } from 'lucide-react'

const SQL_QUERY = `-- Join 5 disconnected SaaS platforms in one SQL query\nSELECT g.title, s.error_message, sp.name\nFROM github.pull_requests g\nJOIN sentry.issues s ON s.first_seen >= g.merged_at\nJOIN pagerduty.incidents p ON p.status = 'triggered'\nJOIN statuspage.incidents sp ON sp.status != 'resolved'\nWHERE s.level = 'fatal';`

function highlightSql(code: string) {
  return code
    .replace(/(--.*)/g, '<span class="text-[#6085C6] italic">$1</span>')
    .replace(/\b(SELECT|FROM|JOIN|ON|WHERE)\b/g, '<span class="text-[#C69B60]">$1</span>')
    .replace(/('[^']*')/g, '<span class="text-[#73A981]">$1</span>')
}

function TypewriterCode() {
  const [text, setText] = useState('')

  useEffect(() => {
    let i = 0
    let isTyping = true
    let timeoutId: ReturnType<typeof setTimeout>

    const typeStep = () => {
      if (!isTyping) return

      setText(SQL_QUERY.substring(0, i))
      i++

      if (i > SQL_QUERY.length) {
        isTyping = false
        timeoutId = setTimeout(() => {
          i = 0
          isTyping = true
          typeStep()
        }, 2000)
      } else {
        timeoutId = setTimeout(typeStep, 30)
      }
    }

    typeStep()

    return () => clearTimeout(timeoutId)
  }, [])

  return (
    <code
      className="text-[#A0A0A0]"
      dangerouslySetInnerHTML={{ __html: highlightSql(text).replace(/\n/g, '<br/>') + '<span class="animate-pulse text-white">_</span>' }}
    />
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const [isVideoOpen, setIsVideoOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background text-text overflow-hidden font-sans">

      {/* ── Navbar ── */}
      <header className="absolute top-0 w-full px-8 py-6 flex justify-between items-center z-50">
        <div className="flex items-center gap-3">
          <ShieldAlert size={22} className="text-text" />
          <span className="font-bold text-lg tracking-tight">CoralOps</span>
        </div>
        <nav className="flex gap-4 md:gap-8 text-sm font-medium text-text-muted">
          <Link to="/docs" className="hover:text-text transition-colors">Documentation</Link>
          <a href="https://github.com/Rituraj-13/CoralOps" target="_blank" rel="noopener noreferrer" className="hidden md:inline hover:text-text transition-colors">GitHub</a>
          <a href="https://withcoral.com" target="_blank" rel="noopener noreferrer" className="hidden md:inline hover:text-text transition-colors">Coral</a>
        </nav>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 rounded-md bg-surface2 text-sm font-semibold hover:bg-border transition-colors border border-border"
        >
          Launch App
        </button>
      </header>

      {/* ── 1. Enhanced Hero Section ── */}
      <main className="relative pt-32 pb-16 lg:pt-48 lg:pb-32 w-full flex flex-col items-center overflow-hidden">
        {/* Subtle Tech Grid Background */}
        <div className="absolute inset-0 z-0 opacity-[0.15] pointer-events-none w-full h-full" style={{ backgroundImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMTBoNDBNMTAgMHY0ME0wIDIwaDQwTTIwIDB2NDBNMCAzMGg0ME0zMCAwdjQwIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC40KSIgc3Ryb2tlLXdpZHRoPSIxIi8+Cjwvc3ZnPg==')", maskImage: 'linear-gradient(to bottom, black 20%, transparent 80%)', WebkitMaskImage: 'linear-gradient(to bottom, black 20%, transparent 80%)' }} />

        {/* Ambient Oceanic Glow */}
        <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[140%] max-w-[1400px] h-[900px] opacity-30 pointer-events-none z-0"
          style={{ background: 'radial-gradient(circle at center top, rgba(115, 169, 129, 0.3) 0%, transparent 50%)' }} />

        {/* Pill Badge - Centered on Page */}
        <div className="flex justify-center w-full mb-12 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#212121]/80 border border-[#4A4A4A] text-xs font-mono text-white animate-slide-up backdrop-blur-md shadow-[0_0_15px_rgba(0,0,0,0.5)]">
            <Zap size={13} className="text-safe" />
            <span>Built for the WeMakeDevs X Coral Hackathon</span>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-16 lg:gap-24 items-center relative z-10 w-full">

          {/* Left Column: Text */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">

            <h1 className="text-5xl lg:text-[4.5rem] xl:text-[5rem] font-bold tracking-tight leading-[1.05] animate-slide-up z-10 text-white relative">
              Deploy without <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFFFFF] via-[#D0D0D0] to-[#7A7A7A]">
                Anxiety
              </span>
            </h1>

            <p className="mt-6 text-base lg:text-lg text-text-muted max-w-xl animate-slide-up leading-relaxed z-10 font-medium relative" style={{ animationDelay: '100ms' }}>
              Ship faster. Break nothing. CoralOps instantly detects and kills bad feature rollouts before your users ever notice.
            </p>

            <div className="mt-12 flex flex-col sm:flex-row gap-5 animate-slide-up z-10 relative" style={{ animationDelay: '200ms' }}>
              <button
                onClick={() => navigate('/dashboard')}
                className="group px-7 py-3.5 rounded-md bg-text text-background font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#FFFFFF] transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)]"
              >
                Launch Dashboard
                <ArrowRight size={16} className="opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
              </button>
              <button
                onClick={() => setIsVideoOpen(true)}
                className="group px-7 py-3.5 rounded-md bg-transparent border border-border text-text text-sm font-bold flex items-center justify-center gap-2 hover:bg-surface2 transition-all"
              >
                <Play size={14} className="fill-current opacity-70 group-hover:opacity-100 transition-opacity" />
                Watch Demo
              </button>
            </div>
          </div>

          {/* Right Column: Terminal */}
          <div className="w-full min-w-0">
            {/* Hero Code Panel (macOS IDE style) */}
            <div className="w-full rounded-xl border border-border bg-[#131313] shadow-[0_0_60px_rgba(115,169,129,0.08)] animate-slide-up z-10 overflow-hidden relative" style={{ animationDelay: '300ms' }}>
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-50 pointer-events-none" />
              {/* Window Header */}
              <div className="flex items-center px-4 py-3 bg-[#1A1A1A] border-b border-border">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
                  <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                  <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
                </div>
                <div className="mx-auto text-xs text-text-muted font-mono">coral sql --query</div>
              </div>
              {/* Code Body */}
              <div className="p-6 text-left overflow-x-auto">
                <pre className="font-mono text-[13px] leading-[1.6] min-h-[140px]">
                  <TypewriterCode />
                </pre>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* ── 2. Integrations Ticker ── */}
      <section className="border-y border-border bg-[#151515] py-10 overflow-hidden relative z-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-sm font-medium text-text-dim mb-8 uppercase tracking-widest">Works with the tools you already use</p>
          <div className="flex flex-wrap justify-center gap-12 lg:gap-20 items-center">
            <img src="/github-icon.svg" alt="GitHub" className="h-8 cursor-pointer transition-all duration-300 opacity-60 grayscale brightness-0 invert hover:opacity-100 hover:grayscale-0 hover:brightness-100 hover:invert-0" />
            <img src="/launchdarkly-icon.svg" alt="LaunchDarkly" className="h-7 cursor-pointer transition-all duration-300 opacity-60 grayscale brightness-0 invert hover:opacity-100 hover:grayscale-0 hover:brightness-100 hover:invert-0" />
            <img src="/sentryio-icon.svg" alt="Sentry" className="h-7 cursor-pointer transition-all duration-300 opacity-60 grayscale brightness-0 invert hover:opacity-100 hover:grayscale-0 hover:brightness-100 hover:invert-0" />
            <img src="/pagerduty-icon.svg" alt="PagerDuty" className="h-7 cursor-pointer transition-all duration-300 opacity-60 grayscale brightness-0 invert hover:opacity-100 hover:grayscale-0 hover:brightness-100 hover:invert-0" />
            <img src="/slack-icon.svg" alt="Slack" className="h-7 cursor-pointer transition-all duration-300 opacity-60 grayscale brightness-0 invert hover:opacity-100 hover:grayscale-0 hover:brightness-100 hover:invert-0" />
            <img src="/statuspage-icon.svg" alt="Statuspage" className="h-7 cursor-pointer transition-all duration-300 opacity-60 grayscale brightness-0 invert hover:opacity-100 hover:grayscale-0 hover:brightness-100 hover:invert-0" />
          </div>
        </div>
      </section>

      {/* ── 3. Turn every data source into a table ── */}
      <section className="py-24 px-6 max-w-7xl mx-auto overflow-hidden">
        <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-16 max-w-3xl leading-tight">
          Turn every data source into a table. <br />Query them together.
        </h2>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-center min-w-0">
          {/* Left: Code Block */}
          <div className="rounded-xl border border-border bg-[#131313] p-4 sm:p-6 shadow-2xl relative group w-full max-w-[100vw] sm:max-w-full overflow-hidden">
            {/* Hover Glow Effect */}
            <div className="absolute inset-0 bg-indigo opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500 rounded-xl pointer-events-none" />
            <div className="w-full overflow-x-auto">
              <pre className="font-mono text-xs leading-relaxed text-[#A0A0A0] min-w-max pb-4">
                <code>
                  <span className="text-[#C69B60]">const</span> isV2Enabled = <span className="text-[#C69B60]">await</span> ldClient.variation(<span className="text-[#73A981]">'checkout-v2'</span>)<br /><br />
                  <span className="text-[#C69B60]">if</span> (isV2Enabled) &#123;<br />
                  &nbsp;&nbsp;<span className="text-[#C69B60]">try</span> &#123;<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-[#6085C6] italic">// Risky new code merged from GitHub</span><br />
                  &nbsp;&nbsp;&nbsp;&nbsp;executeV2Logic()<br />
                  &nbsp;&nbsp;&#125; <span className="text-[#C69B60]">catch</span> (e) &#123;<br />
                  &nbsp;&nbsp;&nbsp;&nbsp;<span className="text-[#6085C6] italic">// Sends fatal error to Sentry</span><br />
                  &nbsp;&nbsp;&nbsp;&nbsp;Sentry.captureException(e)<br />
                  &nbsp;&nbsp;&#125;<br />
                  &#125;
                </code>
              </pre>
            </div>
          </div>

          {/* Right: Numbered List */}
          <div className="space-y-10">
            <div className="flex gap-6 group">
              <span className="text-3xl font-mono font-bold text-text-dim group-hover:text-indigo transition-colors">01</span>
              <div>
                <h3 className="text-xl font-bold mb-2">Connect your tools</h3>
                <p className="text-text-muted text-sm leading-relaxed">Instantly map your existing SaaS APIs to SQL tables using Coral. No custom ETL pipelines or webhooks required.</p>
              </div>
            </div>
            <div className="flex gap-6 group">
              <span className="text-3xl font-mono font-bold text-text-dim group-hover:text-indigo transition-colors">02</span>
              <div>
                <h3 className="text-xl font-bold mb-2">Query across silos</h3>
                <p className="text-text-muted text-sm leading-relaxed">Join a LaunchDarkly flag rollout to a GitHub Pull Request and Sentry stack trace in milliseconds.</p>
              </div>
            </div>
            <div className="flex gap-6 group">
              <span className="text-3xl font-mono font-bold text-text-dim group-hover:text-indigo transition-colors">03</span>
              <div>
                <h3 className="text-xl font-bold mb-2">AI Risk Analysis</h3>
                <p className="text-text-muted text-sm leading-relaxed">The aggregated payload is piped into Groq (Llama 3) for deterministic risk scoring and summarization.</p>
              </div>
            </div>
            <div className="flex gap-6 group">
              <span className="text-3xl font-mono font-bold text-text-dim group-hover:text-indigo transition-colors">04</span>
              <div>
                <h3 className="text-xl font-bold mb-2">Halt broken rollouts</h3>
                <p className="text-text-muted text-sm leading-relaxed">CoralOps autonomously halts the flag via the LaunchDarkly API and alerts your team via Slack.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Risk / Efficiency Section ── */}
      <section className="bg-[#111111] border-y border-border py-24 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight mb-6 leading-tight">
              Releases are safer and <br />cost efficient with Coral
            </h2>
            <p className="text-text-muted text-lg leading-relaxed max-w-lg mb-8">
              Manual incident response takes minutes. Coral executes cross-platform data retrieval in milliseconds, allowing the agent to halt bleeding before PagerDuty even finishes calling the engineer.
            </p>
          </div>

          {/* Visual Graph Area */}
          <div className="flex items-end justify-center gap-12 h-64 border-b border-border relative">
            <div className="absolute top-4 right-4 flex gap-4 text-xs font-mono">
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-text-dim" /> Without Agent</span>
              <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-safe" /> With Coral</span>
            </div>
            {/* Chart 1 */}
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-end gap-2 h-40">
                <div className="w-12 h-32 bg-surface2 rounded-t-sm" />
                <div className="w-12 h-4 bg-safe rounded-t-sm animate-pulse-glow" />
              </div>
              <span className="text-xs font-bold text-text-muted">Mean Time To Recovery (MTTR)</span>
            </div>
            {/* Chart 2 */}
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-end gap-2 h-40">
                <div className="w-12 h-40 bg-surface2 rounded-t-sm" />
                <div className="w-12 h-2 bg-safe rounded-t-sm animate-pulse-glow" />
              </div>
              <span className="text-xs font-bold text-text-muted">User Impact (Errors)</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. Premium Bento Box Features ── */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold tracking-tight">Built for production agent workloads</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Large Card (2 cols) */}
          <div className="md:col-span-2 p-8 rounded-2xl bg-surface border border-border group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#73A981]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Activity className="text-safe mb-6" size={28} />
            <h3 className="text-xl font-bold mb-3">Sub-second caching</h3>
            <p className="text-text-muted leading-relaxed max-w-md">CoralOps implements a custom in-memory TTL caching layer over Coral SQL queries, dropping repeated evaluation latency from 2500ms down to 100ms.</p>
          </div>

          {/* Square Card */}
          <div className="p-8 rounded-2xl bg-surface border border-border group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#6085C6]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Lock className="text-partial mb-6" size={28} />
            <h3 className="text-xl font-bold mb-3">100% Local Execution</h3>
            <p className="text-text-muted leading-relaxed">No data leaves your VPC. Coral CLI authenticates locally using your host's secure credentials directory.</p>
          </div>

          {/* Square Card */}
          <div className="p-8 rounded-2xl bg-surface border border-border group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#C69B60]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Zap className="text-warn mb-6" size={28} />
            <h3 className="text-xl font-bold mb-3">Deterministic AI</h3>
            <p className="text-text-muted leading-relaxed">Risk points are calculated strictly via math. LLMs are only used to generate the human-readable summary.</p>
          </div>

          {/* Large Card (2 cols) */}
          <div className="md:col-span-2 p-8 rounded-2xl bg-surface border border-border group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Eye className="text-indigo mb-6" size={28} />
            <h3 className="text-xl font-bold mb-3">Full Observability</h3>
            <p className="text-text-muted leading-relaxed max-w-md">Every decision the agent makes is saved to Postgres, rendering a full auditable history of the exact SQL executed and the data retrieved at that specific millisecond.</p>
          </div>
        </div>
      </section>

      {/* ── 6. Bottom CTA Block ── */}
      <section className="py-24 px-6 max-w-5xl mx-auto">
        <div className="bg-surface border border-border rounded-2xl p-12 lg:p-20 text-center relative overflow-hidden group">
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-6 relative z-10 text-text">Get started in 60 seconds.</h2>
          <p className="text-text-muted text-lg max-w-xl mx-auto mb-10 relative z-10 leading-relaxed">
            Connect LaunchDarkly, Sentry, GitHub, PagerDuty, and Statuspage. Boot the Docker container, and let the agent guard your rollouts.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-5 relative z-10">
            <button
              onClick={() => navigate('/dashboard')}
              className="group px-8 py-4 rounded-lg bg-text text-background font-bold text-sm flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-[0_0_15px_rgba(255,255,255,0.1)]"
            >
              Launch Dashboard
              <ArrowRight size={16} className="opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition-all" />
            </button>
            <button
              onClick={() => window.open('https://github.com/Rituraj-13/CoralOps', '_blank')}
              className="group px-8 py-4 rounded-lg bg-surface2 border border-border text-text font-bold text-sm hover:border-text-muted transition-all flex items-center justify-center gap-2"
            >
              <img src="/github-icon.svg" alt="" className="h-[18px] w-[18px] opacity-70 group-hover:opacity-100 transition-opacity invert" />
              View on GitHub
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border bg-[#111111] py-12 px-8 text-sm text-text-dim flex justify-between items-center">
        <div className="flex items-center gap-2">
          <ShieldAlert size={16} />
          <span>CoralOps © 2026</span>
        </div>
        <div className="flex gap-6">
          <a href="#" className="hover:text-text transition-colors">Privacy</a>
          <a href="#" className="hover:text-text transition-colors">Terms</a>
        </div>
      </footer>

      {/* ── Video Modal Player ── */}
      {isVideoOpen && (
        <div 
          onClick={() => setIsVideoOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-md transition-all duration-300 cursor-zoom-out"
        >
          {/* Close Button */}
          <button 
            onClick={(e) => { e.stopPropagation(); setIsVideoOpen(false); }}
            className="absolute top-6 right-6 text-white hover:text-gray-300 transition-colors p-2.5 rounded-full bg-white/10 hover:bg-white/20 z-[110] cursor-pointer"
            title="Close"
          >
            <X size={20} />
          </button>
          
          {/* Video Container (16:9 aspect ratio) */}
          <div 
            className="w-full max-w-[90vw] md:max-w-[80vw] lg:max-w-[70vw] xl:max-w-[60vw] aspect-video rounded-xl overflow-hidden shadow-2xl border border-[#3A3A3A] bg-black transform scale-100 animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              src="https://www.youtube.com/embed/LI4anvh4UB0?autoplay=1&rel=0"
              title="CoralOps Product Demo"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      )}

    </div>
  )
}
