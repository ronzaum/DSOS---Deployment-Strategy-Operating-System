# 018 — Inputs: File Type Icons in Table

**Type:** Enhancement
**Priority:** Normal
**Effort:** Small

## TL;DR

The inputs table currently shows a plain text type badge. Each row should have a small icon that visually communicates the document type (transcript, email, meeting note, checklist, etc.) at a glance.

## Current State

The Type column in the per-client inputs table renders a monospace text badge (e.g. "transcript", "email"). No icon. The filename column is also plain text with no visual differentiation.

## Expected Outcome

- A small icon appears in the File column (left of the filename) or the Type column reflecting the document category
- Icon set covers the types the parser produces: `transcript`, `email`, `meeting-note`, `checklist`, `report`, `other`
- Icons use lucide-react (already a project dependency) — no new icon library
- Fallback icon (e.g. FileText) for unknown types

## Implementation Notes

**Frontend only** — no backend change needed.

- Map `row.type` → lucide icon component:
  - `transcript` → `Mic` or `FileAudio`
  - `email` → `Mail`
  - `meeting-note` → `Users`
  - `checklist` → `ClipboardList`
  - `report` → `BarChart2`
  - default → `FileText`
- Render icon at `h-3.5 w-3.5 text-muted-foreground` inline with the filename or in a narrow leading cell
- Keep the existing text badge in the Type column as-is — the icon is additive

## Files

- `frontend/src/pages/Inputs.tsx` — update the File `<Td>` in `ClientDetail` to prepend an icon based on `row.type`
