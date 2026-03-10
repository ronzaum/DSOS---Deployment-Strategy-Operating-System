# 045 — Overview page visual hierarchy and styling polish

**Type:** Improvement
**Priority:** Normal
**Effort:** Small

## TL;DR
Overview page needs stronger visual hierarchy, icons next to statements, muted sage green backgrounds for "This Week" and "Today" boxes, and spacing fixes to prevent the brain/light icons from overlapping content.

## Current State
- "This Week" and "Today" boxes have generic border/bg styling (primary/5, secondary/50)
- No icons next to individual list items in the Week at a Glance section
- Brain and light icons overlap with Overview page content — everything below needs to be pushed down
- Titles are small (10px uppercase), values don't pop enough for a quick-glance page

## Expected Outcome
- Each statement/item in "This Week" and "Today" gets an icon beside it (contextual — e.g. calendar, alert, check, target)
- Background of "This Week" and "Today" boxes changed to a muted sage green
- Brain/light icon overlap resolved — push all content below them down so nothing overlaps
- Bigger, bolder titles and stat values — this page should read at a glance with strong hierarchy
- Overall feel: quick visual scan, not a dense data table

## Files
- `frontend/src/pages/Overview.tsx` — main layout, stat cards, week-at-a-glance boxes
- `frontend/src/index.css` or Tailwind config — if custom sage green color is needed

## Notes
- Keep the dark theme. Sage green should be muted/desaturated to fit the existing palette.
- "Quick visuals" is the design goal — bigger signals, less density.
