# 038 — Rotate leaked API keys and secure .env

**Type:** Bug
**Priority:** Urgent
**Effort:** Small

## TL;DR
Real LINEAR_API_KEY and ANTHROPIC_API_KEY are committed to the repo in `api/.env`. Anyone with repo access can use them. Keys must be rotated and `.env` must be gitignored.

## Current State
`api/.env` contains production API keys for Linear and Anthropic. The file is tracked by git.

## Expected
- `.env` added to `.gitignore`
- Both API keys rotated (new keys generated in Linear and Anthropic dashboards)
- `.env` removed from git history or at minimum from the working tree
- `.env.example` file with placeholder values for onboarding

## Files
- `api/.env`
- `.gitignore`

## Notes
This is the single highest priority security fix. Even in a demo repo, leaked keys can be used to make API calls and incur costs.
