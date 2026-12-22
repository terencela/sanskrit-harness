# Lab notes

Earlier experiments with the reasoning loop, small local models and Sanskrit vowel rules. Run every command from the repository root. The ten steps are now the default for Claude. The review loop described below runs with `--loop` or with a local model. On December 22, 2026, Claude Sonnet 5.5 declined the loop's draft prompt, so use it with local models for now.

## Policy extraction experiment

Three synthetic policies, 64 rows per policy, one batch per model and condition. GPT-6.2 Sol scored 192/192 throughout. Sonnet 5.5 scored 191 direct and 192 with tools permitted, plain tables or explicit scope inheritance. Tool availability does not establish tool use. Both table variants reproduced all 192 unseen rows of the third policy for both models. No incremental accuracy from the scope prompt. Rows within each policy share rules. This evaluates the policy module only.

Run `node bench/lab/policy-eval.js codex` or replace codex with claude. Repeat with --tools, --transfer and both flags. See [observations](results/policy-results.jsonl). Run `node bench/lab/policy-replay.js` offline against saved tables.

## Frontier comparison (2026-12-22)

Actual subscription-backed Codex GPT-6.2 Sol and Claude Sonnet 5.5, fresh read-only sessions, no requested tools, same questions and JSON response shape. Two 12-question sets, one previous challenge and one newly authored. Three single-call prompt arms: direct, ordinary self-check and Pāṇini/Nyāya-inspired checks.

| Model | Direct | Generic review | Pāṇini-inspired |
|---|---:|---:|---:|
| GPT-6.2 Sol | 24/24 | 24/24 | 24/24 |
| Claude Sonnet 5.5 | 23/24 | 24/24 | 24/24 |

A separate handcrafted library policy resolved all 48 combinations by code, and each frontier model answered all 10 sampled cases correctly. Includes inherited scope, explicit exceptions and unknown status. The policy was manually encoded for the rule engine. This experiment is not an end-to-end evaluation of automatic routing or proof compilation. The prompt ablation did not show improvement over ordinary self-check. Tasks have a ceiling effect and results are single runs. No demonstrated frontier advantage. Prior improvements over local Gemma and Sanskrit word transformations remain separate results.

Reproduce with node bench/lab/frontier-eval.js development codex (or holdout, claude) and node bench/lab/rule-eval.js. Requires authenticated CLI subscriptions. Raw results: results/frontier-dec22.jsonl. Sources: https://www.learnsanskrit.org/panini/structure/ and https://plato.stanford.edu/entries/early-modern-india/.

## Sanskrit vowel lab

Run `npm run auto -- --json "sandhi: giri + īśa"`. [Four rules and limits](../../docs/sandhi.md). [December 22 rerun](results/dec22.jsonl). 32 tests passed. Remaining work includes morphological context and lexical exceptions.

## Automatic routing

Run `npm run auto -- --json "Your question"`. Default local pair Qwen3 1.7B and Gemma4 latest. Add --review to force review of model answers. Recognized English price choices (--choices ABC) use integer rules first. Remaining choice tasks always escalate. Free text escalates on missing evidence, uncertainty or selected domain keywords. These checks cannot establish factual accuracy. The final answer is advisory.

Explicit --profile claude uses ANTHROPIC_API_KEY for Haiku 5.5 and Sonnet 5.5. --profile openai uses OPENAI_API_KEY for GPT-6 Luna and GPT-6.2 Sol. Both send input to paid APIs. Only simulated routing tested for these providers.

Run `npm run compare` and `npm run compare -- --challenge`. First run 12 vs 10, new cases 8 vs 7. Raw results in results/route-first.jsonl and results/route-challenge.jsonl. One run each, unequal model calls. New-case gain entirely from exact price logic. Errors on time, implication and relative/absolute rates remain. Historical three-vote scores predate the price shortcut.

The shared resolver uses explicit exceptions to block defaults. See src/rules.js for regular Sanskrit vowel joins restricted to a/i/u families, based on [6.1.77, 6.1.87 and 6.1.101](https://www.learnsanskrit.org/static/pdf/vyakarana.pdf#page=56). Applying this to offers is a modern analogy. No external runtime dependency.

## Qwen3 1.7B local evaluation
Run `npm run mini -- "Your question"` for blind second assessment, quote matching, review and bounded repair (90 seconds). Use `npm run mini -- --choices ABC "A ... B ... C ..."` for three independent contexts and majority voting. A split three ways returns unresolved. Add --json to inspect votes or review. Same model throughout, correlated errors possible.

`npm run benchmark:mini` compares one constrained letter to three constrained votes. See [paired observations](results/qwen-paired.jsonl). 9/12 direct versus 10/12 majority, median 194.5 versus 546.5 ms. One extra correct choice on discretion. Both missed logic case 0 and price case 7. Small development set, unequal compute. No evidence yet on free writing quality, clinical outcomes or frontier comparisons.

# Sanskrit harness

Use Node 22.12+ or 24. No package install required.

    npm run demo
    npm test
    node bin/sanskrit.js --backend ollama "Which confirmed fare is under 50? A costs 40 plus 3. B costs 30 plus unknown fees."
    SANSKRIT_BACKEND=ollama npm run benchmark

The demo replays synthetic model outputs. It injects a wrong sum and checks recovery. Ollama requires a running local server and gemma4:latest or set SANSKRIT_MODEL. For Claude Code use the existing login and omit --backend. Use --backend api for Anthropic API. For saved JSON, --from-json recomputes scoring only. Use --json to inspect the record, review, unresolved questions and usage.

The CLI runs draft, constraint filtering, scoring, critique and up to four revisions. Set --rounds 0 to review once. Revisions preserve the initial hard constraints, success criteria and weights. Unknown hard checks exclude a candidate. Exit 1 means incomplete review or error. Verified means internal review passed. Sources and outcomes require external validation. Model judgments supply the inputs, including criterion scores. Confidence is qualitative. Programmatic entry point is src/rnf/loop.js.

The benchmark alternates direct and reviewed answers on twelve synthetic questions. It expects a single final letter on the last line. Compare answerCorrect separately from correct (requires review success), calls and elapsed ms. Null cost means unavailable. These cases cover study interpretation and message selection. Assess original messages separately with blinded human raters for accuracy, empathy, consent and actionable next steps. Use held-out tasks and equal budgets before claiming a competitive advantage.

## Original version (--legacy)



A Pāṇini-inspired reasoning layer for decisions. Clarity in structure, clarity in thought.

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
With Ollama running, install once with `ollama pull qwen3:1.7b`. Use `npm run mini -- "Your question"` for compact review or use npm run mini:full for the original weighted engine. Use `npm run benchmark:mini` for the separate three-vote choice benchmark.

## Optional decision council
Adapted from the local Claude council skill. Run `npm run council -- "Question"` for advisory synthesis or `npm run council -- --choices ABC "Question"` for label voting. Architect goes first. Skeptic, Pragmatist and Critic receive only the question in separate local Qwen calls. Two matching external votes decide. Three different external votes abstain. Free text is unverified advice.
`npm run benchmark:council` scored 9/12 on the same development set (results/qwen-council.jsonl). Three-vote baseline scored 10/12. Keep optional.
