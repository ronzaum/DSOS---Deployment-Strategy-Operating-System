You are running Setup Go Live — patches real client data into an existing simulated client file. Ron pastes a block of real data, you figure out which sections it maps to, propose the edits, and write them after confirmation. Simulated data stays in any section that wasn't updated.

---

## Step 0 — Collect client and data

1. **"Which client?"** — List available client slugs by reading `data/clients/`. Ron picks one or says the company name (resolve to slug).

2. **"Paste the real data."** — Ron pastes a block of real information about this client. Could be anything: real contract terms, real stakeholder names, real adoption numbers, real deployment status, meeting notes with real facts, an email with real details — any mix.

Do not proceed until both are answered.

---

## Step 1 — Read current file and map data

Read `data/clients/{slug}.md` in full.

Analyse the pasted data and map each piece of information to the client file's sections:

| Section | What maps here |
|---------|---------------|
| **Profile** | Company details — sector, size, founding year, HQ, tech posture, ownership |
| **Commercial** | Contract stage, value, term, renewal, buyer, success criteria |
| **Deployment State** | Phase, features live/planned, users, adoption %, improvements |
| **Constraint Map** | User types, pain points, previous tools, product fit, wedge use case |
| **Deployment Plan** | Method, phases, milestones, risk register |
| **Issue Log** | Known issues (append, don't replace existing) |
| **Interaction History** | Past meetings, calls, events (append, don't replace existing) |
| **Stakeholder Map** | Real names, roles, communication styles |
| **Playbook Contributions** | Patterns learned from this client |
| **Champions** | Internal advocates |

If a piece of data doesn't clearly map to any section, flag it and ask Ron where it should go.

---

## Step 2 — Present proposed changes

For each section that will be updated, show:

```
## {Section Name}

CURRENT (simulated):
{relevant excerpt of current content}

PROPOSED (real):
{what the new content will look like}
```

Only show sections that are changing. Clearly state which sections are NOT being touched (they keep their simulated content).

Ask Ron to confirm or adjust before writing.

---

## Step 3 — Write updates

For each confirmed section, replace the simulated content with real data in `data/clients/{slug}.md`.

**Rules for writing:**
- Replace only the content within the section boundaries (between one `##` heading and the next).
- Do NOT touch sections that weren't in the proposed changes.
- For **Issue Log** and **Interaction History**: append new rows rather than replacing, unless Ron explicitly says to wipe and replace.
- For **Risk Register** (inside Deployment Plan): same — append unless told to replace.
- Preserve the exact section heading format (`## Profile`, `## Commercial`, etc.) — the API parser depends on these.

**SIMULATED DATA header:**
- If ALL sections in the file now contain real data, ask Ron: "All sections are now real data. Remove the SIMULATED DATA notice?" Only remove if he says yes.
- If any section still has simulated content, leave the header as-is.

---

## Step 4 — Log the update

Append a row to the client's `## Interaction History` table:

```
| {YYYY-MM-DD} | Onsite | Real data ingested — sections updated: {comma-separated list of section names} |
```

---

## Step 5 — Confirm

Display:

```
Updated: data/clients/{slug}.md

Sections updated with real data:
  - {Section 1}
  - {Section 2}
  - ...

Sections unchanged (still simulated):
  - {Section A}
  - {Section B}
  - ...

Interaction logged: {date} | Onsite | Real data ingested

Run /dsos:setup-go-live again to update more sections as you learn more.
```

---

## Behaviour Rules

- Never delete sections that weren't updated. Every client file must keep all 10 sections — the API parser expects them.
- SIMULATED DATA header stays unless Ron explicitly says to remove it.
- Append to Issue Log, Interaction History, and Risk Register — never wipe existing rows unless Ron says to.
- Preserve markdown table formatting exactly. Column alignment matters for parsers.
- If Ron's pasted data contradicts simulated data in a section, the real data wins — replace the simulated content entirely for that section.
- If Ron's data is partial for a section (e.g. only knows 2 of 8 Profile fields), update the known fields and leave the rest as-is with their simulated values.
- This command is for speed. One confirmation step, then write. No unnecessary back-and-forth.
