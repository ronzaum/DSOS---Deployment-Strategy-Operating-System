# Feature Implementation Plan

**Overall Progress:** `100%`

Addresses [issues/044-regenerate-does-not-apply-feedback.md](../../issues/044-regenerate-does-not-apply-feedback.md)

## TLDR
Regenerate currently stores feedback and rewrites HTML, but the asset content stays effectively deterministic because feedback is only appended as notes. Fix the server-side generation path so feedback changes the actual asset output, while keeping the existing cache-busting behavior.

## Critical Decisions
- Decision 1: Fix this in the backend generation pipeline, not the viewer — the iframe refresh path already exists, but the generated content is still not feedback-aware.
- Decision 2: Use deterministic template-level feedback rules, not new LLM integration — this keeps the change scoped to the existing asset generator architecture discussed in the issue and review.
- Decision 3: Keep the current feedback history storage and cache-busting behavior — those pieces are useful once regenerated content actually changes.

## Tasks

- [x] 🟩 **Step 1: Add a feedback-to-directives transform in the asset generation pipeline**
  - [x] 🟩 Update `api/server.js` `generateAssetContent()` inputs so regeneration can pass structured feedback directives, not just a concatenated notes string.
  - [x] 🟩 In the regenerate route, derive a deterministic set of content directives from `entry.notes` plus `feedbackHistory` before calling the template builder.

- [x] 🟩 **Step 2: Make supported templates change core content from directives**
  - [x] 🟩 Update `api/generators/templates/kickoff-deck.js` so feedback can alter visible deck content such as emphasis, section copy, or titles instead of only appending an "Additional context" block.
  - [x] 🟩 Update `api/generators/templates/progress-report.js`, `api/generators/templates/feature-walkthrough.js`, and `api/generators/templates/investor-update.js` to consume the same directives in their existing page-building decisions.

- [x] 🟩 **Step 3: Preserve revision visibility without relying on it as the only output change**
  - [x] 🟩 Keep the existing notes/callout rendering as supplemental context where already present, but ensure the regenerated asset also changes earlier visible content in the same HTML output.
  - [x] 🟩 Return the same regenerate response shape (`id`, `updatedAt`) so the current frontend refresh behavior continues to work unchanged.

- [x] 🟩 **Step 4: Tighten regenerate failure handling and verify the flow**
  - [x] 🟩 Add explicit error handling in `frontend/src/pages/Assets.tsx` parent `handleRegenerate()` so failed regenerate requests surface a toast instead of only resetting local spinner state.
  - [x] 🟩 Verify by regenerating at least one draft and confirming the resulting HTML differs in core content, not only in a trailing feedback callout.
