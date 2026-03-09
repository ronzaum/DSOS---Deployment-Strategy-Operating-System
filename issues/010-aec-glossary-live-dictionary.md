# ISSUE-010: AEC Glossary — live dictionary in the Knowledge section

- **Type:** Feature
- **Priority:** Normal
- **Effort:** Medium
- **Status:** Open
- **Created:** 2026-03-09

---

## TL;DR

Surface the AEC Industry Language Glossary (already in `aec_domain.md`) as a live, searchable dictionary inside the DS OS Knowledge section. Users should be able to look up AEC terms without leaving the app.

---

## Current State

- `data/knowledge/aec_domain.md` contains a full glossary (section 4) with ~35 terms across 5 categories: Documents, QA/QC, Code & Compliance, Technology, Business
- There is no glossary UI anywhere in the Knowledge section — terms are only accessible by reading the raw markdown file
- The Knowledge section has existing section components (Regulatory Standards, Stakeholder Map, etc.) but no dictionary/glossary section

## Expected Outcome

A **live dictionary** panel in the Knowledge section:
- All ~35 terms from `aec_domain.md` section 4 displayed with their definitions
- Terms grouped by category (Documents, QA/QC, Code & Compliance, Technology, Business)
- Search/filter bar to look up a term by name or keyword
- Expandable or inline definition display
- Easy to extend — new terms can be added to the data source and appear automatically

---

## Files to Touch

1. `frontend/src/components/knowledge/sections/` — **New** `GlossarySection.tsx` component
2. `frontend/src/data/glossary.ts` (or `aecGlossary.ts`) — **New** typed data file seeded from `aec_domain.md` section 4
3. `frontend/src/components/knowledge/KnowledgePanel.tsx` — Register the new section
4. `data/knowledge/aec_domain.md` — Source of truth; keep in sync as glossary grows

---

## Notes

- `aec_domain.md` section 4 is the authoritative source — data file should mirror it exactly on first pass
- "Live dictionary" implies searchability and easy extensibility, not real-time external fetching
- Keep the data model simple: `{ term: string, definition: string, category: string }`
- Consider alphabetical sort within each category as default ordering
