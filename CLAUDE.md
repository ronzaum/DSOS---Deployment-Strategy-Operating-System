# Structured AI DS-OS — Operating Instructions

**Project:** DS-OS (Deployment Strategy Operating System) for Structured AI
**Built by:** Ron Zaum
**Purpose:** Working prototype built for Ron's onsite day at Structured AI (YC F25). Not an
internal tool — a showstopper demo that proves Ron can solve the exact problems the team
named in calls with Raymond and Issy.

---

## What This Is

DS-OS is a fully working deployment operating system — React frontend, Express API, markdown
data model, and Claude Code command layer — that demonstrates how Ron would structure
Structured AI's client deployments, product iteration cycle, and knowledge compounding.

**The demo IS the interview.** Raymond said he preferred working together over formal
interviews. This system is how Ron shows up to Wednesday having already built the answer.

---

## Structured AI — The Company

AI agents that automate QA/QC, code compliance, and document sync for AEC design engineering
firms. Computer vision trained on engineering symbols. Green/red pass/fail overlaid directly
on drawings. Deployed inside the tools engineers already use (Revit, Word, Excel, SharePoint).

**YC F25. ~$1M raised. 5-6 clients. Moving to NYC April 2026.**

**The team:**
- **Raymond Zhao** — CEO, 23, Oxford (Maths). Vision, BD, fundraising. Not a technical
  founder. Wanted to be an architect; now automating what deterred him.
- **Issy Greenslade** — COO/CPO, Oxford (Economics). Product + operations. No AEC background
  when they started — immersed from scratch. Loves Claude Code. Her words: "Vertical products
  win through domain knowledge and data moats, not through what you can build in Lovable in a
  day."
- **Brandon Abreu Smith** — CTO, Oxford (Physics). Built AI tools at Syska Hennessy since 17.
  Deep AEC connection but narrowly MEP/Syska-specific.
- **Patra Urairat** — Chief of Staff, Oxford (gap year). "Whatever needs doing."

**Clients:** Syska Hennessy (flagship — origin story, Brandon worked there), GPD Group,
Auld & White, 4Creeks, SJB (Australia)

---

## The Gap This System Addresses

These are Structured AI's stated pain points. Every part of DS-OS addresses one or more.

| Pain Point | Raymond's Words | What DS-OS Shows |
|---|---|---|
| No domain expert | "We need people who've done QA/QC before" | Ron has 10 years AEC + ran 3 enterprise pilots |
| Ad hoc processes | "Right now it's being done quite ad hoc" | DS-OS structures the entire deployment lifecycle |
| Can't interpret client checklists | "Bottleneck is understanding what that actually means" | Ron reads these natively — he wrote them as an architect |
| No deployment function | Engineers doing double duty | DS-OS is the deployment operating system |
| Slow product iteration | No bridge between product and buyer | Ron IS the user persona. Was their customer. |

---

## Who Ron Is

~10 years AEC: architect (Bartlett UCL), construction, developer. Co-founded ITAMA (2024-2026):
200+ field interviews with AEC professionals. 3 enterprise pilots from first interview through
go-live. ~1TB of unstructured AEC data processed (234,567 files). £600k in invisible rework
costs surfaced. 3 POC clients closed to signed contracts. 8 inbound leads from demos, zero
sales function.

**Positioning:** "I used to be your customer." The only person who has both been the AEC buyer
AND built a product in this exact problem space. Sat across the table from AEC buyers 200+
times and knows why firms resist adoption and how to fix it on site.

Full context in `private/context/` and `private/structured_ai/`. Do not surface this in
the app or API.

---

## DS-OS Workflow — Three Parts

The system operates as a three-part workflow that covers the full deployment lifecycle:

- **Part 1 answers:** "What did the client say?" (capture, translate, brief)
- **Part 2 answers:** "What do we do about it?" (prioritize, sequence, assign, unblock)
- **Part 3 answers:** "How do we deliver it?" (package, present, ship)

### Part 1: Input (done)
Capture → Translation → Brief. Raw client signals (checklists, transcripts, meeting notes)
come in, get parsed and translated into structured data, then packaged into product briefs
that actionate change in the product. This is the bridge between what clients say and what
the team builds.

### Part 2: Deployment (next)
The live operational layer. Two views:

1. **Deployment Board** — A cross-client dashboard of all active deployments. Priority queues,
   risks, requests, timelines, and success metrics. Answers: "Where are we with each client?
   What's next to succeed? Where are we blocked?"

2. **Feature Tracker** — A feature-centric view of all 7 product capabilities. How developed
   is each feature, where has it been tested, who is working on it, how far from piloting.
   Answers: "What's the state of our product across all clients?"

### Part 3: Assets (future)
The output layer. Once inputs have been processed and deployments are clear, this is where
assets get created — one-pagers, slides, presentations, internal and external materials for
presenting new features, client pilots, and deployment plans. This is the part of a DS role
where you actually set up and package deployments for delivery.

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
│   └── intake/           # Intake (parse client signals, push to Linear/product brief)
├── api/                  # Express API server
│   ├── server.js
│   ├── parsers/          # Markdown → JSON parsers per data type
│   └── middleware/       # JWT auth, RBAC, audit logging
├── data/                 # All state lives here. Markdown files = the database.
│   ├── clients/          # One file per client (syska_hennessy.md, gpd_group.md, etc.)
│   ├── knowledge/        # AEC domain knowledge + Structured AI product reference
│   ├── playbook/         # Deployment patterns, resolution patterns, method registry
│   ├── signals/          # Parsed client signals (Intake output)
│   └── system/           # System log, architecture
├── frontend/             # React + Vite + TypeScript + Tailwind + shadcn/ui
├── issues/               # Issue tracker (014 issues, zero-padded numbering)
├── plans/                # Implementation plans per issue
└── private/              # Ron's strategic context — never expose in app or API
    ├── context/          # Call transcripts, CVs, call prep
    └── structured_ai/    # Deep research: product, team, clients, competitors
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

### Intake workflow
| Command | Purpose |
|---|---|
| `/intake` | Parse raw client signal (transcript, meeting note, checklist) into structured tags → `data/signals/` |
| `/intake-push` | Package accumulated signals into product brief (for Issy) + Linear issues (for technical team) |

---

## Conventions

- All state lives in markdown files. No external database. Files are the database.
- Commands write. Frontend reads. State must always go to a file — never only in conversation.
- `private/` is Ron's strategic context. Never surface in the app, API, or any output.
- Data is simulated. Client deployment data is fabricated for the demo. The plumbing is real.
- The five clients are: Syska Hennessy, GPD Group, Auld & White, 4Creeks, SJB. Do not invent new ones.
- Tech stack is fixed: React + Vite + TypeScript + Tailwind + shadcn/ui (frontend),
  Express + Node.js + chokidar + JWT (API). Do not introduce new frameworks.
- Issues are tracked in `/issues/` with zero-padded numbering (001, 002...). Currently at 014.
- Wednesday is the onsite day. Everything in this project is built toward that.
