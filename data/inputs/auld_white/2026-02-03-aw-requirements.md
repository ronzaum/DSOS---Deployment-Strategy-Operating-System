# Auld & White — Requirements Document
**Date:** 2026-02-03
**From:** James Whitfield (Principal, Auld & White)
**Participants:** Helen Auld (Managing Director), James Whitfield
**Type:** Requirements Document

---

## Context

Auld & White is a 12-person architectural practice based in Jacksonville, FL. They produce primarily construction documents in AutoCAD with specification writing in Word. No Revit. No dedicated BIM manager. IT is handled by an external managed services provider (MSP) on a retainer.

## Non-Negotiables

1. **No new desktop software installs.** The MSP has a 3-week lead time for any software deployment. Any tool that requires client-side installation is a non-starter.
2. **SharePoint integration is required.** All project files live in SharePoint. The tool must be able to access drawings from SharePoint directly or via a monitored folder sync.
3. **Single admin, no per-seat complexity.** Helen is the de facto admin. She needs to be able to manage the tool without IT involvement for day-to-day operations.

## Nice to Have

- Email digest of QA results per project (daily or per-submission)
- Ability to attach QA report as a PDF to the SharePoint project folder automatically
- Custom checklist per project type (residential vs. commercial)

## Out of Scope

- Revit or IFC workflows
- Real-time collaboration features
- API access (no dev resources internally)
