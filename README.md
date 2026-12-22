<h1 align="center">Sanskrit Harness</h1>

<p align="center"><b>Better reasoning for frontier AI.</b><br>Ask a hard question. Your AI checks the facts, does the maths and doubts itself before it answers.</p>

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/logic-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/logic-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/logic-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/logic-light.svg">
    <img src="assets/logic-light.svg" alt="The past tense of go. The usual rule says add ed, which gives goed. The exception beats the rule and gives went. The same logic for a decision about a new job: the usual rule says more pay, take it. The exception says the company has cash for only 14 months. Answer: stay for now and get your promotion in writing." width="860">
  </picture>
</p>

<p align="center"><b>The exception beats the rule.</b> You do this every time you say "went" and not "goed".<br>Sanskrit grammar worked this out 2,400 years ago. This harness makes AI do it too.</p>

## Try it

```sh
npx skills add terencela/sanskrit-harness --skill sanskrit
```

Open Claude Code, type `/sanskrit` and ask your question. It's free.

## What you get

> **Should I take a new job?** It pays 20% more. The startup has money for 14 months. My boss promised me a promotion, but not in writing.

| | |
|---|---|
| **The answer** | Staying is the default. Take the startup only if its money checks out. |
| **The surprise** | 20% more for 14 months is only 2.8 months of your pay. |
| **Your next step** | Ask your boss: "Can we write down the title, the date and the raise?" |
| **Its guess** | You have no children or big debts. Please check. |
| **What would change it** | The startup shows signed funding. |

Real answer, shortened. [Read all of it](examples/new-job.md).

## How it thinks

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/steps-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/steps-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/steps-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/steps-light.svg">
    <img src="assets/steps-light.svg" alt="Five steps: sort facts from guesses, compare at least three options, let code check every number, let a second reader hunt mistakes, then give a short answer with next steps." width="860">
  </picture>
</p>

A harness is a set of steps and checks around an AI. The AI stays the same. It just can't skip the hard parts.

## Does it help?

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/proof-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/proof-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/proof-dark.svg">
    <img src="assets/proof-light.svg" alt="Which answer helps more? The harness won 21 of 24 comparisons against Claude alone and 18 of 24 against Claude told to think step by step." width="860">
  </picture>
</p>

Same AI on both sides: Claude Sonnet 5.5. A stronger AI, Claude Opus 5.6, was the judge. The harness takes about two minutes, Claude alone about 15 seconds. Use it when the answer matters.

[See every question, answer and verdict](bench/README.md)

## Use cases

| | Ask it | Command |
|---|---|---|
| **Your life** | Repair the car or buy another one? | `/sanskrit` |
| **Your business** | Raise the price, or spend on ads? | `/sanskrit` |
| **Your team** | Hire someone, or buy the AI tool? | `/sanskrit` |
| **Contracts** | Page 2 says 3 months, page 9 says 1. Which one counts? | `/panini` |
| **Planning** | Who works when, at the lowest cost? | `--solve` |

`/panini` reads contracts with the same idea: the special rule beats the general one.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/contract-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/contract-light.svg">
    <img src="assets/contract-light.svg" alt="Three clauses in a lease about notice. The general rule says 3 months, the special rule 1 month, a later change makes it 2 months. The answer is 2 months." width="720">
  </picture>
</p>

```sh
npx skills add terencela/sanskrit-harness --skill panini
```

## Why Sanskrit?

Sanskrit is an ancient language of India. Around 2,400 years ago, a scholar named Pāṇini wrote down how it works in almost 4,000 short rules. Rules often clash, so he also wrote rules about rules: which one wins?

Good decisions need the same thing. "More money is better" is a rule. "They run out of cash next year" is the exception.

| Pāṇini's idea | What your AI does with it |
|---|---|
| The exception beats the rule | Looks for the fact that breaks the easy answer |
| Every result has a path | Shows which facts and numbers led to the answer |
| Rules can clash | Says so when it's a close call |

## The ten steps in full

<p align="center">
  <img src="assets/method.jpg" alt="The ten steps drawn as a lotus: goal, facts and assumptions, structure, unknowns, options, decision rule, tests, choice, what would change it, final answer." width="720">
</p>

<details>
<summary><b>For developers: commands, code and local models</b></summary>

### Run it from the terminal

Needs Node 22 and a signed-in Claude Code. No extra key, no dependencies.

```sh
npx -y github:terencela/sanskrit-harness "Your question"          # short answer, about two minutes
npx -y github:terencela/sanskrit-harness --full "Your question"   # all ten steps with scores
npx -y github:terencela/sanskrit-harness --solve "Three jobs take 2, 3 and 4 hours. Ann and Bo have 5 hours each. Ann costs 30 an hour, Bo 20. What is the lowest total cost?"
```

### Who does what

| Step | Who |
|---|---|
| Goal, facts, assumptions, unknowns, options, tests | Model, into a [strict record](src/schema.js) |
| Calculations | Model writes them, [code](src/engine.js) recomputes each one and sends mistakes back |
| Weights and scores | Model proposes, code normalises, ranks and picks the winner |
| Stability | Code moves every weight by half and reports what flips |
| Short answer | Model drafts, a second call reviews it, a third rewrites it ([brief.js](src/brief.js)) |

### It runs real Sanskrit too

```sh
npx -y github:terencela/sanskrit-harness --auto --json "sandhi: giri + īśa"
```

giri (mountain) and īśa (lord) join into girīśa, lord of the mountains. The special vowel rule 6.1.101 blocks the general rule 6.1.77. [All four rules](docs/sandhi.md).

### Local models

With [Ollama](https://ollama.com), from a clone of this repo:

```sh
npm run mini -- "Your question"       # one small model answers, then reviews itself
npm run council -- "Your question"    # architect, skeptic, pragmatist, critic
```

### Benchmarks

[All methods, raw results and limits](bench/README.md). Older experiments are in the [lab notes](bench/lab/README.md).

</details>

## Join in

Did it get a decision wrong? [Open an issue](https://github.com/terencela/sanskrit-harness/issues) with your question. Know Sanskrit grammar? More rules are welcome.

## Who built this

[Terence La](https://terencela.com). I build AI products and speak about them. Want this kind of thinking in your company? [Write to me](https://terencela.com).

Free and open source under the [MIT license](LICENSE).
