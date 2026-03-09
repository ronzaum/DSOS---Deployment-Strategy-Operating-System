# Feature Implementation Plan

**Overall Progress:** `100%`

## TLDR
Replace the single `PLAN.md` with named plan files in `plans/todo/` and `plans/done/`. `/create-plan` writes a named file; `/execute` reads from `plans/todo/`, updates it in place, and moves it to `plans/done/` when all tasks are complete.

## Critical Decisions
- Named after linked issue if one exists (e.g. `PLAN-010-slug.md`); otherwise next available number scanned across both folders — avoids collisions and maintains consistent numbering.
- Two folders (`plans/todo/` and `plans/done/`) not three — active/complete is enough; no "in-progress" folder since the emoji tracking inside the file already communicates that.
- Root `PLAN.md` left untouched — backward compat, not in scope.
- Parallel execution dropped from scope — sequential only, named files are sufficient.

## Tasks

- [x] 🟩 **Step 1: Create plans directories**
  - [x] 🟩 Create `plans/todo/` directory
  - [x] 🟩 Create `plans/done/` directory

- [x] 🟩 **Step 2: Update `/create-plan` command**
  - [x] 🟩 Add instruction: if an issue was created/referenced this session, derive `{id}` and `{slug}` from the issue filename (e.g. `010-template-report-generator` → `PLAN-010-template-report-generator.md`)
  - [x] 🟩 Add instruction: if no issue, scan `plans/todo/` and `plans/done/` for the highest existing plan number and use next integer (zero-padded to 3 digits)
  - [x] 🟩 Add instruction: create `plans/todo/` and `plans/done/` if they don't exist
  - [x] 🟩 Replace "Save the plan to `PLAN.md` in the project root" with "Save the plan to `plans/todo/PLAN-{id}-{slug}.md`"

- [x] 🟩 **Step 3: Update `/execute` command**
  - [x] 🟩 Replace "Read `PLAN.md` before starting" with: if a plan name was passed as an argument use `plans/todo/{name}.md`; otherwise list files in `plans/todo/` and ask the user to pick one before proceeding
  - [x] 🟩 Replace all references to `PLAN.md` with the resolved plan filepath
  - [x] 🟩 Add instruction: after the final step, check if all tasks in the plan are marked 🟩; if yes, move the file from `plans/todo/` to `plans/done/`
