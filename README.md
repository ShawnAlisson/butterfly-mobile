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

## Tech Stack

- **Frontend:** Next.js 15, React, TypeScript, Tailwind CSS, Framer Motion, React Flow
- **Backend:** Next.js API Routes
- **AI:** OpenAI integration with intelligent mock fallbacks

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

### Optional: Enable Live AI

Set your OpenAI API key to enable live LLM-powered ecosystem generation:

```bash
OPENAI_API_KEY=your_key_here
```

Without an API key, the app uses realistic mock responses for demo scenarios.

## Demo Scenarios

1. **Coffee Shop** — Increase coffee prices by 15%
2. **SaaS Company** — Launch AI features
3. **Airline** — Fuel costs increase by 40%
4. **City Government** — Increase property taxes

## Architecture

```
src/
├── app/                    # Next.js pages and API routes
│   ├── api/
│   │   ├── ecosystem/      # Ecosystem generation
│   │   ├── simulate/       # Decision simulation
│   │   └── agents/         # AI agent perspectives
│   ├── simulate/           # Main simulation experience
│   └── page.tsx            # Landing page
├── components/
│   ├── landing/            # Hero, use cases, value dashboard
│   ├── ecosystem/          # Graph, nodes, creation
│   ├── simulation/         # Decision input, ripple, impact
│   └── agents/             # Department agent perspectives
├── lib/
│   ├── ai-service.ts       # AI simulation engine
│   ├── mock-data.ts        # Pre-built ecosystems
│   └── ripple-engine.ts    # Animation state machine
└── types/                  # TypeScript definitions
```

## Future Integrations

Architecture supports future connection to:
- CRM systems (Salesforce, HubSpot)
- ERP systems (SAP, Oracle)
- Financial systems (QuickBooks, Xero)
- HR systems (Workday, BambooHR)
