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
