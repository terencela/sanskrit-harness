---
name: sanskrit
description: A reasoning harness inspired by Pāṇini's Sanskrit grammar. Works through a decision in ten explicit steps (goal, facts versus assumptions, structure, unknowns, options, criteria, tests, choice, what would change it, answer) and lets code score the options and pick the winner. Use for choices with trade-offs, "think it through", "Sanskrit style", "use the harness", or /sanskrit.
license: MIT
---

# Sanskrit harness

Run it with the decision and every fact the user gave:

`npx -y github:terencela/sanskrit-harness "<decision and facts>"`

It uses the Claude Code login and usually takes a bit under a minute with the small default model, sometimes two. Allow 5 minutes before a timeout. It returns a short answer. For a big decision that is hard to undo, add `--deep`: it thinks harder and takes about four minutes (allow 10). If the user is in a hurry, `--quick` takes about half a minute. `--model claude-sonnet-5-5` uses a bigger model. `--full` shows all ten steps, `--json` the full record.

Show the user the short answer as it is, in plain words. Do not add scores or jargon. Offer the full ten steps if they want to see the work.

If the command is not available, go through the ten steps yourself:

1. Goal: one sentence.
2. Facts the user gave, separate from your assumptions.
3. Actors, objects, constraints, causes, dependencies.
4. Unknowns, with how much each one matters.
5. Three or more options that really differ.
6. Criteria and weights, fixed before you score.
7. Contradictions, exceptions and failure cases.
8. Weighted scores, calculated with code. The highest one wins.
9. New information that would change the winner.
10. A short answer.
