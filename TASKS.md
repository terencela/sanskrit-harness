## Qwen3 1.7B local evaluation
Run `npm run mini -- "Your question"` for blind second assessment, quote matching, review and bounded repair (90 seconds). Use `npm run mini -- --choices ABC "A ... B ... C ..."` for three independent contexts and majority voting. A split three ways returns unresolved. Add --json to inspect votes or review. Same model throughout, correlated errors possible.

`npm run benchmark:mini` compares one constrained letter to three constrained votes. See [paired observations](docs/qwen-paired.jsonl). 9/12 direct versus 10/12 majority, median 194.5 versus 546.5 ms. One extra correct choice on discretion. Both missed logic case 0 and price case 7. Small development set, unequal compute. No evidence yet on free writing quality, clinical outcomes or frontier comparisons.

## Iterative CLI
Default CLI now uses src/rnf/loop.js. Offline demo and 13 tests passed. Local Ollama and Claude comparison runner in benchmark.js. First Gemma logic smoke gave B in both modes but exhausted the review budget. Increased minimum default revision allowance to one and fixed direct answer parsing. Claude quota blocked live comparison. Pending held-out evaluation, independent source checks and confidence calibration.

## Earlier version
- [x] Schema for the 10 steps
- [x] Engine: utilities, argmax, confidence, weight sensitivity, checks, retry
- [x] CLI, claude and api backends, markdown render
- [x] Tests (9) and live run
- [x] Claude Code skill
- [ ] Run api backend with a key
- [ ] Calibrate confidence formula
- [ ] Web view / post for the idea-board card

## Local mini model
With Ollama running, install once with `ollama pull qwen3:1.7b`. Use `npm run mini -- "Your question"` for compact review or use npm run mini:full for the original weighted engine. Use `npm run benchmark:mini` for the separate three-vote choice benchmark.

## Optional decision council
Adapted from the local Claude council skill. Run `npm run council -- "Question"` for advisory synthesis or `npm run council -- --choices ABC "Question"` for label voting. Architect goes first. Skeptic, Pragmatist and Critic receive only the question in separate local Qwen calls. Two matching external votes decide. Three different external votes abstain. Free text is unverified advice.
`npm run benchmark:council` scored 9/12 on the same development set (docs/qwen-council.jsonl). Three-vote baseline scored 10/12. Keep optional.
