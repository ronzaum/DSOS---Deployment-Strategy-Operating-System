# Inputs — All Clients Summary

_Last updated: 2026-03-10_

---

## Syska Hennessy
_5 inputs received_

Running log of signals extracted from raw inputs. Never pushed to product brief directly — reviewed by DS first.

## 2026-01-14 — MEP QA/QC Checklist

- **Wants:** Full MEP symbol library coverage for pipe sizing, duct routing, and electrical panel schedules; Revit native plugin (no external export step)
- **Likes:** Pass/fail overlay on drawings; automatic flagging before submission; speed of check vs. manual review
- **Dislikes:** Any workflow requiring export to a separate tool; onboarding that requires retraining existing Revit power users

## 2026-02-05 — Email: NEC 2023 Custom Check Request

- **From:** Amy Torres (BIM Manager)
- **Signal:** Electrical lead requesting NEC 2023 edition for California project (Oakland); current default is NEC 2020 — wrong edition for that jurisdiction
- **Positive signal:** 6 weeks in, review time dropped from 3 hours to 45 minutes per submission; Brandon's team fully bought in
- **Ask:** 2-week turnaround on custom check; in-person visit for Phase 2 Revit workflow review before LA rollout

## 2026-03-01 — Transcript: Phase 2 Planning Call

- **Adoption:** NY office at 72% overall; electrical team at 85%; mechanical team lagging (running manual checks in parallel)
- **LA office:** 14 engineers (electrical + plumbing); same Revit standards as NY; different title block — template to be provided
- **Blocker:** BIM 360 hub permissions — IT says 2 weeks; LA kickoff targeted mid-March
- **NEC 2023 check:** Credited as the adoption accelerator for the electrical team

---

## GPD Group
_4 inputs received_

Running log of signals extracted from raw inputs. Never pushed to product brief directly — reviewed by DS first.

## 2026-01-20 — Kickoff Meeting Notes

- **Wants:** Support for civil and structural drawings alongside MEP; clean DWG export that preserves AI annotations; phased rollout starting with one office before expanding
- **Likes:** The concept of automated QA before external issue; visibility into which items were checked vs. skipped
- **Dislikes:** Black-box outputs with no audit trail; per-seat licensing that scales poorly across a 60-person office

## 2026-02-12 — Checklist: Structural Drawing Standards

- **Scope:** GPD's internal structural QA checklist — title block, column grids, connection details, AWS D1.1 weld notation, civil coordination
- **Signal:** Structural discipline is the focus of phase 1 pilot; checklist is detailed and standards-aware — configuration will require discipline-specific rule set

## 2026-03-03 — Email: Pilot Progress Update

- **Positive:** Tool caught a revision delta error on sheet 14/22 two hours before issue — validated the pilot success criterion ("find something real")
- **Bug:** DWG import stripping custom hatch patterns — visual reports look wrong; not causing false positives but eroding trust with PM team
- **Ask:** Cost-benefit one-pager (hours saved per 100 drawings) for internal leadership approval of full Columbus rollout

---

## Auld & White
_3 inputs received_

Running log of signals extracted from raw inputs. Never pushed to product brief directly — reviewed by DS first.

## 2026-02-03 — Requirements Document

- **Wants:** Lightweight deployment with minimal IT involvement; SharePoint as the primary integration point; simple admin controls for a small (12-person) team
- **Likes:** No new software installs for end users; ability to run checks directly from their existing document management workflow
- **Dislikes:** Enterprise-scale onboarding processes; any dependency on Revit (they work primarily in AutoCAD and Word)

---

## 4Creeks
_2 inputs received_

Running log of signals extracted from raw inputs. Never pushed to product brief directly — reviewed by DS first.

## 2026-02-10 — Discovery Call Transcript

- **Wants:** Custom symbol sets for water resource and stormwater drawings; integration with field inspection workflows (tablet-friendly outputs); ability to flag non-standard county-specific requirements
- **Likes:** The idea of drawing-level pass/fail status that field inspectors can reference; audit trail for agency submissions
- **Dislikes:** Generic MEP-focused tooling that doesn't map to civil/water resource context; any cloud-only approach (some field sites have limited connectivity)

---

## SJB
_4 inputs received_

Running log of signals extracted from raw inputs. Never pushed to product brief directly — reviewed by DS first.

## 2026-02-18 — QA Checklist (Sydney HQ)

- **Wants:** NCC (National Construction Code) compliance mapping for Australian projects; IFC export compatibility for BIM coordination; rollout plan that covers Sydney, Melbourne, and Brisbane offices simultaneously
- **Likes:** The drawing overlay UI — direct visual feedback fits how their QA team works; the idea of checklist-as-code (version-controlled, auditable)
- **Dislikes:** US-centric compliance frameworks that require manual remapping; any tool that requires Revit 2024+ (they are still standardised on 2022)

## 2026-02-25 — Email: Revit Version Constraint

- **Hard constraint:** Revit 2022 firm-wide, no upgrade before FY2027 — must work via DWG export or compatibility shim
- **NCC editions:** Need flexibility between NCC 2019 and 2022 — some councils already requiring 2022 references; this is a must-have

## 2026-03-05 — Transcript: Follow-Up Discovery Call

- **Revit 2022 unblocked:** DWG export pathway confirmed, no check coverage loss
- **Rollout approach aligned:** Sydney-first (Liam Chen as lead), then hand configured tool to Melbourne (Sam Okafor) and Brisbane (6 staff)
- **IFC check:** Required by August for BIM coordination deliverables — product team timeline needed
- **NCC edition toggle:** Confirmed as must-have by Nina Park (Technical Director) — not optional

---

## General
_2 inputs received_

_Last updated: 2026-03-10_

Cross-client signals, conference insights, industry observations, and field notes that don't belong to a specific client deployment.

---

## 2026-03-10 — note

- **Type:** note
- **Discipline:** general
- **Signal:** **Feature: Auto-Generated Drawing Schedules**

<aside>
🔥

Structured AI already ingests and processes drawings, a drawing schedule (master register) is just a structured export of metadata the system already has — drawing number, title, revision, status, discipline, issue date, received date.

Every project manually maintains this in Excel. It's tedious, error-prone, and constantly out of date. If Structured AI is already touching every drawing, it can generate and maintain the register automatically as a byproduct of the QA/QC process.

**Why it's smart:**

- Zero additional data capture, it's metadata the system already reads
- Saves hours of admin per project per week
- Already thinking about document creation, this is the lowest-friction version of it
</aside>

---
