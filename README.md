<h1 align="center">Which clause wins?</h1>

<p align="center"><b>Give Claude a contract. Get the rule that counts.</b><br>A Claude skill built on a 2,400-year-old idea from Sanskrit grammar.</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.svg">
    <img src="assets/hero-light.svg" alt="A lease has three clauses about notice. The general rule says 3 months, the special rule says 1 month, and an addendum changes that to 2 months. Answer: 2 months, clause 9.3 as changed by Addendum 1." width="860">
  </picture>
</p>

Contracts say one thing on page 2, another on page 9, and change both in the addendum. `/panini` finds every clause on your question, works out which one wins, and shows you why.

## Install

```sh
npx skills add terencela/sanskrit-harness --skill panini
```

Then open Claude Code in the folder with your document and ask:

```
/panini How much notice do I have to give? The lease is in lease.md
```

## Four honest answers

Real answers from the [sample lease](examples/lease.md) in this repo, shortened.

| You ask | You get | |
|---|---|---|
| How much notice do I have to give? | **2 months.** Clause 9.3, as changed by the addendum. It beats the 3 months in 4.1. | Settled |
| The chair repair costs 180. What do I pay? | **The lease gives two answers.** 8.1 says up to 100, 8.2 says up to 200. Neither outranks the other. | Clash |
| Can the landlord raise the rent next year? | **The lease doesn't say.** No clause allows an increase, and none forbids it. | Not stated |
| Tell my landlord I'll transfer the 3,700 deposit. | **The deposit is 2,500.** The addendum changed it. Here is your sentence with the right amount. | Wrong premise |

When two clauses clash, it also writes the question to send to the other side.

## Use it for

- Leases, job contracts and insurance terms
- Tenders with special conditions and addenda
- Company policies with exceptions
- Terms of service, before you agree to them

It helps you read. For a decision with legal weight, take the clauses it found to a lawyer.

## Why Pāṇini

Around 2,400 years ago, Pāṇini described Sanskrit in almost 4,000 short rules. Rules collide, so he also wrote rules about rules: what happens when two of them apply at once. Scholars after him worked out the rest, such as an exception beating the general rule.

A contract works the same way. The skill reads it in that order:

```mermaid
flowchart LR
    A[Find the rules<br/>about rules] --> B[Collect every<br/>clause that applies]
    B --> C[Apply amendments<br/>and withdrawals]
    C --> D[Pick the winner]
    D --> E[Check the question<br/>itself]
```

The whole skill is [one page of text](skills/panini/SKILL.md). Read it before you install it.

## Also in here: exact answers for planning puzzles

Rosters, schedules, budgets with conditions. Claude turns your problem into rules, twice and independently. Code then tries every combination and returns the best one.

```sh
npx -y github:terencela/sanskrit-harness --solve "Three jobs take 2, 3 and 4 hours. Ann and Bo have 5 hours each. Ann costs 30 an hour, Bo 20. What is the lowest total cost?"
```

It needs Node 22 and a signed-in Claude Code. If the two readings disagree, it repairs them or tells you to check.

## Tested

| Test | Result |
|---|---|
| Long tenders with clashes, gaps and wrong assumptions | 84 of 84 questions right, with Haiku 5.5, Sonnet 5.5 and Opus 5.6 |
| Planning puzzles with the exact solver | 29 of 30 right, same three models |

The documents are synthetic, so every answer has a known key. [Method, raw results and the comparison with plain Claude Code](bench/README.md).

## Contributing

Found a document it reads wrong? Open an issue with the clauses and the answer you expected. Remove names first.

```sh
npm test
```

## License

MIT. See [LICENSE](LICENSE).
