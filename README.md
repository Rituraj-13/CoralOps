<div align="center">

# 🛡️ CoralOps

### Autonomous Release Intelligence, Powered by Coral

**CoralOps** catches bad feature flag rollouts before they reach users — by executing a single SQL JOIN across 5 live SaaS platforms simultaneously, scoring release risk in real time, and autonomously intervening when it matters most.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Coral](https://img.shields.io/badge/Powered%20by-Coral-6d28d9?style=flat-square)](https://withcoral.com)
[![Groq](https://img.shields.io/badge/LLM-Groq-f97316?style=flat-square)](https://groq.com)
[![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](LICENSE)

</div>

---

## The Problem

Modern engineering teams use feature flags to ship safely — but enabling a flag still requires a developer to manually check 4–5 different dashboards (GitHub, PagerDuty, Sentry, Statuspage...) to decide if it's safe. This takes time, gets skipped under pressure, and results in incidents.

**There is no system that correlates all of this data automatically and makes a risk decision.**

## The Solution

CoralOps uses **[Coral](https://withcoral.com)** — a SQL engine that federates live SaaS data — to JOIN GitHub, PagerDuty, Sentry, Statuspage.io, and LaunchDarkly in **a single query**. In under 3 seconds, it produces a risk score, an AI-generated explanation, and either a warning or an **autonomous rollback**.

```sql
-- One query. Five live platforms. Real-time risk intelligence.
SELECT ld.key, ld.on,
       gh.title, gh.additions,
       pd.title, pd.urgency,
       s.title,  s.level, s.times_seen,
       sp.name,  sp.impact
FROM launchdarkly.flags        ld
LEFT JOIN github.pulls         gh ON gh.base_repo LIKE '%checkout-api%'
                                 AND gh.merged_at >= NOW() - INTERVAL '6 hours'
LEFT JOIN pagerduty.incidents  pd ON pd.service   LIKE '%checkout-api%'
                                 AND pd.status    IN ('triggered', 'acknowledged')
LEFT JOIN sentry.issues        s  ON s.project    LIKE '%checkout-api%'
                                 AND s.level      IN ('error', 'fatal')
LEFT JOIN statuspage.incidents sp ON sp.status    IN ('investigating', 'identified')
WHERE ld.key = 'checkout-v2-enabled'
```

Without Coral, this requires 5 separate API clients, 5 auth flows, 5 rate limiters, and custom data normalization — and you still can't JOIN them. Coral makes it a single expression.

---

## How It Works

```
Developer triggers flag evaluation
          │
          ▼
  Coral CLI executes 5-source SQL JOIN
  ┌────────┬─────────┬───────────┬────────┬────────────┐
  │   LD   │  GitHub │ PagerDuty │ Sentry │ Statuspage │
  └────────┴─────────┴───────────┴────────┴────────────┘
          │
          ▼
  Risk Scoring Engine (8 weighted signals → 0–100 score)
          │
          ▼
  Groq LLM → plain-English risk summary
          │
     ┌────┴─────┐
     │          │
  Slack     LaunchDarkly REST API
  alert     (flag turned OFF on BLOCK)
     │
     ▼
  PostgreSQL audit trail
```

---

## Features

**🔍 5-Source Risk Intelligence**
Single Coral SQL JOIN across LaunchDarkly, GitHub, PagerDuty, Sentry, and Statuspage.io — all queried simultaneously, no polling, no glue code.

**⚖️ Weighted Risk Scoring**
Eight signals produce a deterministic 0–100 score: PR size, incident urgency, error frequency, outage impact, and more. Verdict thresholds: SAFE → PARTIAL_ROLLOUT → WARN → BLOCK.

**🤖 Autonomous Intervention**
On a BLOCK verdict, CoralOps calls the LaunchDarkly REST API and turns the flag OFF — without human input. Full audit trail preserved.

**🧠 AI Risk Summaries**
Groq (llama-3.3-70b-versatile) generates a plain-English explanation of every verdict, grounded in the structured Coral evidence.

**⚡ Result Caching**
Identical Coral queries are served from cache at ~100ms with a visible Cache Hit badge — demonstrating Coral's built-in query caching.

**🔔 Slack Alerts**
Formatted WARN/BLOCK alerts dispatched to `#eng-deploys` in real time, including full evidence breakdown and verdict reasoning.

**🪝 LaunchDarkly Webhook**
Flag change events auto-trigger CoralOps evaluations via HMAC-verified webhook — zero manual intervention required.

**📜 Full Audit Trail**
Every evaluation, intervention, and webhook event is persisted in PostgreSQL with ULID-based IDs, Coral SQL snapshot, execution time, and cache status.

---

## Risk Score

| Signal | Condition | Points |
|--------|-----------|-------:|
| PagerDuty active incident | status: triggered / acknowledged | +35 |
| PagerDuty high urgency | urgency: high | +15 |
| GitHub recent PR | merged within lookback window | +15 |
| GitHub large PR | additions > 200 lines | +15 |
| Sentry active error | error/fatal in lookback window | +15 |
| Sentry fatal level | level: fatal | +15 |
| Statuspage incident | status: investigating / identified | +20 |
| Statuspage critical impact | impact: major or critical | +5 |
| **Maximum** | | **100** |

| Score | Verdict | Outcome |
|------:|---------|---------|
| 0–39 | ✅ SAFE | Proceed |
| 40–59 | 🔵 PARTIAL_ROLLOUT | Gradual rollout recommended |
| 60–79 | ⚠️ WARN | Manual review required + Slack alert |
| 80–100 | 🚨 BLOCK | Rollout blocked + flag auto-disabled + Slack alert |

---

## Architecture

```
┌────────────────────────────────────────────────────────────┐
│                        CoralOps                            │
│                                                            │
│  React 19 + Vite        Express + TypeScript               │
│  frontend (:5173)  ──▶  backend (:4000)                    │
│                              │                             │
│                         Coral CLI                          │
│                    (shell-out subprocess)                  │
│                    ┌─────────┴──────────┐                  │
│              5-source SQL JOIN          │                  │
│         LaunchDarkly · GitHub           │                  │
│         PagerDuty · Sentry              │                  │
│         Statuspage.io (custom spec)     │                  │
│                    └─────────┬──────────┘                  │
│                              │                             │
│            ┌─────────────────┼──────────────┐             │
│         Groq API        PostgreSQL       Slack API         │
│       (AI summaries)  (Prisma ORM)   (WARN/BLOCK alerts)  │
└────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Multi-platform data** | [Coral CLI](https://withcoral.com) — federated SQL across 5 SaaS platforms |
| **Backend** | Node.js · Express · TypeScript · Zod · ULID |
| **Database** | PostgreSQL (Docker) · Prisma ORM |
| **LLM** | Groq SDK (llama-3.3-70b-versatile) |
| **Alerts** | Slack Web API (`@slack/web-api`) |
| **Frontend** | React 19 · Vite · TypeScript · Tailwind CSS · Radix UI |
| **Charts** | Recharts |
| **Data fetching** | SWR |
| **Routing** | React Router v7 |

---

## Project Structure

```
CoralOps/
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── evaluations.run.ts        # POST /api/evaluations/run
│   │   │   ├── evaluations.ts            # GET  /api/evaluations, /:id
│   │   │   ├── webhooks.launchdarkly.ts  # POST /api/webhooks/launchdarkly
│   │   │   └── health.ts                 # GET  /api/health
│   │   └── lib/
│   │       ├── coral/        # CLI client · SQL builder · result cache · parser
│   │       ├── scoring/      # 8-signal risk engine
│   │       ├── evaluation/   # Pipeline orchestrator
│   │       ├── llm/          # Groq summary generation
│   │       ├── slack/        # Alert formatting + dispatch
│   │       ├── launchdarkly/ # Autonomous flag write on BLOCK
│   │       └── db/           # Prisma singleton
│   └── prisma/schema.prisma  # Evaluation · Intervention · AuditLog
│
├── frontend/
│   └── src/
│       ├── pages/            # Landing · Dashboard · Result · History · Docs
│       └── components/evaluations/
│           ├── EvaluationForm.tsx      # Flag + service key input
│           ├── EvaluationResult.tsx    # Full verdict display
│           ├── EvidenceGrid.tsx        # Per-source evidence cards
│           ├── CoralSqlPanel.tsx       # Live SQL query inspector
│           ├── EventTimeline.tsx       # Chronological event strip
│           ├── InterventionPanel.tsx   # Autonomous action log
│           └── LlmSummary.tsx          # AI explanation panel
│
├── vulnerable-target-app/    # Demo checkout-api service (fires real Sentry errors)
└── statuspage.yaml           # Custom Coral source spec for Statuspage.io
```

---

## Quick Start

### Prerequisites

- Node.js v20+, npm v9+, Docker
- [Coral CLI](https://withcoral.com) installed and authenticated
- API keys for: LaunchDarkly, GitHub, PagerDuty, Sentry, Groq, Slack

### 1. Clone

```bash
git clone https://github.com/<your-username>/CoralOps.git
cd CoralOps
```

### 2. Connect Coral sources

```bash
coral source add --interactive launchdarkly
coral source add --interactive github
coral source add --interactive pagerduty
coral source add --interactive sentry
coral source add --file ./statuspage.yaml   # Custom Statuspage.io spec
coral source list                            # Verify all 5 connected
```

### 3. Backend

```bash
cd backend
cp .env.example .env       # Fill in all values
docker compose up -d       # PostgreSQL on :5432
npm install
npx prisma migrate dev --name init
npm run dev                # API on :4000
```

### 4. Frontend

```bash
cd ../frontend
cp .env.example .env       # VITE_API_BASE_URL=http://localhost:4000
npm install
npm run dev                # Dashboard on :5173
```

### 5. Verify

```bash
curl http://localhost:4000/api/health
# {"status":"ok","db":"connected","coral_sources":["github","launchdarkly","pagerduty","sentry","statuspage"]}
```

---

## Environment Variables

### `backend/.env`

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/coralops
DIRECT_URL=

PORT=4000
FRONTEND_URL=http://localhost:5173

CORAL_CONFIG_DIR=~/.config/coral
GROQ_API_KEY=

LAUNCHDARKLY_API_KEY=
GITHUB_TOKEN=
PAGERDUTY_API_KEY=
SENTRY_AUTH_TOKEN=

SLACK_BOT_TOKEN=
SLACK_CHANNEL_ID=

# Autonomous intervention
LAUNCHDARKLY_PROJECT_KEY=default
LAUNCHDARKLY_ENV_KEY=production

# Optional
LAUNCHDARKLY_WEBHOOK_SECRET=
STATUSPAGE_API_KEY=
STATUSPAGE_PAGE_ID=
```

### `vulnerable-target-app/.env`

```env
LAUNCHDARKLY_SDK_KEY=sdk-...
SENTRY_DSN=https://...
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/evaluations/run` | Run evaluation pipeline |
| `GET` | `/api/evaluations` | Paginated evaluation history |
| `GET` | `/api/evaluations/:id` | Single evaluation by ID |
| `POST` | `/api/webhooks/launchdarkly` | LaunchDarkly flag change webhook |
| `GET` | `/api/health` | System health + Coral source status |

**`POST /api/evaluations/run` request body:**
```json
{
  "flagKey": "checkout-v2-enabled",
  "serviceKey": "checkout-api",
  "environment": "production",
  "windowHours": 6,
  "autonomousMode": false
}
```

---

## Database Schema

```
evaluations        — Full pipeline output per evaluation
  id               — eval_<ulid>
  flag_key         — e.g. "checkout-v2-enabled"
  service_key      — e.g. "checkout-api"
  risk_score       — 0–100
  verdict          — SAFE | PARTIAL_ROLLOUT | WARN | BLOCK
  confidence       — 0.600–1.000
  summary          — LLM-generated explanation
  coral_sql        — Exact SQL executed
  coral_execution_ms
  coral_cache_hit
  evidence         — EvidenceItem[] (JSON)
  timeline         — TimelineEvent[] (JSON)

interventions      — Autonomous actions on BLOCK/WARN
  action           — pause_rollout | block_change | notify_only
  status           — simulated | applied | skipped

audit_log          — Append-only event log
  event_type       — evaluation_created | alert_sent | intervention_triggered | webhook_received
```

---

## Built With

- **[Coral](https://withcoral.com)** — The multi-platform SQL engine at the heart of CoralOps
- **[LaunchDarkly](https://launchdarkly.com)** — Feature flag state + webhook events + autonomous writes
- **[Groq](https://groq.com)** — LLM inference for risk summaries
- **[PagerDuty](https://www.pagerduty.com)** — Incident signal source
- **[Sentry](https://sentry.io)** — Error tracking signal source
- **[Statuspage.io](https://www.statuspage.io)** — Infrastructure incident signal (custom Coral source spec)
- **[Slack](https://slack.com)** — Alert delivery

---

<div align="center">

Built for the **Coral Hackathon** · MIT License

</div>
