# Knowledge Panel Detail Polish

**Overall Progress:** `100%`

## TLDR
Improve the brain icon sidebar (KnowledgePanel) so that expanded items show meaningful content instead of generic counts. Building codes show an example sentence, QA/QC workflows show a simple arrow/tree flow + value sentence, AEC domain categories show concise definitions instead of "n types", and deployment questions show concise definitions instead of "n questions". Also enforce single-section accordion behavior.

## Critical Decisions
- Scope is **KnowledgePanel only** (sidebar via brain icon) — not the full Knowledge page
- All detail text is derived from data already served by the API — no new API fields needed
- Sections not mentioned (Structured Product, Stakeholder Personas, Report Structure) are NOT touched

## Tasks

- [x] 🟩 **Step 1: Accordion — single section open at a time**
  - [x] 🟩 In `KnowledgePanel.tsx` line 172, change `<Accordion type="multiple">` to `<Accordion type="single" collapsible>`
  - [x] 🟩 Verify closing one section when opening another works correctly

- [x] 🟩 **Step 2: Building Codes — show example sentence per code**
  - [x] 🟩 Added dedicated `building-codes` branch in `getItems()` using `governs` as detail (e.g. "Electrical installations in buildings" for NEC)
  - [x] 🟩 Verify the detail renders correctly when a building code item is selected in the sidebar

- [x] 🟩 **Step 3: QA/QC Workflows — arrow/tree flow + value sentence**
  - [x] 🟩 Added dedicated `qaqc-workflows` branch in `getItems()` with `detail` as first sentence of description and `flowSteps` array
  - [x] 🟩 Inline detail rendering shows vertical dot-line flow diagram with step labels when QA/QC item is selected
  - [x] 🟩 Value sentence (first sentence of description) shows above the flow arrows

- [x] 🟩 **Step 4: AEC Domain — concise definitions instead of "n types"**
  - [x] 🟩 Changed `detail` from `"n types"` to first 2-3 type names joined (e.g. "Full-service, Specialist, Boutique…")
  - [x] 🟩 Verify the concise text renders in the sidebar when each AEC domain category is listed

- [x] 🟩 **Step 5: Deployment Questions — concise definitions instead of "n questions"**
  - [x] 🟩 Changed `detail` from `"n questions"` to first question truncated at ~80 chars as preview
  - [x] 🟩 Verify the concise text renders in the sidebar for each deployment question group
