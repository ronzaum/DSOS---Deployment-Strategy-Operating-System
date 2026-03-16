# DS-OS — Deployment Strategy Operating System

**Live demo:** [structured-ai-dsos.onrender.com](https://structured-ai-dsos.onrender.com)
Access code: `iloveregulations`

A system that structures the full lifecycle of AI deployments into AEC engineering firms —
from first client contact through feature iteration, issue resolution, and knowledge
compounding. Built for Structured AI.

Every deployment compounds intelligence. The second client onboards with one deployment's
learnings. The fifth starts with four. Nothing stays in someone's head.

---

## The Problem

Structured AI works with AEC design engineering firms under a forward deployed engineer
model. Every firm is different: different tools, different workflows, different building
code priorities, different QA/QC conventions. Deploying AI into these firms requires deep
domain knowledge — someone who can read a client's checklist, understand what the items
actually mean in practice, translate that into product requirements, and track the signal
from client conversation to shipped feature.

Without that structure:
- Client checklists arrive and sit uninterpreted
- Feature requests get tracked ad hoc, if at all
- Deployment learnings don't compound across clients
- Engineers running deployments have no single source of truth to work from

DS-OS is the system that solves this.

---

## Three Interfaces

DS-OS operates through three layers working together:

```
Commands        →    Markdown Files    →    API    →    Frontend
(drive the work)     (store the data)       (serve it)  (see the data)
```

| Layer | What it does | Who uses it |
|---|---|---|
| **Frontend** | Live dashboard — clients, deployments, playbook, knowledge base, intake signals | Everyone on the team |
| **API** | Express server that parses markdown into JSON, enforces auth, watches for live file changes | Frontend |
| **Commands** | Claude Code slash commands that execute deployment operations and write state | Deployment Strategist |

The frontend reads. The commands write. The API bridges them. All three share the same
markdown files as the single source of truth.

---

## Frontend

A React dashboard that polls the API every 5 seconds. When a command updates a file,
the dashboard reflects it.

### Overview
Entry point. State of all deployments at a glance.
- Stats bar — active deployments, avg onboarding time, open issues, signal feed items
- Deployment table — every client with phase, health, adoption, issues, next action
- Quick-view panel — click any client row to see a summary without leaving the page
- Signal feed — timestamped stream of client interactions, intake signals, system changes

### Client Detail
Deep view into any single client. Six tabs:

| Tab | Contents |
|---|---|
| Overview | Profile, commercial, deployment state, KPI indicators, intervention log |
| Constraint Map | User types, current tools, friction points, product-fit matrix |
| Deployment Plan | Method, phase timeline, feature sequence, milestones, risk register |
| Issues | Full issue log with ID, status, classification, severity, resolution |
| Interactions | Timestamped history of every significant touchpoint |
| Stakeholders | Key people, priorities, communication style, trust level |

### Playbook
Deployment patterns by client type. Resolution patterns by issue type. Method registry.
Cross-client comparison charts. Client names are anonymised for non-DS roles — patterns
stay useful, identities stay hidden.

### Knowledge Base
Four sections of AEC domain and product intelligence: AEC domain context, building codes
reference, QA/QC workflows, Structured AI product capabilities. Interactive, expandable.
Reference layer that every command reads before producing output.

---

## API

Express server that parses markdown files into structured JSON and serves them over HTTP.

### Endpoints

```
Public:
  GET  /api/health              — server status
  POST /api/auth/login          — login with name + role, returns JWT

Authenticated:
  GET  /api/overview            — stats, deployment table, signal feed
  GET  /api/clients             — all clients (summary)
  GET  /api/clients/:slug       — single client (full detail, field-filtered by role)
  GET  /api/playbook            — deployment + resolution patterns
  GET  /api/methods             — method registry
  GET  /api/knowledge           — all knowledge sections
  GET  /api/knowledge/:section  — single knowledge section
  GET  /api/signals             — parsed intake signals
  GET  /api/system/log          — system-level change history
```

### Live File Watching

The API watches `/data/` with chokidar. When any markdown file changes — from a command,
a manual edit, or an external tool — the relevant cache reloads automatically. The frontend
gets fresh data on its next poll. No restart needed.

---

## Command System

DS-OS commands are Claude Code slash commands. Each reads prior state, produces output,
and writes it to the relevant file.

### Deployment Operations

| Command | What it does |
|---|---|
| `/dev:explore` | Exploration mode. Analyse and understand before implementing. |
| `/dev:create-plan` | Design implementation plan after exploration. |
| `/dev:execute` | Implement precisely as planned. |
| `/dev:review` | Comprehensive code review. |
| `/dev:create-issue` | Capture a new issue mid-development. |
| `/dev:document` | Update documentation after code changes. |

### Intake

The core work commands. Translate raw client signals — meeting notes, transcripts,
checklists — into structured product intelligence.

| Command | What it does |
|---|---|
| `/intake` | Parse raw client signal into structured tags (discipline, intent, action) → `data/signals/` |
| `/intake-push` | Package accumulated signals into a product brief for the COO + Linear issues for the engineering team |

### How Intake Works

Client signals come in raw — a transcript from a weekly catch-up, a checklist emailed by
an engineer, a note from a site visit. `/intake` parses and tags each item:

- **Discipline** — which part of AEC does this relate to (MEP, structural, architectural, etc.)
- **Intent** — what the client is trying to achieve
- **Action** — what should happen next (feature request, issue log, playbook update, etc.)

The raw signal is always preserved alongside the structured output. Nothing is lost.

`/intake-push` runs when signals have accumulated. It produces:
1. A product brief (for the COO/product lead) — prioritised feature recommendations with client context
2. Linear issues (for the engineering team) — structured tickets with full traceability back
   to the original client signal

This closes the loop from "client said X in a meeting" to "engineer picks up the ticket"
with full context and no information loss.

---

## Data Model

All state lives in markdown files. No external database. Files are the database.

```
/data/
├── clients/                    # One file per client (single source of truth)
│   ├── syska_hennessy.md
│   ├── gpd_group.md
│   ├── auld_white.md
│   ├── four_creeks.md
│   └── sjb.md
├── knowledge/                  # Domain knowledge (reference, not state)
│   ├── aec_domain.md           # AEC industry context, discipline map
│   ├── building_codes.md       # NEC, ASHRAE, IBC, common compliance checks
│   ├── qaqc_workflows.md       # How QA/QC actually works at AEC firms
│   └── structured_product.md  # Structured AI product capabilities and roadmap
├── playbook/                   # Institutional memory
│   ├── deployment_playbook.md  # Patterns by client type
│   ├── resolution_patterns.md  # Issue types and proven solutions
│   └── method_registry.md      # Current deployment methods and rules
├── signals/                    # Intake output (parsed client signals)
└── system/
    ├── system_log.md           # All system-level changes (timestamped)
    └── architecture.md         # How DS-OS operates
```

### Client File Schema

Every client file follows the same structure:

| Section | Contents |
|---|---|
| Profile | Company, sector, size, disciplines, key contacts |
| Commercial | Contract value, term, renewal, success criteria, economic buyer |
| Deployment State | Current phase, features live, user count, adoption %, health |
| Constraint Map | User types, current tools, friction points, product-fit matrix |
| Deployment Plan | Method, phase sequence, timeline, milestones, risk flags |
| Issue Log | All issues with ID, status, classification, severity, resolution |
| Interaction History | Timestamped entries of every significant touchpoint |
| Stakeholder Map | Key people, priorities, communication style, trust level |
| Playbook Contributions | Learnings this client has contributed to the system |

### How Intelligence Compounds

Every resolved issue feeds the playbook. Every client interaction runs through Intake.
Patterns from client one inform client two. By the fifth deployment, the system carries
four deployments of proven patterns, resolution precedents, and validated methods.
The bespoke layer shrinks. The velocity increases.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Recharts, react-query |
| API | Express, Node.js, chokidar (file watching), jsonwebtoken |
| Data | Markdown files (parsed to JSON at runtime) |
| Commands | Claude Code (Anthropic CLI) |
| Integration | Linear API (issue tracking) |

---

## Local Setup

**Prerequisites:** Node.js 18+, Git

```bash
# Install API dependencies
cd api && npm install && cd ..

# Install frontend dependencies
cd frontend && npm install && cd ..

# Terminal 1 — start the API (port 3001)
cd api && npm start

# Terminal 2 — start the frontend dev server
cd frontend && npm run dev
```

Open `http://localhost:5173`. The dashboard updates live as commands modify markdown files.

---

## Simulated Data

All client data in `/data/clients/` is fabricated for demonstration purposes. Company
profiles use publicly available information; all deployment data, commercial terms, issues,
interactions, stakeholder details, and usage metrics are fictional. Each client file carries
a visible disclaimer.

The system plumbing is real. The API reads from markdown files, watches for changes, and
the frontend reflects updates in real time. Data created through commands (intake signals,
deployment plans, issue logs) is live and persists. Only the seed data is simulated.
