# CoralOps — Frontend

Powered by **React 18, Vite 5, Tailwind CSS v3, and shadcn/ui**.

## Requirements
- Node.js >= 20
- npm
- Backend running on `http://localhost:4000` (see `backend/README.md`)

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   App will start at `http://localhost:5173`

## Key Features

| Component | Description |
|---|---|
| **Coral SQL Transparency Panel** | Displays the exact SQL JOIN query executed against Coral, with brand-colored syntax highlighting for each of the 5 source tables. Shows cache hit status and execution time. |
| **Risk Score Ring** | Animated SVG ring (0–100) whose stroke color matches the verdict: green (SAFE), blue (PARTIAL_ROLLOUT), amber (WARN), red (BLOCK). |
| **Event Timeline** | Sleek vertical timeline mapping events from all 5 sources (LaunchDarkly, GitHub, PagerDuty, Sentry, Statuspage.io) chronologically leading up to the flag evaluation. |
| **Evidence Grid** | Per-source evidence cards showing the signal label, value, and point contribution. |
| **LLM Summary** | Groq-generated 2-3 sentence plain-English risk explanation with a glowing verdict border. |
| **Animated Loading Screen** | Sequential checklist (8 steps) with live millisecond timer, covering all 5 Coral sources. |
| **Live Updating** | SWR polling every 15 seconds — webhook-triggered evaluations appear automatically in history. |

## Source Branding (5 Sources)

| Source | Color |
|---|---|
| LaunchDarkly | `#405BFF` (blue-purple) |
| GitHub | `#E6EDF3` (white) |
| PagerDuty | `#06AC38` (green) |
| Sentry | `#A88BEB` (purple) |
| Statuspage.io | `#1477F8` (Atlassian blue) |
