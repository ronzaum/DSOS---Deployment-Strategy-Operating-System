# ISSUE-012: Technical Stack Dictionary — two-level explanations for every Structured AI term

- **Type:** Feature
- **Priority:** Normal
- **Effort:** Medium
- **Status:** Open
- **Created:** 2026-03-09

---

## TL;DR

Add a **Technical Stack Dictionary** section to the playbook. Every term in Structured AI's architecture stack gets two explanations: a **technical-level** version (for engineers, buyers, VCs) and a **kids-level** version (plain English, for any audience). Ron can open this as a quick reference mid-call or pitch.

---

## Current State

- `data/knowledge/structured_product.md` contains the full technical architecture: AI stack, platform stack, UI design patterns, integrations, performance claims
- There is no playbook-facing view of this — it exists only as raw markdown
- When customers ask "what model do you use?" or "how does the vision layer work?", there's no fast reference that gives both a credible technical answer and a plain-English fallback

---

## Expected Outcome

A **dictionary page or panel in the playbook** with:

- All key Structured AI terms organized by layer:
  - **AI Stack** — Computer vision model, LLM/reasoning layer, RAG/document processing, Rule engine
  - **Platform Stack** — SvelteKit, FastAPI, Azure, PostgreSQL, Docker/Kubernetes, Revit API, BIM 360
  - **UI Concepts** — Criteria cards, issue cards, check IDs, drawing annotations
  - **Product Terms** — 2D Drawing Checks, Code Compliance, Standards Enforcement, 3D Model QC, Specs Sync, Project Intelligence
- Each entry has:
  - `term` — the name
  - `technical` — what it is at an engineering/buyer level (1–3 sentences)
  - `simple` — plain English, no jargon ("kids level"), 1 sentence max
  - `layer` — which category it belongs to
- Search/filter bar to quickly find a term mid-conversation
- Read-only, reference-style UI — no editing needed in v1

---

## Files to Touch

1. `frontend/src/components/playbook/` — **New** `TechDictionary.tsx` or `StackDictionary.tsx` component
2. `frontend/src/data/techDictionary.ts` — **New** typed data file seeded from `structured_product.md` Technical Architecture section
3. `frontend/src/components/playbook/PlaybookPanel.tsx` (or equivalent) — Register new section
4. `data/knowledge/structured_product.md` — Source of truth; keep in sync as stack evolves

---

## Term Seed List (from structured_product.md)

| Term | Layer |
|---|---|
| Computer Vision Model | AI Stack |
| LLM / Reasoning Layer | AI Stack |
| RAG / Document Processing | AI Stack |
| Rule Engine | AI Stack |
| SvelteKit | Platform Stack |
| FastAPI | Platform Stack |
| Azure | Platform Stack |
| PostgreSQL | Platform Stack |
| Docker / Kubernetes | Platform Stack |
| Revit API | Platform Stack |
| BIM 360 | Platform Stack |
| Criteria Cards | UI Concepts |
| Issue Cards | UI Concepts |
| Check IDs (SP-1, CRAC-1) | UI Concepts |
| Drawing Annotations | UI Concepts |
| 2D Drawing Checks | Product Terms |
| Code Compliance | Product Terms |
| Standards Enforcement | Product Terms |
| 3D Model QC | Product Terms |
| Specs Sync | Product Terms |
| Project Intelligence | Product Terms |

---

## Notes

- Two-level explanations are the core value — don't collapse to one definition
- `simple` explanations should pass the "explain to a non-engineer client" test
- v1 is read-only reference; editing terms is out of scope
- Related to ISSUE-010 (AEC Glossary) — both are dictionaries but different domains: 010 covers AEC industry terms, 012 covers Structured AI's own tech stack
- Data model: `{ term: string, technical: string, simple: string, layer: string }`
