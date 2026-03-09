# ISSUE-011: Tie QA/QC loss metrics to features as value examples

- **Type:** Improvement
- **Priority:** Normal
- **Effort:** Low
- **Status:** Open
- **Created:** 2026-03-09

---

## TL;DR

When a feature addresses a measurable QA/QC failure mode, surface the relevant industry cost benchmarks from `qaqc_workflows.md` as a "value created" example — but only where the link is genuinely traceable (not speculative).

---

## Current State

- `data/knowledge/qaqc_workflows.md` section 5 contains a benchmarks table with hard commercial loss data:
  - Drawing review time: 4–8 hours per set
  - RFIs per project: 200–500
  - Cost per RFI: $2,000–$5,000
  - Errors reaching construction: 10–20%
- Feature requests and issues are written without referencing these costs
- No mechanism connects "this feature addresses X" → "X costs Y per project"

## Expected Outcome

- Features that map to a QA/QC failure mode include a **"Commercial Value"** section in their write-up
- That section cites the specific benchmark from `qaqc_workflows.md` that the feature directly reduces
- Only populated when the link is clearly traceable — not added speculatively to every feature
- Example: a feature that catches RFI-generating drawing conflicts → reference "$2K–$5K per RFI, 200–500 per project"

---

## Scope Constraint

Do not link metrics to every feature. Only apply when:
1. The feature directly reduces a named QA/QC failure mode (section 4 of `qaqc_workflows.md`)
2. That failure mode has a corresponding cost row in the section 5 metrics table
3. The reduction is clearly caused by the feature, not just correlated

---

## Files to Touch

1. `data/knowledge/qaqc_workflows.md` — Source of truth for cost benchmarks; no changes needed, just reference it
2. `issues/` template (if a standard template exists) — Add optional `## Commercial Value` section
3. Any existing feature issues worth backfilling (003, 005, 008 are candidates)

---

## Notes

- This is documentation discipline, not a code change — effort is low
- The `qaqc_workflows.md` "Structured AI Impact (Measured)" table (section 5) has the most defensible numbers — prefer those over the industry benchmarks when available
- Backfill selectively — don't retrofit every open issue, only where the link is obvious
