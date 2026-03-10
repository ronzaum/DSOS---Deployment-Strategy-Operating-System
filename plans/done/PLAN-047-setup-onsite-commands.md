# Setup Onsite Commands

**Overall Progress:** `100%`

## TLDR
Two slash commands in `.claude/commands/dsos/setup/` for Ron's onsite day. One ingests any data Structured AI hands him (product docs, screenshots, transcripts) and routes it to the right place. The other patches real client data into existing simulated client files.

## Critical Decisions
- **Two commands, not three** — `/dsos:setup-ingest` and `/dsos:setup-go-live` cover all onsite scenarios
- **All data goes to `data/`, not `private/`** — ingested material must be accessible to the API
- **Simulated data stays unless explicitly dropped** — partial go-live is the norm; untouched sections keep their simulated content
- **Mixed-content splitting** — ingest command splits transcripts that contain both product insights and client signals, routing each piece to the right destination
- **No section-by-section walkthrough** — go-live takes a pasted block and maps it to sections automatically, Ron confirms once

## Tasks

- [x] 🟩 **Step 1: Create command directory**
  - [x] 🟩 Create `.claude/commands/dsos/setup/` directory

- [x] 🟩 **Step 2: Write `/dsos:setup-ingest` command**
  - [x] 🟩 Create `.claude/commands/dsos/setup/ingest.md`
  - [x] 🟩 Step 0: Ask "what are you ingesting?" — accept pasted text or description of data. Ask "which client, or general?"
  - [x] 🟩 Step 1: Classify content — product/company info vs client-specific signals. If mixed, split into two chunks.
  - [x] 🟩 Step 2a (product/company): Write to `data/knowledge/` — either append to existing file (`structured_product.md`, `aec_domain.md`, etc.) or create new knowledge file if it doesn't fit existing ones. Timestamped section header.
  - [x] 🟩 Step 2b (client signals): Route to `data/inputs/{client}/` using same format as `/dsos:capture-signal` (YAML frontmatter + content). Update summary files.
  - [x] 🟩 Step 3: Confirm — show what was written and where, suggest next commands (`/dsos:intake` for client signals)
  - [x] 🟩 Behaviour rules: never overwrite existing files, preserve raw text verbatim, timestamps on everything

- [x] 🟩 **Step 3: Write `/dsos:setup-go-live` command**
  - [x] 🟩 Create `.claude/commands/dsos/setup/go-live.md`
  - [x] 🟩 Step 0: Ask which client (list available slugs from `data/clients/`). Accept pasted block of real data.
  - [x] 🟩 Step 1: Read current client file. Map pasted data to matching sections (Profile, Commercial, Deployment State, Constraint Map, etc.) based on content.
  - [x] 🟩 Step 2: Present proposed changes — show which sections will be updated and what the new content looks like. Ron confirms or adjusts.
  - [x] 🟩 Step 3: Write updates to client file. For updated sections, replace simulated content with real data. Leave all other sections untouched.
  - [x] 🟩 Step 4: Log an interaction in the client's Interaction History: `{date} | Onsite | Real data ingested — sections updated: {list}`
  - [x] 🟩 Step 5: Confirm — show summary of what changed
  - [x] 🟩 Behaviour rules: never delete sections that weren't updated, SIMULATED DATA header stays if any section remains simulated, only remove it if Ron explicitly says all data is now real

- [x] 🟩 **Step 4: Register commands in CLAUDE.md**
  - [x] 🟩 Add both commands to the DS-OS operations table in CLAUDE.md with status "Full"
