# Butterfly AI

**Every decision creates a ripple. Butterfly shows where it goes.**

Butterfly AI is a decision impact simulator that transforms organisational decisions into interactive ecosystem simulations. Describe any system in natural language, introduce changes, and watch AI simulate the ripple effects across your entire ecosystem.

## Features

- **AI Ecosystem Generation** — Describe any organisation and AI maps entities, relationships, and metrics
- **Interactive Graph Visualization** — React Flow powered ecosystem with animated connections
- **Decision Simulation** — Model direct and indirect impacts with confidence scores
- **Cinematic Ripple Animation** — Watch decisions propagate through the ecosystem
- **AI Department Agents** — CFO, Customer, Operations, Marketing, Engineer, and Investor perspectives
- **Scenario Comparison** — Compare multiple decision pathways side by side
- **Business Value Dashboard** — Quantified ROI and value drivers
- **Live Ripple Feed** — Supabase-powered feed of recent simulations across the hackathon

## Tech Stack

- **Frontend:** Next.js 16, React, TypeScript, Tailwind CSS, Framer Motion, React Flow
- **Backend:** Next.js API Routes
- **AI:** [OpenRouter](https://openrouter.ai) with intelligent mock fallbacks
- **Database:** [Supabase](https://supabase.com) for ecosystem & simulation persistence

## Getting Started

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Description |
|----------|-------------|
| `OPENROUTER_API_KEY` | OpenRouter API key for live AI |
| `OPENROUTER_MODEL` | Model slug (default: `google/gemini-2.0-flash-001`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key (client) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server writes) |
| `NEXT_PUBLIC_APP_URL` | App URL for OpenRouter referrer |

Without API keys, the app uses realistic mock responses for demo scenarios.

### Supabase Setup (required for live feed)

1. Create a free project at [supabase.com](https://supabase.com)
2. **Run `supabase/schema.sql` in the SQL Editor** — this creates the `ecosystems` and `simulations` tables
3. Copy your project URL and keys into `.env.local`

Without step 2, you'll see `Could not find the table` errors in logs. The app still works — persistence and the live feed just won't activate until tables exist.

## Demo Scenarios

1. **Coffee Shop** — Increase coffee prices by 15%
2. **SaaS Company** — Launch AI features
3. **Airline** — Fuel costs increase by 40%
4. **City Government** — Increase property taxes

## Architecture

```
src/
├── app/api/
│   ├── ecosystem/      # Generate + persist ecosystems
│   ├── simulate/       # Run + persist simulations
│   ├── agents/         # OpenRouter agent perspectives
│   └── simulations/    # Live feed from Supabase
├── lib/
│   ├── openrouter.ts   # OpenRouter client
│   ├── supabase-service.ts  # Supabase persistence
│   ├── ai-service.ts   # AI simulation engine
│   └── ripple-engine.ts
supabase/
└── schema.sql          # Database schema
```

## Future Integrations

Architecture supports future connection to:
- CRM systems (Salesforce, HubSpot)
- ERP systems (SAP, Oracle)
- Financial systems (QuickBooks, Xero)
- HR systems (Workday, BambooHR)
