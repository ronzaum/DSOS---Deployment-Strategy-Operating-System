# Product Demo: Structured AI Platform
# Asset Type: Product Demo
# Last Updated: 2026-03-08

---

## Demo Metadata
- **Product:** Structured AI — AI Workforce for Construction Design Engineering
- **Platform:** app.getstructured.ai
- **Demo format:** Live platform walkthrough with electrical plan review
- **Duration:** 5-7 minutes (based on Brandon's demo video)
- **Audience variants:** Sales prospect, investor, internal team

---

## Sales-Facing Demo

### Title Slide
**Structured — AI That Reviews Your Drawings Like an Expert**
*See how AI catches the errors that cost millions*

### Demo Flow

#### 1. Opening — The Problem (30 seconds)
- "In construction, a tiny error on a blueprint can easily become a multi-million dollar problem on the job site"
- "Finding these errors relies on engineers manually checking thousands of pages. It's slow, and critical mistakes are always missed"
- Show: blank drawing set in viewer. Emphasize scale — 100+ page sets, 2,000+ pages of building codes

#### 2. Starting the Check (30 seconds)
- Show: upload or select drawing set in platform
- Show: AI agents begin checking — criteria cards loading on the right panel
- Show: blue "Checking..." indicators on each criteria card (SP-1, CRAC-1, SC-1, CL-1, XR-1, OC-1)
- Key message: "Our AI agents are checking for code violations, safety issues, and design consistency"

#### 3. Results — Passes and Failures (60 seconds)
- Show: green checkmarks for passing criteria (Sheet & View Scales ✓, Cross-Referencing ✓)
- Show: red failure indicators for failed criteria (CRAC Power Path, Spelling, Grounding, Over-Current)
- Show: AI Summary boxes — natural language explanations of what passed and what failed
- Key message: "The AI found 5 critical issues. Let's look at three of them"

#### 4. Issue Deep Dive — Three Examples (90 seconds)
- **Issue 1 — Unlabeled Ground Bar:** "A simple but serious code violation. NEC Article 250 requires clear documentation of all grounding components. This would fail an inspection"
  - Show: red label on drawing, red dashed bounding box, issue card with recommended solutions
- **Issue 2 — Overlapping Symbols:** "This set of overlapping symbols is a constructibility nightmare. The on-site team will be confused, costing a full day of rework"
  - Show: zoomed drawing area with annotation
- **Issue 3 — CRA System With No Power Source:** "The AI identified an expensive unit with no power source. That single error would cost 3-4 weeks and massive rework"
  - Show: zoomed out to show the issue on the full drawing

#### 5. Closing — Value Statement (30 seconds)
- "Our AI found these in 10 seconds"
- "We're saving projects from the costly errors that everyone else misses"
- Show: full results summary — 5 issues, each with recommended solutions and code references
- CTA: "Let us run this on your drawings"

### Key UI Elements to Highlight
- Drawing viewer with annotation overlays (red labels, bounding boxes)
- Criteria cards with pass/fail indicators and AI summaries
- Issue cards with recommended solutions (numbered, actionable)
- "Ask in Chat" button (conversational follow-up on any issue)
- "Dismiss" button (training data, not failure)
- Color coding: red = fail, green = pass, blue = checking

---

## Internal Spec Demo

### Title Slide
**Structured Platform — Technical Walkthrough**
*Architecture, Features, and Capabilities*

### Demo Flow

#### 1. Platform Architecture
- SvelteKit frontend + FastAPI backend
- Proprietary vision model for symbol detection
- RAG pipeline for building code document processing
- Rule engine with structured check IDs
- Azure/Docker/Kubernetes infrastructure

#### 2. Check Configuration
- Code profile setup: select applicable codes per project (NEC, ASHRAE, IBC)
- Standards profile: indexed from client symbol libraries and drawing standards
- Check profile variants: design firm, contractor review, discipline-specific
- Custom check requests: new checks deployable within 1-2 weeks

#### 3. Results Engine
- Criteria cards: structured check items with sub-checks
- AI Summary: natural language pass/fail explanation with code references
- Issue cards: issue ID, description, recommended solutions (3-4 per issue), action buttons
- Drawing annotations: red labels with text + red dashed bounding boxes pinpointing exact location
- Chat follow-up: "Ask in Chat" for conversational clarification on any issue

#### 4. Integration Points
- Revit API integration for 3D model QC (in development)
- BIM 360 cloud collaboration
- File upload: PDF, DWG, Revit formats
- Export: issue reports, compliance summaries

#### 5. Product Roadmap Status
| Feature | Status | Clients Deployed |
|---------|--------|-----------------|
| 2D Drawing Checks | Live | Syska, AWC, GPD, 4Creeks |
| Code Compliance | Live | Syska, AWC, GPD |
| Standards Enforcement | Live | Syska, GPD |
| Document Generation | Built out | Planned: Syska Ph3, SJB Ph2 |
| 3D Revit QC | In development | Pilot: Syska (2 teams) |
| Specs Sync | Website | Planned: Syska Ph3 |
| Project Intelligence | Website | Not scheduled |

---

## Deployment Guide Demo

### Title Slide
**How Structured Gets Deployed**
*The Forward Deployed Engineer Model in Action*

### Demo Flow

#### 1. The FDE Model
- Audit firm workflows: talk to engineers, QA leads, project managers
- Produce automation/AI opportunity report
- Deploy modular building blocks in bespoke configurations per firm
- Work in two-week sprints to identify and solve workflow pain points
- Weekly catch-ups with client engineering champions = the iteration cycle

#### 2. Deployment Methods (4 Types)
| Method | When | Example |
|--------|------|---------|
| Phased by discipline | Large MEP, multi-discipline | Syska, GPD |
| Remote setup | Small base, clear use case, international | AWC, SJB |
| On-site embedding | Complex enterprise, high-value | Not yet used |
| Hybrid | Mid-market, design-build | 4Creeks |

#### 3. Typical Deployment Timeline
```
Week 1-2: Onboarding — collect standards, configure checks, identify champions
Week 3-4: Pilot — champion engineer + 2-3 team members on real projects
Week 5-6: Phase 1 go-live — 10-15 users, primary check types active
Week 7-8: Iteration — tune checks, address false positives, collect feedback
Week 9+: Expansion — additional disciplines, users, features
```

#### 4. Metrics That Matter
| Metric | Target | Best (Syska M5) | Avg |
|--------|--------|-----------------|-----|
| User adoption | 85%+ | 78% | 58% |
| Review turnaround improvement | 50%+ | 42% | 30% |
| QA lead adoption | 100% | 100% | 100% |
| Code violations caught | 2+/month | 3 | 2.3 |
| Onboarding to Phase 1 | 6-8 weeks | 6 weeks | 6 weeks |

---

## Demo Assets Checklist
- [ ] Sample electrical drawing set (from QAQC demo video)
- [ ] Platform access credentials (demo environment)
- [ ] Pre-configured check profile (NEC electrical)
- [ ] Pre-run results showing 5 critical issues
- [ ] Slide deck backup (in case live demo fails)
- [ ] Client logos for slide backgrounds (with permission)
- [ ] Brandon's demo video as fallback
