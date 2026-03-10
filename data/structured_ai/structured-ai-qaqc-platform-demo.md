# Structured AI - QAQC Platform Demo

**Narrator:** Brandon Abero Smith (CTO of Structured AI)

**Brief:** A product demo showcasing Structured AI's quality assurance platform for construction drawings. The CTO demonstrates the AI reviewing a complex electrical plan, detecting code violations, safety issues, and design inconsistencies — finding critical errors in seconds that would otherwise cost millions and weeks of delay.

---

## Raw Transcript

Hi, I'm Brandon Abero Smith and today I'd love to show you how quality assurance platform. I'll go ahead and start it.

In construction, a tiny error on a blueprint can easily become a multi-million dollar problem on the job site. Finding these errors relies on engineers manually checking thousands of pages. It's slow and critical mistakes are always missed. On the right, you see our AI agents checking for code violations, safety issues, and design consistency. They're doing this over a complex electrical plan which you see here. Notice how the AI agents detect and interpret all symbols on the drawing and find issues with them. Our AI finished reviewing the whole drawing and found five critical issues. Let's quickly look at three of them.

First, it found a clear safety violation, an unlabeled ground bar. That's simple, but a serious code violation that would fail an inspection.

Second, it's found this mess over here. This set of overlapping symbols is a constructibility nightmare. The on-site team will be confused, costing a full day of rework.

Now, if I zoom out, I can take us to one of the final issues it's found. And this one is quite a big one. The AI identified an expensive unit, a CRA system, and realized the design provides no power source to it. That single error would cost a design engineering firm a lot of money and would delay construction by 3 to four weeks. Our AI found it in 10 seconds.

We're saving projects from the costly errors that everyone else misses.

---

## Summary & Key Features

### What the Product Does

Structured AI's QAQC platform uses AI agents to automatically review construction drawings (blueprints) for errors. It replaces the manual process of engineers checking thousands of pages by hand.

### The Problem It Solves

- A tiny blueprint error can become a **multi-million dollar problem** on the job site
- Current process: engineers **manually check thousands of pages** — slow and error-prone
- Critical mistakes are **always missed** in manual review

### How It Works

1. AI agents are deployed against construction drawings (demonstrated on a complex electrical plan)
2. The agents **detect and interpret all symbols** on the drawing
3. They check for three categories of issues:
  - **Code violations** — non-compliance with building/electrical codes
  - **Safety issues** — hazards that would fail inspections
  - **Design consistency** — logical errors and constructibility problems
4. Results are presented with issues pinpointed on the drawing

### Demo Results — 5 Critical Issues Found (3 Shown)


| #   | Issue                               | Category                | Impact                                                             |
| --- | ----------------------------------- | ----------------------- | ------------------------------------------------------------------ |
| 1   | **Unlabeled ground bar**            | Safety / Code violation | Would fail inspection                                              |
| 2   | **Overlapping symbols**             | Constructibility        | On-site confusion, ~1 full day of rework                           |
| 3   | **CRA system with no power source** | Design error            | Massive cost to engineering firm, **3–4 weeks construction delay** |


### Key Differentiators

- **Speed:** Found all 5 critical issues in ~10 seconds (vs. hours/days of manual review)
- **Symbol interpretation:** AI understands and interprets engineering symbols on drawings, not just text
- **Catches what humans miss:** Positioned as finding "the costly errors that everyone else misses"
- **Financial impact framing:** Every issue is tied to real cost — rework days, inspection failures, construction delays

### Product Observations from Demo

- The UI shows the construction drawing with AI agent activity visible on the right side
- Issues are visually pinpointed on the drawing — users can click/zoom to each issue
- The platform appears to process full drawings end-to-end (not page-by-page manual selection)
- The demo used an **electrical plan** specifically, suggesting MEP (Mechanical, Electrical, Plumbing) is a primary use case

---

## Screenshots — UI Reference (from demo video)

> **Note:** These descriptions are the primary reference for Structured AI's platform UI. The screenshots were captured from the QAQC Platform Demo video narrated by the CTO.

### Platform URL & Layout

- **URL pattern:** `app.getstructured.ai/projects/{project-id}/qaqc/1`
- **Header:** "Structured AI" logo (top-left), user avatar + name (top-right: "Brandon Smith, [brandon@getstructured.ai](mailto:brandon@getstructured.ai)")
- **Navigation:** "Back to Project" link → "QAQC Check" page title
- **Top-right tabs:** `Sheets` | `Criteria` | `Issues` | `Chat` | `Re-run Check` (button)

---

### Screenshot 1: AI Check In Progress — Criteria Loading
![QAQC Check - Criteria Loading](screenshots/01-qaqc-check-criteria-loading.png)

**What's shown:** The check has just started. Left panel shows the full electrical drawing set in a "Sheets" grid view (6 sheets, page 1/6, 30% zoom). Right panel shows "Criteria" being evaluated:

- **Spelling & Grammar Check** (SP-1) — blue border, currently checking
  - Room labels checked for spelling errors
  - Notes and callouts reviewed for typos
  - Equipment labels verified for accuracy
- **CRAC Power Path Shown** (CRAC-1) — not yet evaluated
  - CRAC is fully tied to source with ratings and safety devices
  - Serving panel identified with panel name and circuit numbers; homerun shown
  - Conductor count/size and conduit noted where applicable
  - Voltage/phase called out to match CRAC nameplate
  - MCA and MOCP indicated per equipment nameplate
  - Rooftop weatherproof/fused disconnect shown at the unit
  - EM stop/shunt-trip shown if required by code or sequence
  - Dual feeds (primary/standby) and transfer method shown if needed
- **Sheet & View Scales Indicated** (SC-1) — not yet evaluated

**UI detail:** "Checking..." button appears top-right (replaces "Re-run Check" during active check). Brandon's webcam overlay bottom-left.

---

### Screenshot 2: Mid-Check — CRAC Issue Flagged on Drawing
![QAQC Check - CRAC Issue Flagged](screenshots/02-qaqc-crac-issue-flagged.png)

**What's shown:** The check is running. On the drawing, a red label appears: **"CRAC Shown Without Electrical Connection"** with a red dashed box around the CRAC unit on the electrical roof power plan.

Right panel criteria results so far:

- **CRAC Power Path** (top, red/pink) — AI Summary: `FAILURE: CRAC is placed but not powered—no panel/circuit, homerun, voltage/phase, MCA/MOCP, or rooftop fused disconnect on the E-sheet.`
- **Sheet & View Scales Indicated** (SC-1) — blue border, still checking
  - Each enlarged plan includes a view title
  - Explicit scale noted for each viewport
  - Scales are consistent where expected (e.g., 1/2" = 1'-0")
- **Drawing Clarity & Readability** (CL-1) — blue border, still checking
  - Symbol labels do not overlap with symbols
  - Text maintains minimum clearance from graphics
  - Leader lines used appropriately for clarity
- **Door Annotations & Egress Readability** (DR-1) — visible at bottom

---

### Screenshot 3: Criteria Results — Passes and Failures
![QAQC Check - Criteria Passes](screenshots/03-qaqc-criteria-passes.png)

**What's shown:** Several criteria have completed. CRAC issue still highlighted on drawing.

Right panel results:

- **Sheet & View Scales Indicated** (SC-1) — GREEN checkmark ✓ PASS
  - AI Summary: `PASS: All enlarged plans show clear titles and scales (e.g., "SCALE: 1/2" = 1'-0"" alongside view titles such as "LEVEL 2 ELECTRICAL CLOSET ...")`
- **Drawing Clarity & Readability** (CL-1) — blue border, still checking
- **Door Annotations & Egress Readability** (DR-1) — visible

---

### Screenshot 4: Spelling Error Detected
![QAQC Check - Spelling Error](screenshots/04-qaqc-spelling-error-detected.png)

**What's shown:** Drawing zoomed to show electrical room layouts.

Right panel criteria:

- **Spelling & Grammar Check** (SP-1) — RED, FAILURE
  - AI Summary: `FAILURE: Spelling error detected in room label. "LEVEL 2 ELECTICAL CLOSET 4 - PHASE 1" contains misspelled word "ELECTICAL" which should be "ELECTRICAL". Professional drawings must be error-free.`
- **CRAC Power Path Shown** (CRAC-1) — RED, still showing failure
- **Sheet & View Scales Indicated** (SC-1) — visible below

---

### Screenshot 5: Missing Fused Disconnects Issue
![QAQC Check - Fused Disconnects Issue](screenshots/05-qaqc-fused-disconnects-issue.png)

**What's shown:** Drawing shows two red labels: **"Missing Fused Disconnects on Shared Circuit"** pointing to specific locations on the electrical plan, with red dashed boxes.

Right panel criteria:

- Grounding criteria (top, red) — FAILURE: Unlabeled ground bar symbol detected (AI Summary visible)
- **Cross-Referencing, Legends & Revision Info** (XR-1) — GREEN ✓ PASS
  - AI Summary: `PASS: Notes direct readers to legends (e.g., "SEE E-001, E-002 AND E-003 FOR LEGEND..."), a Panel Designation Legend is provided, and the revision block shows "2023-12-20 PROGRESS."`
- **Over-Current Protection & Equipment Isolation** (OC-1) — RED border
  - Equipment on shared branch circuits have individual fused disconnects per NEC Article 430
  - Each unit on shared circuits has its own fused disconnect
  - Fuse sizing matches equipment MOCP/nameplate ratings

---

### Screenshot 6: Final Results — Issue Detail View (Unlabeled Ground Bar)
![QAQC Check - Final Issue Detail View](screenshots/06-qaqc-final-issue-detail-view.png)

**What's shown:** The check is complete ("Re-run Check" button visible). Three-panel layout:

**Left panel — Sheets:** Drawing zoomed into electrical closet area. Red label: **"Unlabeled Electrical Ground Bar"** with red dashed box around the component.

**Middle panel — Criteria:**

- Grounding/bonding criteria (red):
  - All ground bars and bonding devices clearly labeled
  - Equipment tags include detail/reference notes
  - Bonding conductor routing and sizing shown
  - Connection to grounding electrode system documented
  - AI Summary: `FAILURE: Unlabeled ground bar symbol detected. Wall-mounted electrical ground bar (EGB) lacks identification, creating scope ambiguity for contractors and inspection issues. NEC Article 250 requires clear documentation of all grounding/bonding components. Missing details include: device label, mounting specs, bonding conductor routing/size, and connection to building grounding electrode system.`
- **Cross-Referencing, Legends & Revision Info** (XR-1) — GREEN ✓ PASS
- **Over-Current Protection & Equipment Isolation** — visible below

**Right panel — Issues:**

- Issue list with actionable detail cards
- **Unlabeled Electrical Ground Bar** (issue-gb-03):
  - Issue: Wall-mounted ground bar symbol is not labeled. Creates ambiguity for contractors regarding what to furnish/install and prevents inspectors from verifying proper grounding & bonding compliance per NEC Article 250.
  - **Recommended Solutions:**
    1. Add label "Electrical Ground Bar (EGB)" with detail/reference note
    2. Include "Typical" notation if this symbol recurs elsewhere on the plans for consistency
    3. Specify quantity and mounting location/height with adequate working clearance per NEC requirements
    4. Show bonding conductor routing/size and connection to building grounding electrode system or telecom bus (TIA-607-D/IEEE-1100 compliance)
  - Buttons: `Ask in Chat` | `Dismiss`
- **Missing Fused Disconnects on Shared Circuit** (issue-fd-04) — partially visible below

---

### UI Design Patterns Observed

- **Color coding:** Red = failure/issue, Green = pass, Blue = currently checking, White/gray = not yet evaluated
- **Criteria cards** each have an ID code (SP-1, CRAC-1, SC-1, CL-1, XR-1, OC-1, DR-1, etc.)
- **AI Summary** boxes appear inside criteria cards — red background for failures, green for passes
- **Issue cards** include: issue ID, description, recommended solutions (numbered), and action buttons ("Ask in Chat", "Dismiss")
- **Drawing annotations:** Red labels with text descriptions + red dashed bounding boxes pinpoint issues on the actual drawing
- **Sheet navigation:** Grid view at bottom with page counter (1/6), zoom controls (30%, 50%)
- **"Ask in Chat" feature:** Each issue has an option to discuss it in the built-in chat — suggests conversational AI follow-up on findings
- **"Re-run Check" / "Checking..." button:** Top-right, toggles between idle and active states

