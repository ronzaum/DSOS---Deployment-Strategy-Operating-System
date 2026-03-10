You are running Add Client — creates a new client file in the DS-OS system. This is a CLI-only command (no frontend equivalent). Once the file is written, the API picks it up via chokidar and the frontend displays the new client automatically.

---

## Step 0 — Collect client details

The command accepts optional arguments:

```
/dsos:add-client name="<Company Name>" sector="<sector>" size="<size>" hq="<city, state>" source="<how they came in>" contact="<name, role>" date="<YYYY-MM-DD>"
```

If any field is missing, ask for it. All fields are required:

| Field | Description | Example |
|-------|-------------|---------|
| `name` | Full company name | "Turner Construction" |
| `sector` | Business type / discipline | "General Contractor — commercial and institutional" |
| `size` | Employee count or descriptor | "500+ employees" |
| `hq` | City, State | "New York, NY" |
| `source` | How the lead arrived | "Inbound via YC network referral" |
| `contact` | Initial contact name and role | "Jane Smith, VP Operations" |
| `date` | Date created (YYYY-MM-DD) | "2026-03-10" |

Do not proceed until all fields are confirmed.

---

## Step 1 — Generate slug and validate

Generate the client slug from the company name:
- Lowercase
- Replace spaces with underscores
- Remove punctuation (ampersands, periods, commas, apostrophes)
- Strip common suffixes like "Inc", "LLC", "Group", "Ltd" only if they add no distinction
- Examples: "Auld & White Constructors" → `auld_white`, "GPD Group" → `gpd_group`, "Turner Construction" → `turner_construction`

Check if `data/clients/{slug}.md` already exists. If it does, display:
```
Client file already exists: data/clients/{slug}.md
Use a different name or edit the existing file directly.
```
And stop.

---

## Step 2 — Create client file

Write the new client file to `data/clients/{slug}.md` using this template. Fill in the collected fields; leave placeholder text for sections that will be populated later.

```markdown
# {Company Name}

> **SIMULATED DATA** — This client file contains fabricated deployment data for demonstration purposes. Company details are based on publicly available information; all deployment data, commercial terms, issues, interactions, and stakeholder details are fictional and created for the Structured AI DS-OS demo.

## Profile
- **Sector:** {sector}
- **Size:** {size}
- **Founded:** TBD
- **HQ:** {hq}
- **Experience:** TBD
- **Client retention:** TBD
- **Ownership:** TBD
- **Geography:** TBD
- **Notable projects:** TBD
- **Tech posture:** TBD
- **Source:** {source}
- **Initial contact:** {contact}
- **Date created:** {date}

## Commercial
- **Pipeline stage:** Prospect
- **Contract status:** Not started
- **Contract value:** TBD
- **Term:** TBD
- **Months in:** 0
- **Renewal date:** TBD
- **Economic buyer:** TBD
- **Success criteria:** TBD
- **Expansion potential:** TBD

## Deployment State
- **Stage:** Pre-deployment
- **Phase:** Not started
- **Features live:** None
- **Features planned:** TBD
- **Users:** TBD
- **Adoption:** 0%
- **Baseline improvement:** Not measured

## Constraint Map

### User Map
| User Type | Count | Daily Reality | Language | Top Pain Point | Adoption Signal |
|-----------|-------|---------------|----------|----------------|-----------------|
| TBD | — | — | — | — | — |

### Solutions Audit
**Previous tools:** TBD
**Friction points:**
- TBD

### Product Match
| Need | Structured Capability | Fit | Priority |
|------|----------------------|-----|----------|
| TBD | TBD | TBD | TBD |

**Wedge use case:** TBD

## Deployment Plan

### Method: TBD
**Rationale:** TBD

### Phase 1 — TBD — NOT STARTED
- TBD

### Risk Register
| Risk | Likelihood | Impact | Mitigation | Status |
|------|-----------|--------|-----------|--------|

## Issue Log

(No issues logged yet.)

## Interaction History
| Date | Source | Summary |
|------|--------|---------|
| {date} | {source} | Client file created. Initial contact: {contact} |

## Stakeholder Map
| Name | Role | Priority | Communication Style | Trust Level | Notes |
|------|------|----------|-------------------|-------------|-------|
| TBD | TBD | TBD | TBD | TBD | TBD |

## Playbook Contributions
(No contributions yet.)

## Champions
| Name | Role | Adoption Driver | Internal Influence | Key Quote |
|------|------|----------------|-------------------|-----------|
| TBD | TBD | TBD | TBD | TBD |
```

---

## Step 3 — Confirm

Display:
```
Client created: data/clients/{slug}.md

Sections ready:
  - Profile (populated with provided details)
  - Interaction History (first entry logged)
  - All other sections have placeholder structure — fill in as deployment progresses

Next steps:
  - /dsos:add-interaction {slug} — log calls and meetings
  - /dsos:log-issue {slug} — track deployment issues
  - /dsos:flag-risk {slug} — add risks to the register
  - Edit data/clients/{slug}.md directly to fill in Commercial, Deployment State, etc.
```

---

## Behaviour Rules

- Never overwrite an existing client file. Always check first.
- The slug must be unique and consistent with existing naming (underscores, lowercase, no punctuation).
- The file must contain all 10 sections even if most are placeholders — the API parser expects them.
- Always add the simulated data notice at the top — this is a demo system.
- The first Interaction History row is auto-generated from the creation metadata.
