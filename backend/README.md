# CoralOps — Backend

Powered by **Express.js, Prisma, and Coral**.

## Requirements
- Node.js >= 20
- npm
- Docker Desktop (for local Postgres)
- [Coral CLI](https://withcoral.com/docs) configured with **5 sources**:
  - `launchdarkly` (bundled)
  - `github` (bundled)
  - `pagerduty` (bundled)
  - `sentry` (bundled)
  - `statuspage` — custom source spec (`statuspage.yaml` in project root)

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Fill in: GROQ_API_KEY, GITHUB_OWNER, SLACK_BOT_TOKEN, SLACK_CHANNEL_ID,
   # CORAL_CONFIG_DIR, and optionally STATUSPAGE_API_KEY / STATUSPAGE_PAGE_ID
   # and LAUNCHDARKLY_API_KEY for live autonomous intervention.
   ```

3. **Start the database**
   ```bash
   docker compose up -d
   ```

4. **Run migrations & generate Prisma client**
   ```bash
   npm run db:migrate
   npm run db:generate
   ```

5. **Register the custom Coral source (one-time)**
   ```bash
   coral source lint ./statuspage.yaml          # validate YAML first
   coral source add --file ./statuspage.yaml    # install the spec
   coral source test statuspage                 # verify incidents + components tables
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```
   Server will start at `http://localhost:4000`

## Core Technologies

| Technology | Role |
|---|---|
| **Coral SQL** | 5-source JOIN across LaunchDarkly, GitHub, PagerDuty, Sentry, Statuspage.io — see `src/lib/coral/queries.ts` |
| **Groq** | `llama-3.3-70b-versatile` for sub-second plain-English risk summaries |
| **Prisma** | Type-safe ORM over PostgreSQL 16 |
| **Autonomous Intervention** | LaunchDarkly REST API v2 (`turnFlagOff` semantic patch) — opt-in, falls back to dry-run if env vars not set |
| **Slack** | `@slack/web-api` for WARN/BLOCK alert dispatching |

## Custom Coral Source Spec

`statuspage.yaml` (project root) is a hand-authored Coral HTTP source spec that adds Statuspage.io as a **5th JOIN source** — not available as a bundled Coral source. It exposes two tables:
- `statuspage.incidents` — live unresolved outage records
- `statuspage.components` — component health status (operational / degraded / outage)

The 5th JOIN asks: *"Is there an active infrastructure incident for the service being evaluated right now?"*
