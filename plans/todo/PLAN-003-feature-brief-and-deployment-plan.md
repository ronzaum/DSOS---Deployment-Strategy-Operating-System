# PLAN-003: Feature Brief and Deployment Plan Generator

**Overall Progress:** `0%`

---

## TLDR

Build a pipeline where the DS inputs a known feature gap and receives four production-ready documents: an internal engineering brief (HTML), an external client brief (PDF), and a deployment plan in both HTML and markdown — all enriched with AEC context, client profiles, and playbook patterns. Two access points: a slash command (`/feature-brief`) and a frontend page.

Addresses: `issues/003-feature-request-pipeline.md`

---

## Critical Decisions

- **Command is AI-driven, API is template-driven** — The slash command uses Claude to enrich and write the briefs inline. The API endpoint uses existing parsers + structured templates, keeping the backend deterministic and fast.
- **New generator file** — `api/generators/feature-brief.js` created separately from the existing `html.js` and `pdf.js` because the input schema (feature object) is structurally different from the existing `asset` schema. Existing generators remain unchanged.
- **Existing parsers reused** — `api/parsers/knowledge.js`, `api/parsers/client.js`, and `api/parsers/playbook.js` are called directly by the new API route. No duplicate reading logic.
- **Output saved to `data/outputs/{slug}/`** — Four files per feature, one subdirectory per run. Directory already exists.
- **No Linear integration** — Out of scope for this issue. Handled by Issue 002.
- **No Loom script** — Dropped as out of scope.
- **Pricing strategy is a structured framework** — System generates section scaffolding; DS fills actual numbers.

---

## Tasks

### Group A — Command (standalone, no code dependencies)

- [ ] 🟥 **Step 1: Write `/feature-brief` slash command**
  - [ ] 🟥 Create `.claude/commands/feature-brief.md`
  - [ ] 🟥 Step 1 of prompt: collect feature name, description, source (client/call/observation), discipline tags, priority
  - [ ] 🟥 Step 2 of prompt: read and summarise relevant sections from `data/knowledge/`, `data/clients/`, `data/playbook/` to build enrichment context
  - [ ] 🟥 Step 3 of prompt: draft engineering brief (internal) — sections: feature summary, problem, expected behaviour, affected disciplines, AEC code/standard references, what to build and why
  - [ ] 🟥 Step 4 of prompt: draft client brief (external) — sections: problem, solution, what the client will see, why it matters to them
  - [ ] 🟥 Step 5 of prompt: draft deployment plan — sections: feature value/problem/solution, staggered rollout (which clients first based on profiles), risk and mitigation log, pricing strategy framework, milestones, success criteria
  - [ ] 🟥 Step 6 of prompt: present all three drafts for DS review and approval
  - [ ] 🟥 Step 7 of prompt: on CONFIRM, save outputs to `data/outputs/{slug}/engineering-brief.html`, `client-brief.pdf`, `deployment-plan.html`, `deployment-plan.md`

- [ ] 🟥 **Step 2: Test command with simulated feature input**
  - [ ] 🟥 Run `/feature-brief` with a realistic feature gap (e.g. automated panel schedule validation)
  - [ ] 🟥 Verify all four output files are generated and saved to `data/outputs/{slug}/`
  - [ ] 🟥 Verify engineering brief contains: summary, problem, expected behaviour, affected disciplines, AEC references, build direction
  - [ ] 🟥 Verify client brief contains: problem, solution, what they'll see, value statement
  - [ ] 🟥 Verify deployment plan contains: rollout phases with named clients, at least two risks with mitigations, pricing framework scaffold, milestones

---

### Group B — API Endpoint (enables frontend)

- [ ] 🟥 **Step 3: Create `api/generators/feature-brief.js`**
  - [ ] 🟥 Export `generateEngineeringBriefHtml(feature, outputPath)` — writes internal HTML; sections: feature summary, problem, expected behaviour, affected disciplines, AEC context, build direction
  - [ ] 🟥 Export `generateClientBriefPdf(feature, outputPath)` — writes branded PDF using PDFKit; sections: problem, solution, what they'll see, value; uses Structured AI theme from existing theme config
  - [ ] 🟥 Export `generateDeploymentPlanHtml(feature, outputPath)` — writes internal HTML; sections: rollout phases with client names, risk/mitigation table, pricing framework, milestones, success criteria
  - [ ] 🟥 Export `generateDeploymentPlanMd(feature, outputPath)` — writes markdown with identical section structure to HTML deployment plan
  - [ ] 🟥 All four functions create `data/outputs/{slug}/` directory if it does not exist

- [ ] 🟥 **Step 4: Create `api/routes/feature-brief.js`**
  - [ ] 🟥 `POST /api/feature-brief/generate` accepts: `{ name, description, source, disciplines, priority }`
  - [ ] 🟥 Call `parseKnowledge()` from `api/parsers/knowledge.js` to get AEC context
  - [ ] 🟥 Call `parseClients()` from `api/parsers/client.js` to get client profiles; filter to clients relevant to the feature's disciplines
  - [ ] 🟥 Call `parsePlaybook()` from `api/parsers/playbook.js` to get deployment patterns and risk patterns
  - [ ] 🟥 Assemble `feature` object with input + enrichment data
  - [ ] 🟥 Call all four generator functions from Step 3
  - [ ] 🟥 Return `{ slug, paths: { engineeringBrief, clientBrief, deploymentPlanHtml, deploymentPlanMd } }`

- [ ] 🟥 **Step 5: Register route in `api/server.js`**
  - [ ] 🟥 `require('./routes/feature-brief')` and mount at `/api/feature-brief`
  - [ ] 🟥 Confirm existing RBAC middleware applies (route requires auth)

- [ ] 🟥 **Step 6: Test API endpoint**
  - [ ] 🟥 POST to `/api/feature-brief/generate` with a test payload
  - [ ] 🟥 Confirm four files created in `data/outputs/{slug}/`
  - [ ] 🟥 Confirm returned paths are correct

---

### Group C — Frontend Page (depends on Group B)

- [ ] 🟥 **Step 7: Create `frontend/src/pages/FeatureBriefPage.tsx`**
  - [ ] 🟥 Input form: feature name (text), description (textarea), source (text), discipline tags (multi-select using existing Shadcn components), priority (select: High / Medium / Low)
  - [ ] 🟥 Submit button calls `POST /api/feature-brief/generate`
  - [ ] 🟥 On success: show download links for all four generated files
  - [ ] 🟥 On error: show inline error message

- [ ] 🟥 **Step 8: Add route in `frontend/src/App.tsx`**
  - [ ] 🟥 Add `/feature-brief` route pointing to `FeatureBriefPage`
  - [ ] 🟥 Add nav link if a nav component exists in the current layout

- [ ] 🟥 **Step 9: End-to-end test**
  - [ ] 🟥 Open frontend, fill in the form, submit
  - [ ] 🟥 Confirm all four files appear as download links
  - [ ] 🟥 Download and open each file to confirm content is correct

---

## Execution Groups

| Group | Steps | Summary |
|-------|-------|---------|
| **A — Command** | 1–2 | Write and test the `/feature-brief` slash command; no code changes required |
| **B — API** | 3–6 | Build generator functions and API endpoint; enables the frontend |
| **C — Frontend** | 7–9 | Build the input form page and connect to the API |

---

## Paste-Ready Prompts

```
/execute Group A — Command: Write and test the /feature-brief slash command that collects feature input, enriches with AEC context, drafts all three document types, and saves four output files on DS approval. Steps 1–2 in plans/todo/PLAN-003-feature-brief-and-deployment-plan.md.
```

```
/execute Group B — API: Create api/generators/feature-brief.js with four generator functions (engineering brief HTML, client brief PDF, deployment plan HTML, deployment plan MD), create api/routes/feature-brief.js with POST /api/feature-brief/generate using existing parsers, register in api/server.js, and test. Steps 3–6 in plans/todo/PLAN-003-feature-brief-and-deployment-plan.md.
```

```
/execute Group C — Frontend: Create frontend/src/pages/FeatureBriefPage.tsx with input form (name, description, source, discipline tags, priority), connect to POST /api/feature-brief/generate, show download links for all four generated files on success, add route in App.tsx, and test end-to-end. Steps 7–9 in plans/todo/PLAN-003-feature-brief-and-deployment-plan.md.
```
