# Remove Intake from Sidebar Navigation

**Overall Progress:** `100%`

## TLDR
Remove the "Intake" nav item from the sidebar. Intake functionality now lives under Inputs. Everything else (routes, API, data, commands) stays untouched.

## Critical Decisions
- **Scope is nav-only** — no route, API, data, or command removal. User explicitly scoped this to the sidebar item.

## Tasks

- [x] 🟩 **Step 1: Remove Intake nav item from AppSidebar.tsx**
  - [x] 🟩 Delete the `{ title: "Intake", path: "/intake", icon: Inbox }` entry from `navItems` array in `frontend/src/components/AppSidebar.tsx`
  - [x] 🟩 Remove the `Inbox` import from lucide-react (no longer used elsewhere in the file)
