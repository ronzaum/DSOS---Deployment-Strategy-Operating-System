# Revit Auto-Sync Drawing Changes to QA Queue

Type: Feature
Status: New
Clients: Syska Hennessy
Sources:
Created: 2026-03-09
LinearId:
LinearUrl:

## Description

The Revit plugin should auto-sync drawing changes to the QA/QC queue without a manual re-upload trigger. Currently engineers must manually export and re-upload drawings after each model revision — a significant friction point in an active design phase where models are revised multiple times per day. Auto-sync would listen to Revit save events and push updated drawing sets to the queue automatically.

## Ron's Notes

Brandon's Syska background makes this one high-credibility — they know the workflow intimately. In a live design phase, re-uploading manually is a hard blocker for daily use. The engineers just stop using the tool between major milestones. Auto-sync would change the product from a milestone QA gate to a continuous QA layer. Worth prioritising — this is the kind of feature that drives daily active use rather than episodic use.
