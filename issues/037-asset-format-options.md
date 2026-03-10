# 037 — Add format options when generating assets (layout + density)

**Type:** Feature
**Priority:** Normal
**Effort:** Medium

## TL;DR

When generating or regenerating an asset, the user should be able to choose format options:
- **Layout:** Landscape or A4 Portrait
- **Color mode:** Black-and-white light or full-color dense

Currently there's no way to pick — assets generate with a hardcoded default format.

## Current State

- Asset generation has no UI for selecting layout or color/density mode
- `design-system.js` already exports CSS that supports color/density modes, but nothing
  exposes this choice to the user
- `composeAssetHtml()` takes a config with a `format` field, but it's always set by the
  template builder — never by user selection

## Expected Outcome

- Generate and Regenerate flows both show a format picker before creating the asset
- Options: Landscape / A4 Portrait (layout), Light B&W / Dense Color (density/color)
- Selection is passed through to `generateAssetContent()` → template builder → compose
- Default: Landscape + Dense Color (current behavior) so existing assets aren't affected
- Format choice is stored in the registry entry so regeneration preserves the user's pick

## Key Files

- `frontend/src/pages/Assets.tsx` — Add format picker UI to generate/regenerate modals
- `api/server.js` — Accept format params in generate + regenerate routes
- `api/generators/compose.js` — Use format params when building HTML
- `api/generators/design-system.js` — Already has mode support, may need minor wiring

## Notes

- Could be a simple dropdown or toggle group in the existing modal
- Keep it minimal — two choices, two options each, done
