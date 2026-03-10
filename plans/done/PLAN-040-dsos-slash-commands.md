# PLAN-040: DS-OS Slash Commands

**Overall Progress:** `100%`

## TLDR
Create `.claude/commands/dsos/` folder with 19 slash commands that mirror every frontend write action plus a CLI-only `add-client` command. 7 fully written, 12 stubs. Move existing intake commands from `intake/` → `dsos/`. Delete old `intake/` folder.

## Critical Decisions
- **Direct markdown writes** — commands write to `data/` files directly (not through API). Chokidar picks up changes → API cache refreshes → frontend polls → UI updates. Simpler, fewer moving parts.
- **Flat naming** — all commands in one `dsos/` folder with simple names (e.g., `/dsos:log-issue`). No sub-grouping.
- **Existing intake commands move as-is** — `/intake` → `/dsos:intake`, `/intake-push` → `/dsos:intake-push`, `/intake:create-translation` → `/dsos:translate`. Content unchanged except command name references.
- **Client template** — `add-client` creates a new `.md` file matching the 10-section structure in existing client files (Profile, Commercial, Deployment State, Constraint Map, Deployment Plan, Issue Log, Interaction History, Stakeholder Map, Playbook Contributions, Champions).
- **Stubs** — contain command name, one-line purpose, expected arguments, and a placeholder body. Enough to invoke but not fully fleshed out.

## Tasks

### Group A: Scaffold and Move (foundation)

- [x] 🟩 **Step 1: Create `dsos/` folder and move existing commands**
  - [x] 🟩 Create `.claude/commands/dsos/` directory
  - [x] 🟩 Copy `.claude/commands/intake/intake.md` → `.claude/commands/dsos/intake.md` — update self-references from `/intake` to `/dsos:intake` and `/intake-push` to `/dsos:intake-push`
  - [x] 🟩 Copy `.claude/commands/intake/intake-push.md` → `.claude/commands/dsos/intake-push.md` — update self-references from `/intake-push` to `/dsos:intake-push` and `/intake` to `/dsos:intake`
  - [x] 🟩 Copy `.claude/commands/intake/create-translation.md` → `.claude/commands/dsos/translate.md` — update self-references from `/intake:create-translation` to `/dsos:translate`
  - [x] 🟩 Delete `.claude/commands/intake/` folder

### Group B: Tier 1 — Full Commands (high-value, fully written)

- [x] 🟩 **Step 2: Write `/dsos:add-client`**
  - [x] 🟩 Prompt collects: company name, sector, size, HQ, source, initial contact name/role, date
  - [x] 🟩 Generates slug from company name (lowercase, underscores — matching existing: `auld_white`, `gpd_group`, `syska_hennessy`, `4creeks`, `sjb`)
  - [x] 🟩 Creates `data/clients/{slug}.md` with all 10 sections populated with provided data + empty tables/placeholders for sections that need filling later
  - [x] 🟩 Adds simulated data notice at top (matching existing files)
  - [x] 🟩 Validates slug doesn't already exist before writing
  - [x] 🟩 Confirms creation with file path and next steps

- [x] 🟩 **Step 3: Write `/dsos:log-issue`**
  - [x] 🟩 Prompt collects: client slug, title, severity (blocking/degrading/minor), category, description
  - [x] 🟩 Reads `data/clients/{slug}.md`, finds `## Issue Log` section
  - [x] 🟩 Determines next ISSUE number by counting existing `### ISSUE-` entries
  - [x] 🟩 Appends new issue block in the exact format used by existing issues (Status: Open, Logged date, Source, Category, Severity, Description)
  - [x] 🟩 Writes updated file

- [x] 🟩 **Step 4: Write `/dsos:add-interaction`**
  - [x] 🟩 Prompt collects: client slug, date, source (call/email/meeting/log/milestone), summary
  - [x] 🟩 Reads `data/clients/{slug}.md`, finds `## Interaction History` table
  - [x] 🟩 Appends new row to the markdown table: `| {date} | {source} | {summary} |`
  - [x] 🟩 Writes updated file

- [x] 🟩 **Step 5: Write `/dsos:capture-signal`**
  - [x] 🟩 Prompt collects: client slug, description, type (checklist/call-notes/deployment-observation/other), discipline
  - [x] 🟩 Creates file at `data/inputs/{client}/` with timestamped filename
  - [x] 🟩 Updates `data/inputs/{client}/_summary.md` and `data/inputs/_summary.md` if they exist
  - [x] 🟩 Confirms with file path

- [x] 🟩 **Step 6: Write `/dsos:flag-risk`**
  - [x] 🟩 Prompt collects: client slug, risk description, severity (blocking/degrading/minor), likelihood (High/Medium/Low), impact (High/Medium/Low)
  - [x] 🟩 Reads `data/clients/{slug}.md`, finds `### Risk Register` table inside Deployment Plan
  - [x] 🟩 Appends new row: `| {description} | {likelihood} | {impact} | To be determined | Active |`
  - [x] 🟩 Writes updated file

### Group C: Tier 2 — Stubs (placeholder commands)

- [x] 🟩 **Step 7: Write 11 stub commands**
  - [x] 🟩 `create-brief.md` — Create product brief from text. Args: type, text, clients, sources
  - [x] 🟩 `update-plan-status.md` — Update action plan status. Args: client slug, date, new status (Open/In Progress/Completed)
  - [x] 🟩 `reprioritize.md` — Override client priority. Args: client slug, manual priority (1-5), reason
  - [x] 🟩 `advance-phase.md` — Move client to next deployment phase. Args: client slug
  - [x] 🟩 `assign-feature.md` — Assign feature to client. Args: feature ID, client slug, target phase
  - [x] 🟩 `mark-ready.md` — Mark feature as production-ready. Args: feature ID
  - [x] 🟩 `generate-asset.md` — Generate new asset draft. Args: type, style, title, client, format
  - [x] 🟩 `generate-brief.md` — Generate weekly deployment brief PDF. Args: style (A/B/C/D)
  - [x] 🟩 `regenerate-asset.md` — Regenerate asset with feedback. Args: asset ID, feedback text
  - [x] 🟩 `approve-asset.md` — Approve draft asset to final. Args: asset ID
  - [x] 🟩 `discard-asset.md` — Delete/discard an asset. Args: asset ID

- [x] 🟩 **Step 8: Update CLAUDE.md command table**
  - [x] 🟩 Replace the Intake workflow table with a DS-OS Operations table listing all 19 commands
  - [x] 🟩 Remove references to old `/intake:*` command paths

## Execution Groups

**Group A** (Step 1) — Scaffold and move. Must complete first since Groups B and C write into `dsos/`.

```
/dev:execute Group A — Scaffold: Create dsos/ folder, move 3 existing intake commands, delete old intake/ folder. Step 1 in plans/todo/PLAN-040-dsos-slash-commands.md.
```

**Group B** (Steps 2-6) — Write the 5 full Tier 1 commands. Independent of Group C.

```
/dev:execute Group B — Tier 1 commands: Write 5 fully specified slash commands (add-client, log-issue, add-interaction, capture-signal, flag-risk). Steps 2-6 in plans/todo/PLAN-040-dsos-slash-commands.md.
```

**Group C** (Steps 7-8) — Write 12 stubs + update CLAUDE.md. Independent of Group B.

```
/dev:execute Group C — Tier 2 stubs: Write 12 stub slash commands + update CLAUDE.md command table. Steps 7-8 in plans/todo/PLAN-040-dsos-slash-commands.md.
```
