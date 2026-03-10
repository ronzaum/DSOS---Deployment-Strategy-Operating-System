# DS-OS — Operating Instructions

**Project:** DS-OS (Deployment Strategy Operating System) for Structured AI
**Purpose:** A fully working deployment operating system that structures client deployments,
product iteration, and knowledge compounding for AEC-focused AI products.

---

## What This Is

DS-OS is a deployment operating system — React frontend, Express API, markdown data model,
and Claude Code command layer — that manages the full lifecycle of AI deployments into AEC
design engineering firms.

Structured AI builds AI agents that automate QA/QC, code compliance, and document sync for
AEC firms. Computer vision trained on engineering symbols. Green/red pass/fail overlaid
directly on drawings. Deployed inside the tools engineers already use (Revit, Word, Excel,
SharePoint).

DS-OS is the operational layer that structures how those deployments are planned, tracked,
and iterated on across multiple clients.

---

## What DS-OS Solves

| Problem | How DS-OS Addresses It |
|---|---|
| Client checklists arrive and sit uninterpreted | Intake system parses and tags every signal with discipline, intent, and action |
| Ad hoc deployment tracking | Structured deployment lifecycle with phases, milestones, and risk tracking |
| Learnings don't compound across clients | Playbook and knowledge base accumulate patterns from every deployment |
| No single source of truth for deployments | One markdown file per client, one system of record |
| Slow product iteration cycle | Intake-to-brief pipeline bridges client signals to engineering tickets |

---

## DS-OS Workflow — Three Parts

The system operates as a three-part workflow that covers the full deployment lifecycle:

- **Part 1 answers:** "What did the client say?" (capture, translate, brief)
- **Part 2 answers:** "What do we do about it?" (prioritize, sequence, assign, unblock)
- **Part 3 answers:** "How do we deliver it?" (package, present, ship)

### Part 1: Input (done)
Capture → Translation → Brief. Raw client signals (checklists, transcripts, meeting notes)
come in, get parsed and translated into structured data, then packaged into product briefs
that drive change in the product. This is the bridge between what clients say and what
the team builds.

### Part 2: Deployment (next)
The live operational layer. Two views:

1. **Deployment Board** — A cross-client dashboard of all active deployments. Priority queues,
   risks, requests, timelines, and success metrics. Answers: "Where are we with each client?
   What's next to succeed? Where are we blocked?"

2. **Feature Tracker** — A feature-centric view of all product capabilities. How developed
   is each feature, where has it been tested, who is working on it, how far from piloting.
   Answers: "What's the state of our product across all clients?"

### Part 3: Assets (future)
The output layer. Once inputs have been processed and deployments are clear, this is where
assets get created — one-pagers, slides, presentations, internal and external materials for
presenting new features, client pilots, and deployment plans.

**Weekly deployment brief PDF** — triggered from Deployments page ("Generate Weekly Deployment
Brief" button), generates Monday overview of all active deployments, priorities, risks, and
actions. Must be configured when Part 3 is developed.

---

## How the System Works

```
Commands (Claude Code) → write to → Markdown Files → watched by → API → served to → Frontend
```

**Commands** — slash commands that execute deployment operations: parse client checklists
into structured signals, track features, update the playbook, push product briefs.

**API** (api/server.js) — Express server that reads markdown files, parses to JSON, serves
over HTTP. JWT auth. File watching via chokidar (auto-reloads on markdown change, ~5s).

**Frontend** (frontend/) — React dashboard. Live polling. Reflects every command update
within ~5 seconds. Read-only. Dark theme, data-dense.

---

## Dev Setup — Starting the Servers

**Always use `npm run dev` for the API. Never `node server.js` directly.**

`node server.js` loads the file once into memory and never reloads. If `server.js` changes
after the process starts, the running process executes stale code — new routes don't exist,
requests fall through to wrong handlers, and the symptoms are misleading (code looks correct
on disk, behaviour is wrong at runtime).

`npm run dev` uses `node --watch` which auto-restarts on any file change.

```bash
# API (port 3001) — always use this
cd api && npm run dev

# Frontend (port 8080)
cd frontend && npm run dev
```

If you start the API and then modify `server.js`, the server restarts automatically within
~1 second. If you run `node server.js` instead and modify the file, restart manually.

---

## Directory Structure

```
/
├── .claude/commands/      # Custom Claude Code slash commands
│   ├── dev/              # Dev workflow (explore, plan, execute, review, document)
│   └── dsos/             # DS-OS operations (client mgmt, intake, deployments, assets)
├── api/                  # Express API server
│   ├── server.js
│   ├── config/           # roles.js (RBAC), clients.js (KNOWN_CLIENTS)
│   ├── parsers/          # Markdown → JSON parsers per data type
│   └── middleware/       # JWT auth, RBAC, audit logging
├── data/                 # All state lives here. Markdown files = the database.
│   ├── clients/          # One file per client (syska_hennessy.md, gpd_group.md, etc.)
│   ├── knowledge/        # AEC domain knowledge + Structured AI product reference
│   ├── playbook/         # Deployment patterns, resolution patterns, method registry
│   ├── signals/          # Parsed client signals (Intake output)
│   ├── structured_ai/    # Product, team, clients, competitors reference
│   └── system/           # System log, architecture
├── frontend/             # React + Vite + TypeScript + Tailwind + shadcn/ui
├── issues/               # Issue tracker (zero-padded numbering)
├── plans/                # Implementation plans per issue
└── private/              # Internal context — never expose in app or API
```

---

## Custom Commands

### Dev workflow
| Command | Purpose |
|---|---|
| `/dev:explore` | Explore and understand before implementing anything |
| `/dev:create-plan` | Design implementation plan after exploration |
| `/dev:execute` | Implement precisely as planned |
| `/dev:review` | Comprehensive code review |
| `/dev:peer-review` | Review findings from another model |
| `/dev:document` | Update docs after code changes |
| `/dev:create-issue` | Capture a new issue mid-development |
| `/dev:learning-opportunity` | Teaching mode |

### DS-OS operations
| Command | Purpose | Status |
|---|---|---|
| `/dsos:add-client` | Create new client file (CLI-only — no frontend equivalent) | Full |
| `/dsos:log-issue` | Append issue to a client's Issue Log | Full |
| `/dsos:add-interaction` | Append interaction to a client's Interaction History | Full |
| `/dsos:capture-signal` | Quick-capture a client signal to `data/inputs/` | Full |
| `/dsos:flag-risk` | Add risk to a client's Risk Register | Full |
| `/dsos:intake` | Parse raw client signal into structured tags → `data/signals/` | Full |
| `/dsos:intake-push` | Package signals into product brief + Linear issues for team | Full |
| `/dsos:translate` | Call translation API from CLI | Full |
| `/dsos:create-brief` | Create product brief in `data/inputs/brief/` | Stub |
| `/dsos:update-plan-status` | Change action plan status (Open/In Progress/Completed) | Stub |
| `/dsos:reprioritize` | Override client priority with reason | Stub |
| `/dsos:advance-phase` | Move client to next deployment phase | Stub |
| `/dsos:assign-feature` | Assign feature to client with target phase | Stub |
| `/dsos:mark-ready` | Mark feature as production-ready | Stub |
| `/dsos:generate-asset` | Generate new asset draft | Stub |
| `/dsos:generate-brief` | Generate weekly deployment brief PDF | Stub |
| `/dsos:regenerate-asset` | Regenerate asset with feedback | Stub |
| `/dsos:approve-asset` | Approve draft → final PDF | Stub |
| `/dsos:discard-asset` | Delete/discard an asset | Stub |
| `/setup:ingest` | Ingest data — routes to `data/knowledge/` or `data/inputs/` | Full |
| `/setup:go-live` | Patch real client data into client files | Full |

---

## Conventions

- All state lives in markdown files. No external database. Files are the database.
- Commands write. Frontend reads. State must always go to a file — never only in conversation.
- `private/` is internal context. Never surface in the app, API, or any output.
- The five clients are: Syska Hennessy, GPD Group, Auld & White, 4Creeks, SJB. Do not invent new ones.
- Tech stack is fixed: React + Vite + TypeScript + Tailwind + shadcn/ui (frontend),
  Express + Node.js + chokidar + JWT (API). Do not introduce new frameworks.
- Issues are tracked in `/issues/` with zero-padded numbering (001, 002...).
