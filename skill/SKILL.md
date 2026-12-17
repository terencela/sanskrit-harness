---
name: sanskrit
description: Pāṇini-inspired 10-step structured reasoning for decisions with several plausible options (which tool, which route, which plan). Runs the sanskrit-harness so the winner, confidence and weight-sensitivity are computed by code, not guessed. Use when asked to "think Sanskrit style", "use the harness", or to choose between options with trade-offs.
---

# Sanskrit harness

Run: `node ~/Documents/sanskrit-harness/bin/sanskrit.js "<the decision, with all facts the user gave>"`
(add `--json` for the full record; `--from-json file` re-checks a saved record without a model call).

Then show the user: the answer, chosen option, confidence, and the "what would change the conclusion" list. Quote the low-confidence reason when confidence is Low or Medium.

If the CLI is unavailable, do the 10 steps by hand: goal → facts vs assumptions → structure → unknowns → 3+ options → weighted criteria → test contradictions, exceptions, failures → compute utilities yourself → what new info flips it → short answer with confidence.
