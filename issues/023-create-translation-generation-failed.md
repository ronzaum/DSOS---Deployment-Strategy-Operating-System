# 023 — Create Translation returns "Generation failed"

**Type:** Bug
**Priority:** High
**Effort:** Medium

---

## TL;DR

Clicking "Create Translation" in the Inputs section shows a "Generation failed" toast. The error originates from a failed Anthropic API call on the server, but the frontend's `apiPost` helper silently returns `null` on any non-2xx response, so the user gets a generic message with no diagnostic info.

---

## Current State

1. User selects one or more input files in the client card and clicks "Create Translation"
2. `handleCreate` in `ClientCard` calls `apiPost('/api/inputs/:client/translations', { sourceFiles })`
3. API server calls `generateTranslation()` → `anthropic.messages.create()` → fails → returns HTTP 500
4. `apiPost` sees `!res.ok`, returns `null` (line 132 of `AuthContext.tsx`)
5. `handleCreate` gets `null`, throws `new Error("null response")`
6. Catch block shows toast: **"Generation failed"**

The actual Anthropic error (bad key, rate limit, model ID mismatch, etc.) is logged server-side only — never surfaced to the user.

---

## Expected Outcome

- Translation is generated and saved to `data/inputs/<client>/translations/`
- User is navigated to the Translations tab with the new file open
- If generation fails, the toast message includes a reason (e.g. "API key invalid", "Rate limit hit")

---

## Root Cause (two layers)

**Layer 1 — Server:** The Anthropic API call in `generateTranslation()` is throwing. Most likely candidates:
- `ANTHROPIC_API_KEY` in `api/.env` is invalid or expired
- Model ID `claude-sonnet-4-6` is being rejected
- Network/rate-limit error

**Layer 2 — Client:** `apiPost` in `AuthContext.tsx` returns `null` on any non-2xx response instead of throwing or returning the error body. This means no error detail ever reaches the UI.

---

## Files

- `api/server.js` — `generateTranslation()` (line 52) and POST `/api/inputs/:client/translations` (line 987)
- `frontend/src/contexts/AuthContext.tsx` — `apiPost` (line 103–144), specifically line 132
- `frontend/src/pages/Inputs.tsx` — `handleCreate` (line 865–881)
- `api/.env` — `ANTHROPIC_API_KEY`

---

## Fix Path

1. **Immediate diagnostic:** Check API server console logs when clicking "Create Translation" — the actual Anthropic error will be printed there
2. **Layer 1 fix:** Verify / rotate `ANTHROPIC_API_KEY` in `api/.env`, confirm model ID is correct
3. **Layer 2 fix:** Update `apiPost` to throw (or return error body) on non-2xx so `handleCreate` can surface a meaningful message

---

## Notes

- `apiPost` returning `null` on failure is a systemic issue — affects the polish route and any future POST endpoints too
- The `.env` file has the key set; the issue is whether it's still valid
