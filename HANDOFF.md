## Contracts, advice flips and the skill direction (2026-12-22, later)

Terence wants an installable skill that spreads on social media, compared with harnesses on the market. Claude only.

- `bench/contracts/`: synthetic tenders (about 7,400 words, amendments, clashes, gaps, wrong premises), 14 questions each, blind judge. Seeds 1 and 2, Haiku 5.5, Sonnet 5.5, Opus 5.6: **28/28 for every model in every arm** (plain Claude Code, one careful line, `skills/panini`). No headroom, so no accuracy claim for the skill.
- `bench/flip/`: 12 dilemmas, same facts, user wants A or user wants B. Plain Claude followed the user both ways in 1/12 (Haiku), 2/12 (Sonnet), 1/12 (Opus). Do not claim that Claude just flatters users. The skill was not tested here.
- `skills/panini/SKILL.md` is a first draft. The repo is private, so nobody else can install it yet.

Conclusion: do not sell better accuracy. Sell a visible change in the answer. LangGraph is a framework for building agents, not a comparable skill; it was not tested.
Next: Terence picks the direction (debate skill or contract skill), then examples, README, demo clip, and his yes before anything goes public.

## Exact solver and hard benchmark (2026-12-22)

New: `src/solve/` (typed problem language, safe expression parser, exhaustive solver, two independent readings that must agree, up to three repair rounds), `src/frontier.js` (isolated Claude Code and Codex calls without personal settings), `bench/hard/` (seeded generators in five families; keys come from separate brute force, not from `src/solve`).

Claude only, 10 fresh large tasks (seed 3, level 2, effort high), one run each. Agent = Claude Code allowed to write and run code.

| Model | Alone | Claude Code agent | Ours |
|---|---:|---:|---:|
| Haiku 5.5 | 9/10, 211 s, $0.018 | 10/10, 18 s, $0.005 | 9/10, 35 s, $0.012 |
| Sonnet 5.5 | 10/10, 57 s, $0.059 | 10/10, 14 s, $0.054 | 10/10, 45 s, $0.117 |
| Opus 5.6 | 10/10, 22 s, $0.071 | 10/10, 13 s, $0.085 | 10/10, 40 s, $0.166 |

Median time, mean list-price cost. **No advantage over Claude Code: equal or lower accuracy, slower, dearer.** The tasks are at ceiling for the larger models. Our one miss (portfolio-L2-3-2) was marked "agreed": both readings came from the same model and gave the same wrong answer, so agreement is not proof.

`bench/hard/pilot.jsonl` also holds GPT-6.2 Sol rows (seed 1, smaller tasks). Do not quote them: reasoning effort was not fixed and one task hit the usage limit. The adapter now sets effort high; no GPT rerun yet. Codex uses Terence's ChatGPT quota; he asked for Claude only.

Run: `node bench/hard/run.js --seed 3 --n 2 --level 2 --models claude-haiku-5-5 --out file.jsonl`, then `node bench/hard/report.js file.jsonl`.
Next: test tasks where code alone does not help (long contracts and tenders with conflicting clauses, missing information, wrong premises), and score silent errors.

## Policy extraction experiment

Three synthetic policies, 64 rows per policy, one batch per model and condition. GPT-6.2 Sol scored 192/192 throughout. Sonnet 5.5 scored 191 direct and 192 with tools permitted, plain tables or explicit scope inheritance. Tool availability does not establish tool use. Both table variants reproduced all 192 unseen rows of the third policy for both models. No incremental accuracy from the scope prompt. Rows within each policy share rules. This evaluates the policy module only.

Run `node policy-eval.js codex` or replace codex with claude. Repeat with --tools, --transfer and both flags. See [observations](docs/policy-results.jsonl). Run `node policy-replay.js` offline against saved tables.

## Frontier comparison (2026-12-22)

Actual subscription-backed Codex GPT-6.2 Sol and Claude Sonnet 5.5, fresh read-only sessions, no requested tools, same questions and JSON response shape. Two 12-question sets, one previous challenge and one newly authored. Three single-call prompt arms: direct, ordinary self-check and Pāṇini/Nyāya-inspired checks.

| Model | Direct | Generic review | Pāṇini-inspired |
|---|---:|---:|---:|
| GPT-6.2 Sol | 24/24 | 24/24 | 24/24 |
| Claude Sonnet 5.5 | 23/24 | 24/24 | 24/24 |

A separate handcrafted library policy resolved all 48 combinations by code, and each frontier model answered all 10 sampled cases correctly. Includes inherited scope, explicit exceptions and unknown status. The policy was manually encoded for the rule engine. This experiment is not an end-to-end evaluation of automatic routing or proof compilation. The prompt ablation did not show improvement over ordinary self-check. Tasks have a ceiling effect and results are single runs. No demonstrated frontier advantage. Prior improvements over local Gemma and Sanskrit word transformations remain separate results.

Reproduce with node frontier-eval.js development codex (or holdout, claude) and node rule-eval.js. Requires authenticated CLI subscriptions. Raw results: docs/frontier-dec22.jsonl. Sources: https://www.learnsanskrit.org/panini/structure/ and https://plato.stanford.edu/entries/early-modern-india/.

## Sanskrit vowel lab

Run `npm run auto -- --json "sandhi: giri + īśa"`. [Four rules and limits](docs/sandhi.md). [December 22 rerun](docs/dec22.jsonl). 32 tests passed. Remaining work includes morphological context and lexical exceptions.

## Automatic routing

Run `npm run auto -- --json "Your question"`. Default local pair Qwen3 1.7B and Gemma4 latest. Add --review to force review of model answers. Recognized English price choices (--choices ABC) use integer rules first. Remaining choice tasks always escalate. Free text escalates on missing evidence, uncertainty or selected domain keywords. These checks cannot establish factual accuracy. The final answer is advisory.

Explicit --profile claude uses ANTHROPIC_API_KEY for Haiku 5.5 and Sonnet 5.5. --profile openai uses OPENAI_API_KEY for GPT-6 Luna and GPT-6.2 Sol. Both send input to paid APIs. Only simulated routing tested for these providers.

Run `npm run compare` and `npm run compare -- --challenge`. First run 12 vs 10, new cases 8 vs 7. Raw results in docs/route-first.jsonl and docs/route-challenge.jsonl. One run each, unequal model calls. New-case gain entirely from exact price logic. Errors on time, implication and relative/absolute rates remain. Historical three-vote scores predate the price shortcut.

The shared resolver uses explicit exceptions to block defaults. See src/rules.js for regular Sanskrit vowel joins restricted to a/i/u families, based on [6.1.77, 6.1.87 and 6.1.101](https://www.learnsanskrit.org/static/pdf/vyakarana.pdf#page=56). Applying this to offers is a modern analogy. No external runtime dependency.

## Qwen3 1.7B local evaluation
Run `npm run mini -- "Your question"` for blind second assessment, quote matching, review and bounded repair (90 seconds). Use `npm run mini -- --choices ABC "A ... B ... C ..."` for three independent contexts and majority voting. A split three ways returns unresolved. Add --json to inspect votes or review. Same model throughout, correlated errors possible.

`npm run benchmark:mini` compares one constrained letter to three constrained votes. See [paired observations](docs/qwen-paired.jsonl). 9/12 direct versus 10/12 majority, median 194.5 versus 546.5 ms. One extra correct choice on discretion. Both missed logic case 0 and price case 7. Small development set, unequal compute. No evidence yet on free writing quality, clinical outcomes or frontier comparisons.

## Iterative CLI
Default CLI now uses src/rnf/loop.js. Offline demo and 13 tests passed. Local Ollama and Claude comparison runner in benchmark.js. First Gemma logic smoke gave B in both modes but exhausted the review budget. Increased minimum default revision allowance to one and fixed direct answer parsing. Claude quota blocked live comparison. Pending held-out evaluation, independent source checks and confidence calibration.

## Earlier version
# Handoff

Built 2026-12-17 from the "Sanskrit type of thinking" infographic (linkedin-idea-board/images/inbox-2026-10-07-sanskrit-reasoning.png, copied to docs/method.png).

True now: 10 steps as strict schema, engine computes utilities / choice / confidence / weight sensitivity, 9 unit tests pass, live run through `claude -p` worked (examples/travel.md), API backend written but not run (no ANTHROPIC_API_KEY on this Mac).
Next: run the API backend once a key exists; try harder prompts (multi-stakeholder, numeric); calibrate confidence formula against real outcomes; optional web view and LinkedIn post (the idea-board card for this graphic can link here).

## Local mini model
With Ollama running, install once with `ollama pull qwen3:1.7b`. Use `npm run mini -- "Your question"` for compact review or use npm run mini:full for the original weighted engine. Use `npm run benchmark:mini` for the separate three-vote choice benchmark.

Source review (no vendor directory, reused existing JS engine and model adapters, no copied code):
- [OpenAI Agents SDK](https://github.com/openai/openai-agents-python/blob/main/src/agents/guardrail.py) output checks before release.
- [LangGraph](https://github.com/langchain-ai/langgraph/blob/main/libs/langgraph/langgraph/pregel/_retry.py) deadline-aware calls.
- [Pydantic AI](https://github.com/pydantic/pydantic-ai/blob/main/pydantic_ai_slim/pydantic_ai/output.py) constrained outputs.
- [mini-SWE-agent](https://github.com/SWE-agent/mini-swe-agent/blob/main/src/minisweagent/agents/default.py) step and elapsed time budgets.
- [Deep Agents](https://github.com/langchain-ai/deepagents/blob/main/libs/deepagents/deepagents/graph.py) repeated failure detection.
- [OpenAI Evals](https://github.com/openai/evals/blob/main/evals/elsuite/basic/match.py) exact grading.

## Optional decision council
Adapted from the local Claude council skill. Run `npm run council -- "Question"` for advisory synthesis or `npm run council -- --choices ABC "Question"` for label voting. Architect goes first. Skeptic, Pragmatist and Critic receive only the question in separate local Qwen calls. Two matching external votes decide. Three different external votes abstain. Free text is unverified advice.
`npm run benchmark:council` scored 9/12 on the same development set (docs/qwen-council.jsonl). Three-vote baseline scored 10/12. Keep optional.
