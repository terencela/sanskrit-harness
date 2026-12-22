<h1 align="center">Sanskrit Harness</h1>

<p align="center"><b>Reasoning for AI, built like Sanskrit grammar.</b><br>The model works in ten explicit steps. Code scores the options and picks the winner.</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-B4501E" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/Node-22%2B-1B1A17" alt="Node 22 or later">
  <img src="https://img.shields.io/badge/dependencies-0-6B675E" alt="No dependencies">
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.svg">
    <img src="assets/hero-light.svg" alt="Left, Sanskrit grammar: giri plus īśa. The special rule beats the general rule and gives girīśa. Right, a question for AI: rewrite, refactor or leave it. Four scored options, and refactor step by step wins." width="860">
  </picture>
</p>

## The idea

Around 2,400 years ago, Pāṇini described the Sanskrit language in almost 4,000 short rules. When two rules collide, other rules decide which one applies. It works a lot like a program, long before computers.

AI writes fluent answers, but you rarely see which facts it used, what it assumed, or why one option won. This harness borrows Pāṇini's discipline: small explicit parts, rules about rules, and a result you can trace.

## Install

As a skill for Claude Code:

```sh
npx skills add terencela/sanskrit-harness --skill sanskrit
```

Then type `/sanskrit` and your decision. Or run it straight from the terminal, with your Claude Code login and no extra key:

```sh
npx -y github:terencela/sanskrit-harness "Rewrite our web shop from scratch, refactor it, or leave it? Two outages a year, releases take a day, four engineers."
```

## Ten steps

<p align="center">
  <img src="assets/method.jpg" alt="The ten steps as a lotus: goal, facts and assumptions, structure, unknowns, options, decision rule, tests, choice and confidence, what would change it, final answer. The example compares train, bus, flight and car." width="720">
</p>

| | Step | Who does it |
|---|---|---|
| 1 | State the goal | Model |
| 2 | Separate facts from assumptions | Model, checked by code |
| 3 | Map actors, constraints, causes and dependencies | Model |
| 4 | List what is unknown | Model |
| 5 | Build at least three options | Model, checked by code |
| 6 | Fix the criteria and weights | Model, normalised by code |
| 7 | Look for contradictions and failure cases | Model |
| 8 | Score, rank and choose | **Code** |
| 9 | Show what would change the result | Model, and code moves every weight by half |
| 10 | Give a short answer | Model. Code warns if it names another winner |

## A real run

Asked: rewrite, refactor or leave a web shop with two outages a year, day-long releases, four engineers, and at most four weeks without new features.

| Option | Score |
|---|---:|
| **Refactor step by step** | **0.81** |
| Fix only the outages and releases | 0.79 |
| Leave it as is | 0.58 |
| Rewrite from scratch | 0.30 |

The first two are close, so confidence drops to 0.62. The harness also says what would flip it: if the code itself turns out to be fine, the small fix wins. [Read the full run](examples/rewrite.md).

## What it borrows from Pāṇini

| In the grammar | In the harness |
|---|---|
| A special rule blocks the general one | Exceptions block defaults in the [rule engine](src/rules.js) |
| A condition carries on into the rules below it | Conditions stay in force until the text lifts them |
| Each form can be derived step by step | Each choice comes with its facts, weights and scores |
| Short, exact rules | A small typed record that code can check |

And yes, it runs real Sanskrit. Four of Pāṇini's vowel rules are in the engine, with a trace of which rule blocked which:

```sh
npx -y github:terencela/sanskrit-harness --auto --json "sandhi: giri + īśa"
```

The answer is `girīśa`: rule 6.1.101 blocks rule 6.1.77. [How it works](docs/sandhi.md).

## Use cases

**Decisions.** Build or buy, hire or wait, which offer to take. This is `/sanskrit`.

**Contracts and policies.** `/panini` finds which clause wins when page 2, page 9 and the addendum disagree. It also says when clauses clash, when nothing is stated, and when your question starts from a wrong number. Try it on the [sample lease](examples/lease.md).

```sh
npx skills add terencela/sanskrit-harness --skill panini
```

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/contract-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/contract-light.svg">
    <img src="assets/contract-light.svg" alt="A lease with three clauses about notice. The general rule says 3 months, the special rule 1 month, an addendum changes that to 2 months. Answer: 2 months." width="720">
  </picture>
</p>

**Rosters, schedules and budgets.** `--solve` turns the problem into rules twice, independently. Code then tries every combination.

```sh
npx -y github:terencela/sanskrit-harness --solve "Three jobs take 2, 3 and 4 hours. Ann and Bo have 5 hours each. Ann costs 30 an hour, Bo 20. What is the lowest total cost?"
```

**On your own machine.** With [Ollama](https://ollama.com), small local models can check each other. From a clone of this repo:

```sh
npm run mini -- "Your question"       # one model answers, then reviews itself
npm run council -- "Your question"    # four roles: architect, skeptic, pragmatist, critic
```

## Under the hood

```mermaid
flowchart LR
    Q[Your question] --> R[Typed record<br/>facts, options, weights]
    R --> C{Code checks}
    C -->|errors| R
    C -->|ok| S[Score and rank]
    S --> W[Move every weight<br/>by half]
    W --> A[Answer, confidence,<br/>what would change it]
```

Plain JavaScript, no dependencies. Models: Claude through Claude Code or the API, and local models through Ollama.

Benchmarks, raw results and the comparison with plain Claude Code are in [bench](bench/README.md). Older experiments are in the [lab notes](bench/lab/README.md).

## Contributing

Know Sanskrit grammar? More rules are welcome, with a source and an example. Found a decision it gets wrong? Open an issue with the question and the answer you expected.

```sh
npm test
```

## Who built this

[Terence La](https://terencela.com). I build AI products and speak about them. If you want AI in your company to show its reasons, [write to me](https://terencela.com).

MIT licensed. See [LICENSE](LICENSE).
