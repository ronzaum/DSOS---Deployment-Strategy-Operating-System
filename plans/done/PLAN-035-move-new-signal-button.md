# Move "New Signal" Button Next to "Compare"

**Overall Progress:** `100%`

Addresses [issues/035-move-new-signal-button.md](../../issues/035-move-new-signal-button.md)

## TLDR
Move the "New Signal" button from the Inputs page header down to sit right next to the "Compare" button in the capture tab content row. Pure JSX move, no logic changes.

## Critical Decisions
- Keep button identical (same size, className, onClick) — only its position changes
- Place "New Signal" immediately after "Compare" in the same flex row, with a small gap

## Tasks

- [x] 🟩 **Step 1: Remove "New Signal" button from the page header**
  - [x] 🟩 Delete the `<Button>` block that renders "New Signal" in the header
  - [x] 🟩 Simplify the header `<div>` — removed flex/justify-between, removed inner wrapper div

- [x] 🟩 **Step 2: Add "New Signal" button next to "Compare"**
  - [x] 🟩 Wrap the "Compare" button and new "New Signal" button in a `<div className="flex items-center gap-2">` container
  - [x] 🟩 Insert the same `<Button>` JSX (Plus icon + "New Signal", `onClick={() => setCaptureOpen(true)}`) before the Compare button

- [x] 🟩 **Step 3: Verify**
  - [x] 🟩 TypeScript compiles clean
  - [x] 🟩 "New Signal" still opens the capture dialog (same onClick handler preserved)
  - [x] 🟩 "Compare" still toggles compare mode (unchanged)
