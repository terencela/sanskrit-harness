# Sanskrit harness

Use Node 22.12+ or 24. No package install required.

    npm run demo
    npm test
    node bin/sanskrit.js --backend ollama "Which confirmed fare is under 50? A costs 40 plus 3. B costs 30 plus unknown fees."
    SANSKRIT_BACKEND=ollama npm run benchmark

The demo replays synthetic model outputs. It injects a wrong sum and checks recovery. Ollama requires a running local server and gemma4:latest or set SANSKRIT_MODEL. For Claude Code use the existing login and omit --backend. Use --backend api for Anthropic API. For saved JSON, --from-json recomputes scoring only. Use --json to inspect the record, review, unresolved questions and usage.

The CLI runs draft, constraint filtering, scoring, critique and up to four revisions. Set --rounds 0 to review once. Revisions preserve the initial hard constraints, success criteria and weights. Unknown hard checks exclude a candidate. Exit 1 means incomplete review or error. Verified means internal review passed. Sources and outcomes require external validation. Model judgments supply the inputs, including criterion scores. Confidence is qualitative. Programmatic entry point is src/rnf/loop.js.

The benchmark alternates direct and reviewed answers on six synthetic questions. It expects a single final letter on the last line. Compare answerCorrect separately from correct (requires review success), calls and elapsed ms. Null cost means unavailable. These cases cover study interpretation and message selection. Assess original messages separately with blinded human raters for accuracy, empathy, consent and actionable next steps. Use held-out tasks and equal budgets before claiming a competitive advantage.

## Original version (--legacy)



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
node bin/sanskrit.js --legacy "Which route should I take ..."      # Claude Code login, no key needed
ANTHROPIC_API_KEY=... node bin/sanskrit.js --legacy --backend api "..."
node bin/sanskrit.js --legacy --json "..." > run.json
node bin/sanskrit.js --from-json run.json                  # re-check and re-render, no model call
npm test
```

Model: `SANSKRIT_MODEL` or `--model` (default `claude-sonnet-5-5`). No dependencies.
Claude Code skill: `skill/SKILL.md`, linked at `~/.claude/skills/sanskrit`.
A real run is in `examples/travel.md` (confidence 0.39 Low, because the winner leads by 0.02 and four unknowns are high impact. The infographic's 0.72 was an illustration).

## Local mini model
With Ollama running, install once with `ollama pull qwen3:1.7b`. Use `npm run mini -- "Your question"` for one review and at most one revision. Use `npm run benchmark:mini` for paired evaluation with adaptive rounds.
