# ISSUE-007: Purge all remaining "Scope" references from project

- **Type:** Improvement
- **Priority:** High
- **Effort:** Small
- **Status:** Open
- **Created:** 2026-03-08

---

## TL;DR

Multiple files still reference "Scope", "Scope AI", or the old `scope-dsos-demo` origin. All mentions must be removed or rewritten so the project is fully Structured AI–branded with zero trace of Scope.

---

## Current State

Remaining Scope references found in:

- `frontend/lovable_prompts/LOVABLE_PROMPT.md` — references "Scope AI" and old "DS-OS" branding
- `frontend/src/components/knowledge/SectionExpansion.tsx` — `case "scope-product":` legacy fallback alias
- `CHANGELOG.md` — mentions forking from `scope-dsos-demo`
- `FIRST_PLAN.md` — references `scope-dsos-demo` origin
- `PLAN.md` — references Scope rename steps
- `issues/001-remove-scope-references.md` — issue body references old Scope project paths

## Expected Outcome

- Zero results when grepping the project for `scope` (case-insensitive)
- All branding, comments, docs, and fallback aliases reference only "Structured AI"
- No historical "forked from Scope" mentions remain

---

## Files to Touch

1. `frontend/lovable_prompts/LOVABLE_PROMPT.md` — rewrite Scope AI → Structured AI
2. `frontend/src/components/knowledge/SectionExpansion.tsx` — remove `"scope-product"` fallback case
3. `CHANGELOG.md` — remove/rewrite fork origin lines
4. `FIRST_PLAN.md` — remove/rewrite scope-dsos-demo references
5. `PLAN.md` — remove/rewrite Scope rename references
6. `issues/001-remove-scope-references.md` — update or close (references old Scope paths)

---

## Notes

- Supersedes ISSUE-001 which covered the initial API + component rename (partially done)
- This is the final cleanup pass — no Scope reference should survive
