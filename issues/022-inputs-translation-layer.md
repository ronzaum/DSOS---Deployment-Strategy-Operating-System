# 022 — Inputs Translation Layer (Layer 2)

**Type:** Feature
**Priority:** High
**Effort:** Large

## TL;DR

Build Layer 2 of the Inputs section: a translation layer that takes one or more raw client input files and generates a single structured product document via Claude API. Translations read like product issues written by a product expert — not meeting summaries. Ron can view, edit (full markdown), and polish translations in the DSOS frontend. Bridges raw client language to what the product and technical team actually need to act on.

## Current State

- Layer 1 (issue 016) delivers: drag-and-drop upload, per-client input database, `_summary.md` running log
- No translation or interpretation layer exists
- The old `/intake` command produced too many files and too much complexity — this is a clean replacement concept, not a continuation of that approach

## Expected Outcome

### Architecture

**Per-client translation space** (`data/inputs/{client}/translations/`):
- One markdown file per translation event: `YYYY-MM-DD-HHmmss-translation.md`
- Fixed document structure — always the same:

```
# [Client Name] — [YYYY-MM-DD]

Source: [filename(s)]
Status: Draft

## Summary
[What the client needs and why — written for a product/technical audience]

## Items
- Feature: [actionable description]
- Bug: [actionable description]
- Question: [what needs answering before this can move forward]

## Ron's Notes
[Ron's interpretation, context, priority]
```

### Triggers

1. **Frontend (primary):** Checkbox selection on input rows in per-client view → "Create Translation" button → Claude API generates draft → doc opens in Translation detail view
2. **Claude Code command (secondary):** `/intake:create-translation` — specify client and source files, same API call, for power users and future team members

### Frontend — Layer 2 UI

- "Translations" tab added to per-client view alongside the existing inputs table
- Translation list: shows all docs for the client (date, status badge)
- Translation detail: full markdown rendered, Edit button → full textarea editor, Save/Cancel, Polish button
- Polish = second Claude API call that rewrites the existing doc for clarity and concision

## Relevant Files

- `data/inputs/{client}/translations/` — new subdirectory per client
- `api/parsers/inputs.js` — add `listClientTranslations`, `readTranslation`
- `api/server.js` — add 5 new routes + Claude API helper functions
- `frontend/src/pages/Inputs.tsx` — add Translations tab, checkbox selection, Create button, TranslationsTab + TranslationDetail components
- `.claude/commands/intake/create-translation.md` — slash command for backend trigger

## Notes

- Document reads like a product expert wrote it — active voice, actionable, issue-style. Not a meeting summary.
- One translation per creation event regardless of how many source files are selected
- Ron owns interpretation — Claude generates the first draft, Ron edits and annotates
- `ANTHROPIC_API_KEY` is already set in `api/.env`
- Scalable for future deployment strategists who don't use VS Code
