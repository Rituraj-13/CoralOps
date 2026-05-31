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

const ZoomableImage = ({ src, alt }: { src: string; alt: string }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div 
        onClick={() => setIsOpen(true)}
        className="my-6 border border-border rounded-xl overflow-hidden shadow-lg bg-[#131313] cursor-zoom-in hover:border-gray-500 transition-all duration-200 group"
      >
        <img 
          src={src} 
          alt={alt} 
          className="w-full h-auto block group-hover:scale-[1.005] transition-transform duration-300"
        />
      </div>

      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md transition-all duration-300 cursor-zoom-out animate-fade-in"
        >
          <button 
            onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
            className="absolute top-6 right-6 text-white hover:text-gray-300 transition-colors p-2.5 rounded-full bg-white/10 hover:bg-white/20 z-[110] cursor-pointer"
            title="Close"
          >
            <X size={20} />
          </button>
          
          <img 
            src={src} 
            alt={alt} 
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl shadow-2xl border border-[#3A3A3A] transition-all transform scale-100 animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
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
      { id: 'essence', title: 'What is CoralOps?' },
      { id: 'capabilities', title: 'Core Capabilities' },
      { id: 'architecture-overview', title: 'Operational Architecture' },
      { id: 'performance-benchmark', title: 'Performance Benchmark' }
    ],
    content: (
      <>
        <p className="text-lg text-text-muted mb-8 leading-relaxed">
          CoralOps is an enterprise-grade <strong className="text-text">Autonomous Release Intelligence & Guardian</strong> platform. 
          By unifying feature flag rollouts, code deployment states, infrastructure stability, and error telemetry into a single queryable layer, 
          CoralOps guards production environments against buggy releases—automating risk evaluation and executing safety interventions in real time.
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
          <h2 id="essence" className="text-2xl font-semibold text-text mt-12 mb-4">What is CoralOps?</h2>
          <p>
            Modern continuous delivery pipelines allow engineering teams to release changes faster than ever. However, ensuring release safety remains a manual and disjointed process. Developers must hop between dashboards—checking GitHub for pull request metadata, PagerDuty for active alerts, Sentry for fresh stack traces, and Statuspage for cloud infrastructure health—to make a rollout decision.
          </p>
          <p>
            <strong>CoralOps resolves this complexity.</strong> It acts as an autonomous guardian that continuously evaluates release safety at the moment of flag toggling or system triggers. By using Coral to run unified SQL queries across live SaaS APIs, CoralOps makes instant, data-driven decisions to keep your production environment stable.
          </p>

          <h2 id="capabilities" className="text-2xl font-semibold text-text mt-12 mb-4">Core Capabilities</h2>
          <ul className="list-disc pl-5 space-y-3">
            <li>
              <strong className="text-text">Cross-Source Telemetry JOINs</strong>: Queries LaunchDarkly, GitHub, PagerDuty, Sentry, and Statuspage.io simultaneously in a single federated SQL statement.
            </li>
            <li>
              <strong className="text-text">Deterministic Risk Scoring</strong>: Scores release risks from 0 to 100 based on weighted operational signals (such as PR size, error occurrence frequency, incident severity, and infrastructure outage impact).
            </li>
            <li>
              <strong className="text-text">Autonomous Intervention & Rollbacks</strong>: Directly integrates with feature flagging platforms to autonomously disable risky flags and pause rollouts upon a <code>BLOCK</code> verdict—mitigating customer impact in seconds.
            </li>
            <li>
              <strong className="text-text">AI-Powered Explainability</strong>: Combines structural risk telemetry with Large Language Models (LLMs) to automatically generate human-readable risk summaries, expediting engineering team triage.
            </li>
          </ul>

          <h2 id="architecture-overview" className="text-2xl font-semibold text-text mt-12 mb-4">Operational Architecture</h2>
          <p>
            Under the hood, CoralOps leverages a federated database abstraction using <strong>Coral</strong>. Coral translates traditional API pagination, headers, and payload schemas into virtual, queryable tables. 
          </p>
          <p>
            When a feature rollout is triggered, CoralOps compiles a single SQL query that joins these disconnected data sources. Rather than invoking sequential network calls, managing custom rate-limiters, and normalizing JSON payloads, Coral handles federated federation at the engine level, producing a unified risk decision.
          </p>

          <h2 id="performance-benchmark" className="text-2xl font-semibold text-text mt-12 mb-4">Performance Benchmark</h2>
          <p>
            During flag evaluation, performance and low latency are critical. While a traditional agent waterfalling REST API calls sequentially across 5 separate platforms takes upwards of <strong>1,200ms</strong>, CoralOps aggregates and joins live data across LaunchDarkly, GitHub, Sentry, PagerDuty, and Statuspage in a blistering <strong>~35ms</strong>. This sub-100ms response time enables seamless, real-time safety gating at scale.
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
          git clone https://github.com/Rituraj-13/CoralOps.git{'\n'}cd CoralOps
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
    category: 'Custom Source Spec',
    toc: [
      { id: 'statuspage-overview', title: 'Overview' },
      { id: 'statuspage-setup', title: 'Setting up Statuspage' },
      { id: 'statuspage-yaml', title: 'The Source Specification (statuspage.yaml)' },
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
          Unlike built-in sources, Statuspage is integrated using Coral's custom DSL capability. To register this custom source in Coral, execute the following command from the <strong className="text-text">root directory</strong> of the project:
        </p>
        <TerminalBlock>
          coral source add --file ./statuspage.yaml
        </TerminalBlock>
        <p>
          Next, add the credentials and identifiers to your <code>backend/.env</code> file so that the risk engine can query the endpoints correctly:
        </p>
        <TerminalBlock>
          {'# Your Statuspage.io API key\nSTATUSPAGE_API_KEY=<your-api-key>\n\n# Your page ID (short alphanumeric, NOT subdomain)\nSTATUSPAGE_PAGE_ID=<your-page-id>'}
        </TerminalBlock>
        <p>
          Find your API key at <strong className="text-text">manage.statuspage.io → click your avatar → API info</strong>.
          The page ID is also on that page under the "Page ID" field (e.g. <code>gytm4qzbx9t6</code>).
        </p>
        <p>Once your variables are set, authenticate Coral with your Statuspage account to complete the registration:</p>
        <TerminalBlock>
          coral auth statuspage
        </TerminalBlock>

        <h2 id="statuspage-yaml" className="text-2xl font-semibold text-text mt-12 mb-4">The Source Specification (statuspage.yaml)</h2>
        <p>
          The custom integration is completely defined by the <code>statuspage.yaml</code> file in your root folder. It utilizes Coral's HTTP backend to federate Statuspage.io's REST API directly into standard queryable SQL. Key configurations inside the spec include:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Authentication</strong>: Securely injects your API key as an <code>Authorization: OAuth &lt;API_KEY&gt;</code> header on every request.</li>
          <li><strong>Inputs</strong>: Requires <code>STATUSPAGE_API_KEY</code> (secret) and <code>STATUSPAGE_PAGE_ID</code> (variable).</li>
          <li><strong>Endpoints</strong>: Dynamically maps queries to <code>https://api.statuspage.io/v1/pages/&lt;PAGE_ID&gt;/...</code> paths.</li>
          <li><strong>Rate Limiting</strong>: Handles status code <code>420</code> (legacy) and <code>429</code> (standard) rate limits with native retries using the <code>Retry-After</code> header.</li>
        </ul>

        <h2 id="statuspage-tables" className="text-2xl font-semibold text-text mt-12 mb-4">Available Tables</h2>
        <p>The Statuspage source exposes the following virtual SQL tables defined in the specification:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li><code>statuspage.incidents</code> — Active unresolved incidents only (monitoring, identified, or investigating).</li>
          <li><code>statuspage.all_incidents</code> — Historical list of all incidents including resolved events.</li>
          <li><code>statuspage.scheduled_maintenances</code> — Upcoming and active maintenance windows.</li>
          <li><code>statuspage.components</code> — Status and health of individual page components.</li>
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
  'captains-log': {
    title: "Captain's Log: How To Build CoralOps",
    category: "Captain's Log",
    toc: [
      { id: 'blog-intro', title: '1. Introduction & Core Concept' },
      { id: 'blog-design', title: '2. System Topology & Design Patterns' },
      { id: 'blog-db', title: '3. Data Modeling & Lexicographical Sorting (ULID)' },
      { id: 'blog-spec', title: '4. Custom Relational DSL Specification' },
      { id: 'blog-join', title: '5. Federated Query Optimization (Coral JOIN)' },
      { id: 'blog-brain', title: '6. Risk Engine & Mathematical Decision Matrix' },
      { id: 'blog-rollback', title: '7. Autonomous Rollback & State Machine' },
      { id: 'blog-ui', title: '8. UI Engineering & Responsive Layout Mathematics' },
      { id: 'blog-e2e', title: '9. End-to-End Verification Manual' }
    ],
    content: (
      <div className="prose prose-invert max-w-none text-text-muted space-y-6 leading-relaxed">
        <div className="border-l-4 border-white pl-4 py-1 mb-8" style={{ borderColor: '#405BFF' }}>
          <p className="text-xs uppercase font-mono tracking-widest text-[#405BFF] font-semibold mb-1">CAPTAIN'S LOG // SYSTEM ARCHITECTURE & TECHNICAL REPRODUCTION WHITEPEAPER</p>
          <h1 className="text-3xl font-extrabold text-white tracking-tight mt-0">
            CoralOps: Engineering an Autonomous Release Guardian with Coral & Antigravity
          </h1>
          <p className="text-sm italic mt-2 text-[#9E9E9E]">
            A complete system design document and end-to-end guide to federating SaaS telemetry, executing real-time risk scores, and automating closed-loop production rollbacks.
          </p>
        </div>

        {/* ── Section 1 ── */}
        <h2 id="blog-intro" className="text-2xl font-semibold text-text mt-12 mb-4">1. Introduction & Core Concept</h2>
        <p>
          In modern continuous delivery (CD) workflows, feature flags allow teams to release code with granular control. However, determining the **safety** of a rollout remains a fragmented manual process. 
          When an anomaly occurs, developers are forced to manually correlate data across multiple siloed platforms: checking GitHub for recent pull requests, Sentry for unhandled error spikes, PagerDuty for active alerts, and Statuspage for cloud provider infrastructure health. 
        </p>
        <p>
          <strong>CoralOps</strong> eliminates this bottleneck. It serves as an autonomous gatekeeper that continuously audits production release environments. By integrating <strong>Coral's</strong> SQL-based data federation engine and using the AI capabilities of <strong>Antigravity</strong>, CoralOps consolidates multi-platform telemetry in a single, high-performance query, executes deterministic risk scoring, and initiates real-time safety rollbacks without human intervention.
        </p>

        {/* ── Section 2 ── */}
        <h2 id="blog-design" className="text-2xl font-semibold text-text mt-12 mb-4">2. System Topology & Design Patterns</h2>
        <p>
          CoralOps utilizes a decoupled, three-tier architecture structured around a high-performance Express.js/TypeScript backend, a PostgreSQL relational datastore, and a React 19 single-page application.
        </p>
        <p>
          To maintain extreme performance and bypass the latency of asynchronous REST waterfalls, the backend communicates with the Coral SQL engine via a high-performance <strong>RPC Subprocess Bridge</strong>:
        </p>
        <ZoomableImage 
          src="/architecture.jpg" 
          alt="CoralOps Decoupled Topology" 
        />
        <p>
          Rather than wrapping individual REST clients, CoralOps treats the Coral CLI as a fast, queryable local wire endpoint. When a flag evaluation is triggered, the Express backend spawns a high-performance shell subprocess running the Coral executable, passes the dynamically compiled federated SQL query via command arguments, buffers the standard output (stdout), and parses the structured tabular dataset in milliseconds.
        </p>

        {/* ── Section 3 ── */}
        <h2 id="blog-db" className="text-2xl font-semibold text-text mt-12 mb-4">3. Data Modeling & Lexicographical Sorting (ULID)</h2>
        <p>
          CoralOps preserves a complete audit trail of every evaluation run, webhook trigger, and autonomous flag state rollback. The relational layer is designed using Prisma ORM with three core tables:
        </p>
        <TerminalBlock>
          {`// backend/prisma/schema.prisma\nmodel Evaluation {\n  id               String         @id // eval_<ULID>\n  flagKey          String         @map("flag_key")\n  serviceKey       String         @map("service_key")\n  environment      String\n  triggerSource    String         @map("trigger_source")\n  windowHours      Int            @default(6) @map("window_hours")\n  riskScore        Int            @map("risk_score")\n  verdict          String\n  confidence       Decimal        @db.Decimal(4, 3)\n  summary          String         @db.Text\n  coralSql         String         @map("coral_sql") @db.Text\n  coralExecutionMs Int            @map("coral_execution_ms")\n  coralCacheHit    Boolean        @default(false) @map("coral_cache_hit")\n  evidence         Json\n  timeline         Json?\n  createdAt        DateTime       @default(now()) @map("created_at") @db.Timestamptz()\n  interventions    Intervention[]\n\n  @@map("evaluations")\n}\n\nmodel Intervention {\n  id             String     @id // int_<ULID>\n  evaluationId   String     @map("evaluation_id")\n  action         String     // pause_rollout | block_change | notify_only\n  status         String     // simulated | applied | skipped\n  dryRun         Boolean    @default(true) @map("dry_run")\n  message        String\n  createdAt      DateTime   @default(now()) @map("created_at") @db.Timestamptz()\n  evaluation     Evaluation @relation(fields: [evaluationId], references: [id], onDelete: Cascade)\n\n  @@map("interventions")\n}`}
        </TerminalBlock>
        <p>
          <strong>The ULID Rationale:</strong> Traditional databases typically use sequential integers (prone to ID enumeration vulnerabilities) or random UUID v4s (which degrade index insertion speed due to random fragmentation). 
        </p>
        <p>
          CoralOps resolves this by using <strong>ULIDs (Universally Unique Lexicographically Sortable Identifiers)</strong> for all records. ULIDs embed a high-precision millisecond timestamp alongside entropy bytes, ensuring that IDs are naturally sortable chronologically, optimizing range-query database page fetches, and fitting cleanly inside standard 128-bit UUID database keys.
        </p>

        {/* ── Section 4 ── */}
        <h2 id="blog-spec" className="text-2xl font-semibold text-text mt-12 mb-4">4. Custom Relational DSL Specification</h2>
        <p>
          To integrate <strong>Statuspage.io</strong> (which is not a native bundled Coral source), we authored a custom Coral YAML integration specification in the project root (<code>statuspage.yaml</code>). This DSL specification compiles raw HTTP endpoints directly into relational tables:
        </p>
        <TerminalBlock>
          {`# statuspage.yaml - Core DSL Definition\nname: statuspage\nversion: 0.2.0\ndsl_version: 3\nbackend: http\nbase_url: "https://api.statuspage.io/v1"\n\ninputs:\n  STATUSPAGE_API_KEY:\n    kind: secret\n    hint: Found in manage.statuspage.io -> Avatar -> API info\n  STATUSPAGE_PAGE_ID:\n    kind: variable\n    hint: Alphanumeric Page ID\n\nauth:\n  type: HeaderAuth\n  headers:\n    - name: Authorization\n      from: template\n      template: "OAuth {{input.STATUSPAGE_API_KEY}}"\n\ntables:\n  - name: incidents\n    description: Active unresolved incidents\n    request:\n      method: GET\n      path: "/pages/{{input.STATUSPAGE_PAGE_ID}}/incidents/unresolved"\n    response:\n      rows_path: []\n      row_strategy: direct\n    columns:\n      - name: id\n        type: Utf8\n        nullable: false\n      - name: name\n        type: Utf8\n        nullable: true\n      - name: status\n        type: Utf8\n        nullable: true\n      - name: impact\n        type: Utf8\n        nullable: true`}
        </TerminalBlock>
        <p>
          To register this custom source in Coral, execute the following commands from the root directory of the workspace:
        </p>
        <TerminalBlock>
          {`# Register custom statuspage spec\ncoral source add --file ./statuspage.yaml\n\n# Configure credentials and authenticate the source\ncoral auth statuspage`}
        </TerminalBlock>

        {/* ── Section 5 ── */}
        <h2 id="blog-join" className="text-2xl font-semibold text-text mt-12 mb-4">5. Federated Query Optimization (Coral JOIN)</h2>
        <p>
          With all 5 platforms connected, Coral federates their REST APIs on the fly. 
          When an evaluation occurs, CoralOps issues a single high-performance SQL JOIN across all platforms (found in <code>backend/src/lib/coral/queries.ts</code>):
        </p>
        <TerminalBlock>
          {`SELECT\n  ld.flag_key                  AS flag_key,\n  ld.enabled                   AS flag_enabled,\n  gh.title                     AS pr_title,\n  gh.user__login               AS pr_author,\n  gh.merged_at                 AS pr_merged_at,\n  gh.additions                 AS pr_additions,\n  gh.deletions                 AS pr_deletions,\n  pd.title                     AS incident_title,\n  pd.status                    AS incident_status,\n  pd.urgency                   AS incident_urgency,\n  pd.created_at                AS incident_started_at,\n  s.title                      AS error_title,\n  s.level                      AS error_level,\n  s.count                      AS error_frequency,\n  s.first_seen                 AS error_first_seen,\n  s.last_seen                  AS error_last_seen,\n  sp.name                      AS sp_incident_name,\n  sp.status                    AS sp_incident_status,\n  sp.impact                    AS sp_incident_impact,\n  sp.created_at                AS sp_incident_created_at\nFROM launchdarkly.flag_environments ld\nLEFT JOIN github.pulls gh\n  ON gh.owner = 'Rituraj-13'\n  AND gh.repo = 'checkout-api'\n  AND gh.merged_at IS NOT NULL\n  AND gh.merged_at >= NOW() - INTERVAL '6 hours'\nLEFT JOIN pagerduty.incidents pd\n  ON pd.service__summary LIKE '%checkout-api%'\n  AND pd.status IN ('triggered', 'acknowledged')\nLEFT JOIN sentry.issues s\n  ON s.project LIKE '%checkout-api%'\n  AND s.last_seen >= NOW() - INTERVAL '6 hours'\n  AND s.level IN ('error', 'fatal')\nLEFT JOIN statuspage.incidents sp\n  ON sp.status IN ('investigating', 'identified', 'monitoring')\nWHERE ld.project_key = 'default'\n  AND ld.environment_key = 'production'\n  AND ld.flag_key = 'checkout-v2-enabled'\nLIMIT 50;`}
        </TerminalBlock>
        <p>
          Executing individual REST API requests sequentially to these endpoints typically creates a heavy overhead, taking up to <strong>1,200ms</strong>. 
          By utilizing Coral's low-level request-pooling and internal schema-compilation cache, this federated SQL JOIN aggregates all platforms in just <strong>~35ms</strong>, satisfying strict sub-100ms production response constraints.
        </p>

        {/* ── Section 6 ── */}
        <h2 id="blog-brain" className="text-2xl font-semibold text-text mt-12 mb-4">6. Risk Engine & Mathematical Decision Matrix</h2>
        <p>
          Once Coral compiles the relational result set, it enters our deterministic risk-scoring engine (<code>engine.ts</code>). We represent release safety mathematically as:
        </p>
        <div className="bg-[#1E1F24] border border-transparent rounded-lg p-4 font-mono text-sm text-[#A0AABF] my-4 text-center">
          Risk Score (S) = Min ( 100, &sum; ( w_i &times; Signal_i ) )
        </div>
        <p>
          The engine assigns explicit weight coefficients to each live telemetry signal:
        </p>
        <TerminalBlock>
          {`// Weight coefficients mapping\nconst SIGNAL_WEIGHTS = {\n  pagerduty_active: 35,\n  pagerduty_high_urgency: 15,\n  github_recent_pr: 15,\n  github_large_pr: 15,    // > 200 line additions\n  sentry_spike: 15,\n  sentry_fatal: 15,\n  statuspage_outage: 20,\n  statuspage_critical: 5\n};`}
        </TerminalBlock>
        <p>
          This deterministic rule-based matrix ensures that every risk score is fully explainable and auditable. The evidence data is then fed into Groq's <code>llama-3.3-70b-versatile</code> model to generate a plain-English, highly contextual incident summary for the team.
        </p>

        {/* ── Section 7 ── */}
        <h2 id="blog-rollback" className="text-2xl font-semibold text-text mt-12 mb-4">7. Autonomous Rollback & State Machine</h2>
        <p>
          If the score equals or exceeds the threshold of <strong>80 points</strong> (a `BLOCK` verdict), CoralOps triggers the autonomous rollback state machine:
        </p>
        <div className="bg-[#131313] border border-border rounded-lg p-6 font-mono text-xs text-text-muted my-4">
          <pre>{`  [ EVALUATION RUN ] ──▶ [ SCORE ANALYSIS ] ──▶ [ VERDICT: BLOCK ]\n                                                       │\n  +────────────────────────────────────────────────────+\n  │\n  ▼ (Outbound PATCh API Write)\n  [ LAUNCHDARKLY REST GATEWAY ] ──▶ [ TURN FLAG OFF ] ──▶ [ REVERT Path ]\n  │\n  ▼ (Optimistic Persistence)\n  [ POSTGRESQL TRANSACTION ] ──▶ [ PERSIST ULID Interventions ]\n  │\n  ▼ (Real-time Broadcast)\n  [ SLACK OUTBOUND ENGINE ] ──▶ [ DISPATCH ENG ALERT ]`}</pre>
        </div>
        <p>
          The Express backend constructs a LaunchDarkly Semantic Patch instruction (<code>turnFlagOff</code>) and dispatches a fast REST request:
        </p>
        <TerminalBlock>
          {`// backend/src/lib/launchdarkly/intervention.ts\nexport async function pauseRollout(flagKey: string, projectKey?: string, envKey?: string) {\n  const apiKey  = process.env.LAUNCHDARKLY_API_KEY;\n  const project = projectKey ?? process.env.LAUNCHDARKLY_PROJECT_KEY ?? 'default';\n  const env     = envKey     ?? process.env.LAUNCHDARKLY_ENV_KEY     ?? 'production';\n\n  const url = \`https://app.launchdarkly.com/api/v2/flags/\${project}/\${flagKey}\`;\n  const body = {\n    environmentKey: env,\n    instructions: [{ kind: 'turnFlagOff' }]\n  };\n\n  const response = await fetch(url, {\n    method: 'PATCH',\n    headers: {\n      'Authorization': apiKey || '',\n      'Content-Type':  'application/json; domain-model=launchdarkly.semanticpatch',\n    },\n    body: JSON.stringify(body),\n  });\n\n  return response.ok;\n}`}
        </TerminalBlock>
        <p>
          Simultaneously, a structured, color-coded notification card is broadcast to the engineering team's Slack channel:
        </p>
        <TerminalBlock>
          {`// backend/src/lib/slack/notify.ts\nimport { WebClient } from '@slack/web-api';\nconst slack = new WebClient(process.env.SLACK_BOT_TOKEN);\n\nexport async function sendSlackAlert(evaluation: Evaluation): Promise<string | null> {\n  const emoji = evaluation.verdict === 'BLOCK' ? '🚨' : '⚠️';\n  const text = [\n    \`\${emoji} *CoralOps · \${evaluation.verdict}*\`,\n    \`\n*Flag:*      \\\`\${evaluation.flagKey}\\\`\n*Service:*   \${evaluation.serviceKey} · \${evaluation.environment}\n*Risk:*      \${evaluation.riskScore}/100 · confidence \${(evaluation.confidence * 100).toFixed(0)}%\n\n*Evidence:* \${evaluation.evidence.map(e => \`• \${e.source}: \${e.value}\`).join('\\n')}\n\n_Queried via Coral: launchdarkly · github · pagerduty · sentry_\`,\n  ].join('\\n');\n\n  const response = await slack.chat.postMessage({\n    channel: process.env.SLACK_CHANNEL_ID!,\n    text,\n    mrkdwn: true,\n  });\n  return response.ts ?? null;\n}`}
        </TerminalBlock>

        {/* ── Section 8 ── */}
        <h2 id="blog-ui" className="text-2xl font-semibold text-text mt-12 mb-4">8. UI Engineering & Responsive Layout Mathematics</h2>
        <p>
          A central focus when designing the CoralOps dashboard was visual clarity and responsiveness. 
          While traditional horizontal event strips are highly prone to overlapping on varying viewports when events cluster, we engineered a custom, mathematically precise <strong>Vertical Timeline</strong>:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Connecting Track</strong>: Positioned at <code>left-[17px]</code> relative to the parent padding container.
          </li>
          <li>
            <strong>Marker Bullet</strong>: Positioned at <code>absolute left-[-35px]</code> with a width of <code>24px</code> (radius of <code>12px</code>).
          </li>
          <li>
            <strong>Precise Alignment Equation</strong>: 
            <code className="text-text ml-1">40px padding - 35px offset + 12px marker-radius = 17px center-coordinate</code>. 
            This ensures the marker dots align mathematically to the exact pixel on the vertical connector line across mobile, tablet, and desktop viewports, with zero risk of overlap.
          </li>
          <li>
            <strong>State Caching</strong>: We leverage **SWR (Stale-While-Revalidate)** for our frontend query hooks, executing background polling every 15 seconds. If a webhook triggers an autonomous evaluation, SWR optimistic UI updates reflect the state change in our history strip instantly.
          </li>
        </ul>

        {/* ── Section 9 ── */}
        <h2 id="blog-e2e" className="text-2xl font-semibold text-text mt-12 mb-4">9. End-to-End Verification Manual</h2>
        <p>
          To reproduce this E2E setup and observe an autonomous rollback:
        </p>
        <ol className="list-decimal pl-5 space-y-3">
          <li>
            <strong>Deploy target service</strong>: Go to <code>checkout-api/</code>, configure your DSN keys, and start the app: <code>node index.js</code>.
          </li>
          <li>
            <strong>Trigger GitHub PR merge</strong>: Merge a pull request containing a buggy database block (uncommenting the crash exception in <code>checkout.js</code>) and ensure diff additions are &gt; 200 lines to trigger the large change metric.
          </li>
          <li>
            <strong>Toggle Feature Flag</strong>: Go to LaunchDarkly and toggle the flag <code>checkout-v2-enabled</code> to **ON**.
          </li>
          <li>
            <strong>Simulate Crashes</strong>: Send traffic to the checkout endpoint. The app will crash immediately, dispatching unhandled exceptions to Sentry and triggering a PagerDuty active incident.
          </li>
          <li>
            <strong>Evaluate Release</strong>: Go to CoralOps, select `checkout-v2-enabled`, toggle **Enable Autonomous Intervention** to **ON**, and execute the evaluation run.
          </li>
        </ol>
        <p>
          Watch as the backend JOIN query finishes in ~35ms, registers the 80+ BLOCK score, automatically rolls back the LaunchDarkly flag to OFF, saves the ULID-persisted audit record to PostgreSQL, and posts a real-time alert to Slack!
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
    title: 'Custom Source Spec',
    items: [
      { id: 'statuspage', label: 'Statuspage' }
    ]
  },
  {
    title: "Captain's Log",
    items: [
      { id: 'captains-log', label: 'Full End-to-End Guide' }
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
          <a href="https://github.com/Rituraj-13/CoralOps" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-white transition-colors">
            <img src="/github-icon.svg" alt="" className="w-3.5 h-3.5 invert opacity-70" /> GitHub
          </a>
        </div>
        
        {/* Mobile quick icons */}
        <div className="flex md:hidden items-center gap-4 text-text-muted">
          <a href="https://github.com/Rituraj-13/CoralOps" target="_blank" rel="noopener noreferrer">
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
