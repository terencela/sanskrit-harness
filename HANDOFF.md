## Iterative CLI
Default CLI now uses src/rnf/loop.js. Offline demo and 13 tests passed. Local Ollama and Claude comparison runner in benchmark.js. First Gemma logic smoke gave B in both modes but exhausted the review budget. Increased minimum default revision allowance to one and fixed direct answer parsing. Claude quota blocked live comparison. Pending held-out evaluation, independent source checks and confidence calibration.

## Earlier version
# Handoff

Built 2026-12-17 from the "Sanskrit type of thinking" infographic (linkedin-idea-board/images/inbox-2026-10-07-sanskrit-reasoning.png, copied to docs/method.png).

True now: 10 steps as strict schema, engine computes utilities / choice / confidence / weight sensitivity, 9 unit tests pass, live run through `claude -p` worked (examples/travel.md), API backend written but not run (no ANTHROPIC_API_KEY on this Mac).
Next: run the API backend once a key exists; try harder prompts (multi-stakeholder, numeric); calibrate confidence formula against real outcomes; optional web view and LinkedIn post (the idea-board card for this graphic can link here).

## Local mini model
With Ollama running, install once with `ollama pull qwen3:1.7b`. Use `npm run mini -- "Your question"` for one review and at most one revision. Use `npm run benchmark:mini` for paired evaluation with adaptive rounds.
