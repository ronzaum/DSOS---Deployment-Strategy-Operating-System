# CV False Positives on Structural Steel Connection Symbols (SJB)

Type: Bug
Status: In Linear
Clients: SJB
Sources:
Created: 2026-03-09
LinearId: LIN-44
LinearUrl: https://linear.app/structured-ai/issue/LIN-44

## Description

The computer vision model returns false positives on structural steel connection symbols in SJB drawing sets. Symbols that indicate bolted or welded connections are being classified as non-compliant MEP elements — likely because the visual signature of a steel connection node resembles certain MEP equipment symbols in the training data. SJB uses a house style for their structural connection callouts that appears to be outside the training distribution.

## Ron's Notes

SJB is the only Australian client and their drawing conventions diverge from UK/US standards — this kind of symbol drift is expected when expanding to a new geography. The fix is targeted retraining on SJB-specific symbol sets, ideally using their own drawing library as training data. Worth discussing a data-sharing arrangement with SJB to get labelled examples. This is also a signal that the model needs better geographic/firm-specific fine-tuning infrastructure long-term.
