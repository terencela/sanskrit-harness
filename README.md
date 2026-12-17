# Sanskrit harness

A Pāṇini-inspired reasoning layer for decisions. Clarity in structure, clarity in thought.

![method](docs/method.png)

The model fills the 10 steps. **Code runs the decision rule**, so the answer cannot be talked into the result.

| Step | Who does it |
|---|---|
| 1 Goal, 2 Facts vs assumptions, 3 Structure, 4 Unknowns, 5 Options, 7 Tests | model, into a strict JSON schema (`src/schema.js`) |
| 6 Decision rule | model gives criteria, weights and a 0..1 score per option and criterion with its basis; code normalises weights to 1 and computes utilities |
| 8 Choice + confidence | code: argmax utility; confidence = best utility minus penalties for a thin margin, high-impact unknowns and weight fragility |
| 9 What would change it | model's flip conditions, plus code re-runs the choice with each weight ±50% and lists the weights that flip the winner |
| 10 Final answer | model; code warns when it names a different winner than the rule |

Checks that reject a record (one automatic retry with the errors fed back): fewer than 3 options, an option missing a criterion score, a statement listed as both fact and assumption, no flip conditions, malformed shape.

## Use

```sh
node bin/sanskrit.js "Which route should I take ..."      # Claude Code login, no key needed
ANTHROPIC_API_KEY=... node bin/sanskrit.js --backend api "..."
node bin/sanskrit.js --json "..." > run.json
node bin/sanskrit.js --from-json run.json                  # re-check and re-render, no model call
npm test
```

Model: `SANSKRIT_MODEL` or `--model` (default `claude-sonnet-5-5`). No dependencies.
Claude Code skill: `skill/SKILL.md`, linked at `~/.claude/skills/sanskrit`.
A real run is in `examples/travel.md` (confidence 0.39 Low, because the winner leads by 0.02 and four unknowns are high impact. The infographic's 0.72 was an illustration).
