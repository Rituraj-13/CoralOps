import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ShieldAlert, 
  Copy, 
  Check,
  AlignLeft,
  Menu,
  X
} from 'lucide-react';

const TerminalBlock = ({ children }: { children: React.ReactNode }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    let textToCopy = '';
    if (typeof children === 'string') textToCopy = children;
    else if (Array.isArray(children)) textToCopy = children.join('');
    
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#1E1F24] border border-transparent rounded-lg mt-4 mb-3 flex items-start justify-between p-4 group relative">
      <pre className="font-mono text-[13px] text-[#A0AABF] overflow-x-auto m-0 p-0 bg-transparent border-none w-full leading-[1.6] pr-8">
        <code>{children}</code>
      </pre>
      <button 
        onClick={handleCopy}
        className="absolute top-4 right-4 text-[#6B7280] hover:text-[#D1D5DB] transition-colors flex-shrink-0 hidden sm:block opacity-0 group-hover:opacity-100"
        title="Copy"
      >
        {copied ? <Check size={16} className="text-[#38A169]" /> : <Copy size={16} />}
      </button>
    </div>
  );
};

// Hardcoded Documentation Content
const DOCS_CONTENT: Record<string, {
  title: string;
  category: string;
  content: React.ReactNode;
  toc: { id: string, title: string }[];
}> = {
  'introduction': {
    title: 'Introduction to CoralOps',
    category: 'Get started',
    toc: [
      { id: 'get-started', title: 'Get started' },
      { id: 'why-coralops', title: 'Why CoralOps' },
      { id: 'benchmark', title: 'Benchmark' },
      { id: 'how-it-works', title: 'How CoralOps works' }
    ],
    content: (
      <>
        <p className="text-lg text-text-muted mb-8">
          CoralOps is a single SQL interface for autonomous feature flag evaluations and incident response.
        </p>

        <div className="w-full h-48 bg-surface border border-border rounded-xl mb-8 flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#191919] to-transparent z-10" />
          <div className="absolute inset-0 opacity-[0.15]" style={{ backgroundImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMTBoNDBNMTAgMHY0ME0wIDIwaDQwTTIwIDB2NDBNMCAzMGg0ME0zMCAwdjQwIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC40KSIgc3Ryb2tlLXdpZHRoPSIxIi8+Cjwvc3ZnPg==')" }} />
          <div className="flex items-center gap-4 z-20 relative px-10 w-full">
            <ShieldAlert size={32} className="text-white" />
            <span className="text-3xl font-bold tracking-tight text-white">CoralOps</span>
          </div>
        </div>

        <div className="prose prose-invert max-w-none text-text-muted space-y-6 leading-relaxed">
          <p id="get-started">
            Agents are able to make fewer, more precise tool calls with CoralOps than they do with data source MCP servers, CLI tools or API wrappers. For agent read tasks, SQL has a structural advantage when query complexity exceeds what a single API call can answer. It avoids pagination through large results, has cleaner, tabular responses, can bring back specific columns, and can correlate across sources more efficiently.
          </p>

          <p id="why-coralops">
            CoralOps supports a number of <span className="text-text border-b border-text/30 border-dashed pb-0.5 cursor-pointer hover:text-white transition-colors">popular data sources</span> bundled in, and you can easily extend it to accommodate others by writing your own <span className="text-text border-b border-text/30 border-dashed pb-0.5 cursor-pointer hover:text-white transition-colors">source specs</span>. You can run SQL from the <span className="text-text font-semibold">CLI</span> or through <span className="text-text font-semibold">MCP</span>. And everything is local; your data, credentials and usage history never leave your machine.
          </p>
          
          <h2 id="benchmark" className="text-2xl font-semibold text-text mt-12 mb-4">Benchmark</h2>
          <p>
            When evaluating feature flags, speed is critical. CoralOps executes joined queries across LaunchDarkly, GitHub, Sentry, PagerDuty, and Statuspage in ~35ms, compared to the ~1200ms it would take a traditional Node.js agent to waterfall those API calls.
          </p>

          <h2 id="how-it-works" className="text-2xl font-semibold text-text mt-12 mb-4">How CoralOps works</h2>
          <p>
            CoralOps uses a lightweight PostgreSQL-compatible wire protocol to expose your SaaS APIs as virtual tables. When an evaluation request comes in, CoralOps generates a single, deterministic SQL query that joins the required incident context and evaluates the risk purely on math and thresholds.
          </p>
        </div>
      </>
    )
  },
  'installation': {
    title: 'Installation',
    category: 'Get started',
    toc: [
      { id: 'clone', title: 'Clone the Repository' },
      { id: 'prerequisites', title: 'System Prerequisites' },
      { id: 'coral-cli', title: 'Installing Coral CLI' },
      { id: 'database', title: 'PostgreSQL Database' },
      { id: 'ai-brain', title: 'Configuring the AI Brain' }
    ],
    content: (
      <div className="prose prose-invert max-w-none text-text-muted space-y-6 leading-relaxed">
        <p>Before doing anything, ensure your local environment is correctly configured to run CoralOps.</p>

        <h2 id="clone" className="text-2xl font-semibold text-text mt-12 mb-4">Clone the Repository</h2>
        <p>Start by cloning the CoralOps repository from GitHub to your local machine:</p>
        <TerminalBlock>
          git clone https://github.com/Rituraj-07/CoralOps.git{'\n'}cd CoralOps
        </TerminalBlock>
        <p>Next, copy the example environment files for both the backend and frontend:</p>
        <TerminalBlock>
          cp backend/.env.example backend/.env{'\n'}cp frontend/.env.example frontend/.env
        </TerminalBlock>
        <p className="text-sm italic" style={{ color: '#7A7A7A' }}>
          You'll fill in the actual values for these files in the steps below.
        </p>

        <h2 id="prerequisites" className="text-2xl font-semibold text-text mt-12 mb-4">System Prerequisites</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Node.js (v20+)</strong>: The JavaScript runtime for both the backend and frontend.</li>
          <li><strong>Docker Desktop</strong>: Required to run the local PostgreSQL database seamlessly. Keep the app open in the background.</li>
        </ul>

        <h2 id="coral-cli" className="text-2xl font-semibold text-text mt-12 mb-4">Installing Coral CLI</h2>
        <p>Without Coral, we would have to write thousands of lines of code to talk to APIs. Coral acts as a universal SQL translator.</p>
        
        <div className="mt-6 mb-8">
          <h3 className="text-lg font-medium text-text mb-2">Option 1: macOS / Linux (Recommended)</h3>
          <p className="mb-2">The easiest method is to run the automated install script from the official <a href="https://withcoral.com/docs" target="_blank" rel="noopener noreferrer" className="text-safe hover:underline">Coral documentation</a>:</p>
          <TerminalBlock>
            curl -fsSL https://withcoral.com/install.sh | sh
          </TerminalBlock>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-medium text-text mb-2">Option 2: Windows / npm</h3>
          <p className="mb-2">If you already have Node.js installed on your Windows machine, you can install the CLI globally via npm:</p>
          <TerminalBlock>
            npm install -g @withcoral/cli
          </TerminalBlock>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-medium text-text mb-2">Authenticating Data Sources</h3>
          <p className="mb-2">Once installed, verify it works by running <code>coral --version</code>. Then, open your terminal and run the following commands to securely authenticate your specific SaaS platforms. This will open your browser for OAuth:</p>
          <TerminalBlock>
            coral auth launchdarkly{'\n'}coral auth github{'\n'}coral auth pagerduty{'\n'}coral auth sentry{'\n'}coral auth statuspage
          </TerminalBlock>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-medium text-text mb-2">Configure Backend Environment</h3>
          <p className="mb-2">Our backend agent needs to know where Coral stores its authentication secrets so it can execute SQL safely on your behalf. Run this command to locate your local configuration path:</p>
          <TerminalBlock>
            coral config path
          </TerminalBlock>
          <p className="mt-3">Copy the absolute file path it outputs (e.g., <code>/Users/YourName/.config/coral</code>) and paste it into your <code>backend/.env</code> file under the <code>CORAL_CONFIG_DIR</code> variable.</p>
        </div>

        <h2 id="database" className="text-2xl font-semibold text-text mt-12 mb-4">PostgreSQL Database</h2>
        <p>We use Prisma ORM and Docker to manage the history of all autonomous interventions.</p>
        <TerminalBlock>
          cd backend{'\n'}docker compose up -d{'\n'}npx prisma migrate dev --name init
        </TerminalBlock>

        <h2 id="ai-brain" className="text-2xl font-semibold text-text mt-12 mb-4">Configuring the AI Brain</h2>
        <p>We use the <code>llama-3.3-70b-versatile</code> model hosted on Groq for sub-second risk summaries. Sign up at <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer" className="text-safe hover:underline">console.groq.com</a>, generate an API key, and add it to your <code>.env</code> file under <code>GROQ_API_KEY</code>.</p>
      </div>
    )
  },
  'quickstart': {
    title: 'Quickstart',
    category: 'Get started',
    toc: [
      { id: 'booting', title: 'Booting the Application' },
      { id: 'docker', title: '1-Click Docker Stack' },
      { id: 'testing', title: 'Testing the Flow' }
    ],
    content: (
      <div className="prose prose-invert max-w-none text-text-muted space-y-6 leading-relaxed">
        <p>Once you have completed the installation, you can launch CoralOps locally or via Docker.</p>
        
        <h2 id="booting" className="text-2xl font-semibold text-text mt-12 mb-4">Booting the Application (Local Dev Mode)</h2>
        <p>This is the recommended method because the local backend will instantly piggyback off your machine's existing Coral CLI authentication.</p>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Open a terminal in the <code>backend</code> folder and run <code>npm install && npm run dev</code>.</li>
          <li>Open a new terminal in the <code>frontend</code> folder and run <code>npm install && npm run dev</code>.</li>
          <li>Open your browser to <a href="http://localhost:5173" className="text-safe hover:underline">http://localhost:5173</a>.</li>
        </ol>

        <h2 id="docker" className="text-2xl font-semibold text-text mt-12 mb-4">1-Click Full Docker Stack</h2>
        <p>If you prefer to run the Frontend, Backend, and Database inside isolated Docker containers, you can use the master Docker Compose file.</p>
        <TerminalBlock>
          docker compose up --build
        </TerminalBlock>
        <p className="text-sm mt-2 italic text-[#7A7A7A]">Note: Ensure your <code>CORAL_CONFIG_DIR</code> is set in your .env so the container can volume-mount your host machine's Coral credentials.</p>

        <h2 id="testing" className="text-2xl font-semibold text-text mt-12 mb-4">Testing the Flow</h2>
        <p>To witness the autonomous agent in action:</p>
        <ol className="list-decimal pl-5 space-y-2">
          <li>Type a flag key (e.g., <code className="bg-surface px-1.5 py-0.5 rounded border border-border text-xs">checkout-v2-enabled</code>) and a service key (e.g., <code className="bg-surface px-1.5 py-0.5 rounded border border-border text-xs">checkout-api</code>).</li>
          <li>Click <strong className="text-text">Check Rollout Safety</strong>.</li>
          <li>Watch the loading screen as the backend executes the Coral SQL across LaunchDarkly, GitHub, PagerDuty, Sentry, and Statuspage, grades the risk, talks to Groq AI, saves to Postgres, and pings Slack.</li>
          <li><strong className="text-text">Test the Cache:</strong> Immediately click the back arrow and run the exact same evaluation again. It will take ~0.1 seconds and display a bright green <strong className="text-[#38A169]">"Cache Hit"</strong> badge, proving the Coral data caching is active.</li>
        </ol>
      </div>
    )
  },
  'mcp': {
    title: 'Use Coral over MCP',
    category: 'Guides',
    toc: [{ id: 'mcp', title: 'MCP Guide' }],
    content: <p className="text-text-muted">MCP guide goes here...</p>
  },
  'custom-spec': {
    title: 'Write a custom source spec',
    category: 'Guides',
    toc: [{ id: 'custom-spec', title: 'Custom Spec' }],
    content: <p className="text-text-muted">Custom spec guide goes here...</p>
  },
  'cli': {
    title: 'CLI reference',
    category: 'Reference',
    toc: [{ id: 'cli', title: 'CLI Reference' }],
    content: <p className="text-text-muted">CLI reference goes here...</p>
  },
  'sources': {
    title: 'Bundled sources',
    category: 'Reference',
    toc: [{ id: 'sources', title: 'Bundled sources' }],
    content: <p className="text-text-muted">Bundled sources goes here...</p>
  },
  'spec-reference': {
    title: 'Source spec reference',
    category: 'Reference',
    toc: [{ id: 'spec', title: 'Spec reference' }],
    content: <p className="text-text-muted">Spec reference goes here...</p>
  },
  'roadmap': {
    title: 'Roadmap',
    category: 'Project',
    toc: [{ id: 'roadmap', title: 'Roadmap' }],
    content: <p className="text-text-muted">Roadmap goes here...</p>
  },
  'security': {
    title: 'Security model',
    category: 'Project',
    toc: [{ id: 'security', title: 'Security model' }],
    content: <p className="text-text-muted">Security model goes here...</p>
  },
  'architecture': {
    title: 'Architecture',
    category: 'Project',
    toc: [{ id: 'architecture', title: 'Architecture' }],
    content: <p className="text-text-muted">Architecture goes here...</p>
  },
  'statuspage': {
    title: 'Statuspage Integration',
    category: 'Integrations',
    toc: [
      { id: 'statuspage-overview', title: 'Overview' },
      { id: 'statuspage-setup', title: 'Setting up Statuspage' },
      { id: 'statuspage-tables', title: 'Available Tables' },
      { id: 'statuspage-optional', title: 'Optional Integration' },
    ],
    content: (
      <div className="prose prose-invert max-w-none text-text-muted space-y-6 leading-relaxed">
        <p id="statuspage-overview">
          CoralOps includes a custom Coral source spec for <strong className="text-text">Statuspage.io</strong> — the industry-standard status page platform.
          This is the 5th data source in the evaluation pipeline, allowing CoralOps to correlate active
          infrastructure outages with feature flag rollouts for a more complete risk picture.
        </p>

        <h2 id="statuspage-setup" className="text-2xl font-semibold text-text mt-12 mb-4">Setting up the Statuspage Integration</h2>
        <p>
          The Statuspage integration uses a custom Coral source spec (<code>statuspage.yaml</code>) located in the project root.
          It requires two environment variables in your <code>backend/.env</code> file:
        </p>
        <TerminalBlock>
          {'# Your Statuspage.io API key\nSTATUSPAGE_API_KEY=<your-api-key>\n\n# Your page ID (short alphanumeric, NOT subdomain)\nSTATUSPAGE_PAGE_ID=<your-page-id>'}
        </TerminalBlock>
        <p>
          Find your API key at <strong className="text-text">manage.statuspage.io → click your avatar → API info</strong>.
          The page ID is also on that page under the "Page ID" field (e.g. <code>gytm4qzbx9t6</code>).
        </p>
        <p>Once your variables are set, authenticate Coral with your Statuspage account:</p>
        <TerminalBlock>
          coral auth statuspage
        </TerminalBlock>

        <h2 id="statuspage-tables" className="text-2xl font-semibold text-text mt-12 mb-4">Available Tables</h2>
        <p>The Statuspage source exposes the following virtual SQL tables:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><code>statuspage.incidents</code> — Active (unresolved) incidents only. Ideal for real-time outage detection.</li>
          <li><code>statuspage.all_incidents</code> — All incidents including resolved ones. Useful for historical analysis.</li>
          <li><code>statuspage.scheduled_maintenances</code> — Upcoming and active maintenance windows.</li>
          <li><code>statuspage.components</code> — Health status of individual service components.</li>
        </ul>
        <p>Example query to check for active infrastructure outages alongside a flag evaluation:</p>
        <TerminalBlock>
          {'SELECT sp.name, sp.status, sp.impact\nFROM statuspage.incidents sp\nWHERE sp.status != \'resolved\''}
        </TerminalBlock>

        <h2 id="statuspage-optional" className="text-2xl font-semibold text-text mt-12 mb-4">Optional Integration</h2>
        <p>
          The Statuspage integration is fully optional. If <code>STATUSPAGE_API_KEY</code> or <code>STATUSPAGE_PAGE_ID</code> are
          not configured, the 5th JOIN in the evaluation query returns zero rows — this is safe, zero-signal behavior.
          CoralOps will continue to function normally using the other 4 data sources.
        </p>
      </div>
    )
  },
};

const NAV_SECTIONS = [
  {
    title: 'Get started',
    items: [
      { id: 'introduction', label: 'Introduction to CoralOps' },
      { id: 'installation', label: 'Installation' },
      { id: 'quickstart', label: 'Quickstart' }
    ]
  },
  {
    title: 'Integrations',
    items: [
      { id: 'statuspage', label: 'Statuspage' }
    ]
  }
];

export default function DocumentationPage() {
  const { slug } = useParams<{ slug: string }>();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Default to introduction if no valid slug
  const currentSlug = slug && DOCS_CONTENT[slug] ? slug : 'introduction';
  const currentDoc = DOCS_CONTENT[currentSlug];

  // Next/Prev Logic
  const flatNavItems = NAV_SECTIONS.flatMap(section => section.items);
  const currentIndex = flatNavItems.findIndex(item => item.id === currentSlug);
  const prevItem = currentIndex > 0 ? flatNavItems[currentIndex - 1] : null;
  const nextItem = currentIndex !== -1 && currentIndex < flatNavItems.length - 1 ? flatNavItems[currentIndex + 1] : null;

  // Scroll to top when changing pages
  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false);
  }, [currentSlug]);

  return (
    <div className="min-h-screen bg-[#0F0F0F] text-text font-sans flex flex-col">
      {/* ── Top Header ── */}
      <header className="sticky top-0 z-50 w-full h-[60px] bg-[#0F0F0F] border-b border-border flex items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          <button 
            className="lg:hidden text-text-muted hover:text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          
          <Link to="/" className="flex items-center gap-2 group">
            <ShieldAlert size={20} className="text-text group-hover:text-white transition-colors" />
            <span className="font-bold text-lg tracking-tight group-hover:text-white transition-colors">CoralOps</span>
          </Link>
        </div>

        {/* Right side nav items (hidden on small mobile, visible on md+) */}
        <div className="hidden md:flex items-center gap-5 text-sm text-text-muted font-medium">
          <a href="https://github.com/Rituraj-07/CoralOps" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white transition-colors">
            <img src="/github-icon.svg" alt="" className="w-3.5 h-3.5 invert opacity-70" /> GitHub
          </a>
        </div>
        
        {/* Mobile quick icons */}
        <div className="flex md:hidden items-center gap-4 text-text-muted">
          <a href="https://github.com/Rituraj-07/CoralOps" target="_blank" rel="noopener noreferrer">
            <img src="/github-icon.svg" alt="" className="w-4 h-4 invert opacity-70 hover:opacity-100 transition-opacity" />
          </a>
        </div>
      </header>

      {/* ── Main Layout ── */}
      <div className="flex flex-1 w-full max-w-[1500px] mx-auto relative">
        
        {/* Left Sidebar (Navigation) */}
        <aside className={`
          fixed lg:sticky top-[60px] left-0 z-40
          h-[calc(100vh-60px)] w-[260px] 
          bg-[#0F0F0F] lg:bg-transparent
          border-r border-border lg:border-none
          overflow-y-auto pb-10 px-6 py-8
          transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="flex flex-col gap-8">
            {NAV_SECTIONS.map((section, idx) => (
              <div key={idx}>
                <h4 className="text-xs font-bold text-text mb-3 px-2 tracking-wide">{section.title}</h4>
                <ul className="flex flex-col space-y-0.5">
                  {section.items.map(item => {
                    const isActive = currentSlug === item.id;
                    return (
                      <li key={item.id}>
                        <Link
                          to={`/docs/${item.id}`}
                          className={`block px-2 py-1.5 text-[13px] rounded-md transition-colors ${
                            isActive 
                              ? 'text-safe bg-safe/10 font-medium' 
                              : 'text-text-muted hover:text-text hover:bg-surface'
                          }`}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Center Content */}
        <main className="flex-1 min-w-0 max-w-3xl px-6 lg:px-12 py-10 lg:py-16">
          <div className="mb-8">
            <div className="text-sm text-safe mb-2 font-medium">{currentDoc.category}</div>
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-3xl lg:text-4xl font-bold text-text tracking-tight">{currentDoc.title}</h1>
            </div>
          </div>
          
          <div className="min-h-[60vh]">
            {currentDoc.content}
          </div>
          
          {/* Bottom navigation */}
          <div className="mt-20 pt-8 border-t border-border flex justify-between">
            {prevItem ? (
              <Link 
                to={`/docs/${prevItem.id}`}
                className="text-sm text-text-muted hover:text-white transition-colors flex items-center gap-2"
              >
                ← {prevItem.label}
              </Link>
            ) : <div />}
            
            {nextItem ? (
              <Link 
                to={`/docs/${nextItem.id}`}
                className="text-sm text-text-muted hover:text-white transition-colors flex items-center gap-2"
              >
                {nextItem.label} →
              </Link>
            ) : <div />}
          </div>
        </main>

        {/* Right Sidebar (Table of Contents) */}
        <aside className="hidden xl:block w-[240px] shrink-0 sticky top-[60px] h-[calc(100vh-60px)] overflow-y-auto py-16 pr-6">
          <div className="flex items-center gap-2 text-text text-sm font-semibold mb-4 px-2">
            <AlignLeft size={14} />
            On this page
          </div>
          <ul className="flex flex-col space-y-1">
            {currentDoc.toc.map((heading, idx) => (
              <li key={idx}>
                <a 
                  href={`#${heading.id}`}
                  className="block px-2 py-1.5 text-[13px] rounded transition-colors text-text-muted hover:text-white"
                >
                  {heading.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>

      </div>
      
      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
