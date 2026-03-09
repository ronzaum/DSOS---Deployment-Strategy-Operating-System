# Wednesday Onsite — Pain Point Checklist

Five pain points. Five demonstrations. If all five are solved and showable, Ron's in.

---

## 1. No Domain Expert
> Raymond: "We need people who've done QA/QC before"

**What solving this looks like:** Ron can read a raw AEC client checklist and produce output that a civil engineer would trust — code references, failure modes, dollar costs, product coverage assessments — without being told what any of it means.

**How to demonstrate in DS-OS:**
- Open a parsed signal file live: `data/signals/parsed/2026-03-09-syska-hennessy-group-checklist-parsed.md`
- Show: NEC Article 210/220/240 references, ASHRAE 62.1, duct coordination failure modes ($10K–$50K rework cost), honest SUPPORTED / NOT SUPPORTED / PARTIALLY SUPPORTED assessments
- Run `/intake` on a new raw checklist in front of them — paste in text, watch it come back tagged, contextualized, with code refs

**Current status:**
- [x] 2 real client checklists parsed (Syska + Auld & White)
- [x] Each item tagged: discipline + intent + action
- [x] Code references embedded (NEC, ASHRAE, IMC, IBC)
- [x] Failure modes with cost impacts included
- [x] Product coverage honestly assessed (not just "yes we cover this")
- [x] Knowledge base populated: `data/knowledge/aec_domain.md`, `building_codes.md`, `qaqc_workflows.md`
- [ ] `/intake` command works reliably on a new checklist in the room (verify live before Wednesday)

---

## 2. Ad Hoc Processes
> Raymond: "Right now it's being done quite ad hoc"

**What solving this looks like:** There's a structured operating system behind every deployment. Each client has a phase, a health status, a deployment plan, an issue log, a stakeholder map, and a playbook contribution. Nothing lives in someone's head or a random doc.

**How to demonstrate in DS-OS:**
- Open the Overview page: show all 5 clients in the deployment pipeline with phases, health dots, adoption %, open issues, next action
- Click into Syska (Phase 2, green) vs Auld & White (Phase 1, amber) — show the difference in a structured way
- Open the Deployment Plan tab on any client — show phase sequence, milestones, risk flags
- Show the Playbook page: patterns accumulated across deployments, confidence levels, source clients, resolution patterns

**Current status:**
- [x] Overview dashboard: deployment pipeline swimlane, stats bar, deployment table, feature adoption heatmap, signal feed
- [x] All 5 clients with full client detail (6 tabs: Overview, Constraint Map, Deployment Plan, Issues, Interactions, Stakeholders)
- [x] Playbook page: deployment patterns + resolution patterns + method registry + cross-client metrics
- [x] API auto-refreshes from markdown on file change (~5s) — changes made live via command show instantly
- [ ] Verify client detail pages load correctly for all 5 clients before Wednesday
- [ ] Verify playbook page shows real cross-client comparison data

---

## 3. Can't Interpret Client Checklists
> Raymond: "Bottleneck is understanding what that actually means"

**What solving this looks like:** A raw checklist that arrives from a client as a list of bullet points comes back as a structured document — every item explained in context, tagged by discipline and intent, mapped to specific codes, tied to known failure modes, and assessed against product capabilities. This is what Structured AI cannot currently do without Ron.

**How to demonstrate in DS-OS:**
- Open the Intake page: show 2 signals in the table, stats (30 items, 7 covered, 16 gaps, 1 push)
- Expand the cross-client patterns section: 4 patterns detected across both checklists (drawing-to-drawing consistency failures, etc.)
- Open the raw vs parsed comparison: show what came in (`data/signals/raw/`) vs what came out (`data/signals/parsed/`)
- Run `/intake` live on a fresh checklist — the room watches it get parsed in real time

**Current status:**
- [x] Intake page built and working (stats, signals table, push status, cross-client patterns)
- [x] 2 parsed signals with full AEC context
- [x] Patterns page shows cross-client coverage breakdown (8 already covered, 17 product gaps, 3 config fixes)
- [x] Raw signals preserved alongside parsed output
- [ ] `/intake` command works reliably on a new checklist live (test this before Wednesday)
- [ ] Have a new raw checklist ready to paste in during the demo (prepare one)

---

## 4. No Deployment Function
> Engineers doing double duty — no one owns the deployment lifecycle

**What solving this looks like:** DS-OS *is* the deployment function. Every client interaction is logged, every issue tracked, every pattern captured. The deployment strategist role exists in the system — commands written, decisions recorded, nothing lost between sessions.

**How to demonstrate in DS-OS:**
- Walk the system architecture: Commands → Markdown → API → Frontend (one sentence, then show it)
- Open terminal: run a command, watch the frontend update live (5s)
- Show system log: `data/system/system_log.md` — every state change timestamped
- Point to the structure: "Before this, who owned this? Now there's a system."

**Current status:**
- [x] Full API + frontend + command layer working
- [x] File watching via chokidar (changes show in frontend in ~5s)
- [x] Live polling frontend (updates every 5s)
- [x] Auth + RBAC (DS role sees everything, other roles see filtered views)
- [x] Audit log at `/api/audit`
- [ ] Clean the system log of stale "Scope AI" references (Issues 001/007) before Wednesday
- [ ] Verify the live update demo works: edit a markdown file → see it reflect in browser (test before Wednesday)
- [ ] Add a simple start script so both API + frontend launch with one command (Issue 014)

---

## 5. Slow Product Iteration
> No bridge between product and buyer — Ron IS the user persona

**What solving this looks like:** A client says something in a meeting. That signal gets parsed, tagged, cross-referenced against other clients, and packaged into a prioritised product brief for Issy (COO) and a structured ticket for Brandon (CTO) — with full traceability from "what they said" to "what gets built."

**How to demonstrate in DS-OS:**
- Show the intake-push flow: "Here's what just happened after the Syska + Auld & White calls"
- Open `data/signals/patterns.md`: 4 cross-client patterns detected, coverage breakdown surfaced
- Show the Intake page pattern section: which gaps appear across multiple clients (those are the high-priority product items)
- Explain the brief that would go to Issy and the ticket that would go to Brandon

**Current status:**
- [x] Signal parsing working (2 checklists parsed, patterns detected)
- [x] Cross-client pattern detection (patterns.md populated on push)
- [x] Intake page surfaces the patterns in the UI
- [ ] Product brief output file — a formal prioritised brief in `data/signals/` that could literally be handed to Issy (not yet generated — build this before Wednesday)
- [ ] `/intake-push` command — confirm it produces a product brief document (currently produces patterns.md but not a named deliverable)
- [ ] Have the product brief ready as a printable/showable artifact on the day

---

## Go / No-Go Before Wednesday

| Pain Point | Frontend Shows It | Backend Serves It | Live Demo Works | Ready? |
|---|---|---|---|---|
| 1. Domain Expert | Intake + Knowledge | Parsed signals | `/intake` on new checklist | Partial |
| 2. Ad Hoc Processes | Overview + Client Detail + Playbook | All endpoints working | Edit → refresh demo | Partial |
| 3. Interpret Checklists | Intake page | Parsed + patterns API | `/intake` live | Partial |
| 4. Deployment Function | Full system tour | API + auth + audit | Command → frontend update | Partial |
| 5. Slow Iteration | Intake patterns | Patterns endpoint | Brief → Linear ticket | Not yet |

**Everything in the "Not yet" column needs to be built before Wednesday.**
**Everything "Partial" needs to be verified and tested before Wednesday.**
