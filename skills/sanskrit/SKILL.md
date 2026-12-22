---
name: sanskrit
description: A reasoning harness inspired by Pāṇini's Sanskrit grammar. Works through a decision in ten explicit steps (goal, facts versus assumptions, structure, unknowns, options, criteria, tests, choice, what would change it, answer) and lets code score the options and pick the winner. Use for choices with trade-offs, "think it through", "Sanskrit style", "use the harness", or /sanskrit.
license: MIT
---

# Sanskrit harness

Run it with the decision and every fact the user gave:

`npx -y github:terencela/sanskrit-harness "<decision and facts>"`

It uses the Claude Code login and takes about half a minute. `--json` returns the full record. `--from-json file` scores a saved record again without a model.

Then show the user, in this order: the answer, the option scores, the facts and assumptions it rests on, and what would change the conclusion. Name the biggest open question when confidence is Low or Medium.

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
