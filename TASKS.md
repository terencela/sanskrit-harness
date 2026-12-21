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
With Ollama running, install once with `ollama pull qwen3:1.7b`. Use `npm run mini -- "Your question"` for one review and at most one revision. Use `npm run benchmark:mini` for paired evaluation with adaptive rounds.
