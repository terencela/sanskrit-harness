<h1 align="center">Sanskrit Harness</h1>

<h3 align="center">Makes small AI models think more like big ones.</h3>

<p align="center">Small AI models can run for free on your own laptop. But they often answer too fast and miss what matters.<br>A harness wraps around the AI and guides it. Ours makes it <b>look at everything first and decide last</b>.<br>Scholars who wrote in Sanskrit, an ancient language of India, worked like that: the other side first, then the conclusion.</p>

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/two-answers-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/two-answers-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/two-answers-dark.svg">
    <img src="assets/two-answers-light.svg" alt="You ask: a new job pays 20% more, but the company only has money for 14 months. Should I take it? An answer that comes too fast: Yes, more money! With our harness: Not yet. In 14 months the company could be broke. Ask about their money first." width="860">
  </picture>
</p>

## A real example

You have a safe job. A startup offers you **20% more pay**, but it only has enough money to keep going for **14 months**. Your boss says you will get a promotion, but has not put it in writing.

You ask: **"Should I take the new job?"** This is what the harness told us, in short:

1. **Stay for now.** Take the new job only if the startup can show that it has enough money.
2. **The extra pay is smaller than it sounds.** 20% extra, 14 months long, adds up to about 3 months of your normal pay (14 × 0.2 = 2.8). After that, the startup may have no money left to pay you.
3. **Do this next:** ask your boss, "Can we write down the title, the date and the raise?" Then you know if the promotion is real.
4. **It had to guess something:** you did not say if anyone depends on your income. It guessed no, and it tells you so. If that is wrong, you can correct it.
5. **It could change its mind:** if the startup proves it has new money and your boss still won't write anything down, take the new job.

[Read the full answer](examples/new-job.md)

## Try it

You need [Claude Code](https://claude.com/claude-code), an AI assistant that runs on your computer. Paste this into your terminal:

```sh
npx skills add terencela/sanskrit-harness --skill sanskrit
```

Then open Claude Code, type `/sanskrit` and write your question. The harness is free. It uses Haiku, the smallest Claude model, through your own Claude account.

## How it thinks

Most people blurt out an answer first and look for reasons later. AI can do the same. The harness first lets the AI write three separate answers: one as an expert, one for the first choice and one for the second. Then it has to ask four questions before it may decide:

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/four-questions-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/four-questions-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/four-questions-dark.svg">
    <img src="assets/four-questions-light.svg" alt="Four questions first, then the decision. Who is involved and what could they lose? What do we know and what do we guess? Does a fact break the usual advice? What would the other side say? Only then: decide." width="860">
  </picture>
</p>

With the new job, that looks like this:

1. **Who?** You, your boss, the startup. You would leave a safe job behind.
2. **What?** You know the pay is 20% higher. You only guess that the startup will find more money.
3. **But?** The usual advice is "take the better pay". One fact breaks it: they have cash for only 14 months.
4. **Really?** The other side says: "You could miss a great chance." So ask the startup about its money before you say no.
5. **Decide.** Not yet. Check their money first.

A program also checks the maths, and a second look hunts for mistakes before you see the answer.

## Does it help?

Yes. We asked a small AI and a bigger AI the same 12 everyday questions, such as "Should I repair my old car or buy another one?" Then another AI read both answers, without knowing who wrote which, and picked the better one.

Alone, the small AI mostly lost. **With our harness it was as good as the bigger one:**

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/small-vs-bigger-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/small-vs-bigger-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/small-vs-bigger-dark.svg">
    <img src="assets/small-vs-bigger-light.svg" alt="A small AI against a bigger one. Alone, the small AI wins 6 rounds and the bigger one 18. With our harness it is 11 to 11." width="860">
  </picture>
</p>

The small AI is Claude Haiku 5.5, the bigger one Claude Sonnet 5.5. Every pair of answers was judged twice. The harness failed on one of the 12 questions, so its row has 22 rounds and not 24. The biggest model, Claude Opus 5.6, still beat the small one every time. These numbers are from the version before this one. The test of the new version is running.

It takes longer: a few minutes, and about 15 seconds without the harness. Use it when the answer matters.

[See every question, answer and verdict](bench/README.md)

## Use cases

Use it for any question where the quick answer could be wrong.

| | A question you could ask | Type this |
|---|---|---|
| **Your life** | My car needs an expensive repair. Should I fix it or buy another one? | `/sanskrit` |
| **Your business** | We want to earn more. Should we raise our prices or pay for ads? | `/sanskrit` |
| **Your team** | We have too much work. Should we hire someone or buy an AI tool? | `/sanskrit` |
| **Contracts** | Page 2 says I must give 3 months' notice. Page 9 says 1 month. Which one counts? | `/panini` |
| **Planning** | Three jobs, two workers. Who does what, so that it costs the least? | `--solve`, see "For developers" below |

`/panini` is a second tool for contracts. Here is an example: you want to move out of your flat, and your lease says three different things about notice.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/contract-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/contract-light.svg">
    <img src="assets/contract-light.svg" alt="Three clauses in a lease about notice. The general rule says 3 months, the special rule 1 month, a later change makes it 2 months. The answer is 2 months." width="720">
  </picture>
</p>

The special rule beats the general one, and a later change updates it. So the answer is 2 months. To add this tool:

```sh
npx skills add terencela/sanskrit-harness --skill panini
```

## Why Sanskrit?

Sanskrit is an ancient language of India. For more than 2,000 years, scholars used it to write down exact rules and to argue about hard questions. They left behind clear ways to think. We built four of them into the harness:

| The old way to think | What your AI does now |
|---|---|
| Look at everyone around an action, not only the one who acts | Asks who is involved and what they could lose |
| Say a limit once, and it counts for everything that follows | Drops every choice that breaks your limit, such as "I can't move away" |
| A special case beats the usual rule | Looks for the one fact that makes the usual advice wrong for you |
| Give the other side its best argument before you conclude | Argues against its own answer first |

Want the Sanskrit names, the sources and the code? [Read where the thinking comes from](docs/thinking.md).

## The ten steps in full

The four questions are the short version of ten steps. The picture shows all ten, with a simple example: what is the best way to travel from City A to City B?

<p align="center">
  <img src="assets/method.jpg" alt="The ten steps drawn as a lotus: goal, facts and assumptions, structure, unknowns, options, decision rule, tests, choice, what would change it, final answer." width="720">
</p>

<details>
<summary><b>For developers: commands, code and local models</b></summary>

### Run it from the terminal

Needs Node 22 and a signed-in Claude Code. No extra key, no dependencies.

```sh
npx -y github:terencela/sanskrit-harness "Your question"          # short answer from the small model, three to four minutes
npx -y github:terencela/sanskrit-harness --full "Your question"   # all ten steps with scores
npx -y github:terencela/sanskrit-harness --model claude-sonnet-5-5 "Your question"   # the same with a bigger model
npx -y github:terencela/sanskrit-harness --solve "Three jobs take 2, 3 and 4 hours. Ann and Bo have 5 hours each. Ann costs 30 an hour, Bo 20. What is the lowest total cost?"
```

### Who does what

| Step | Who |
|---|---|
| Goal, facts, assumptions, unknowns, options, tests | Model, into a [strict record](src/schema.js) |
| Calculations | Model writes them, [code](src/engine.js) recomputes each one and sends mistakes back |
| Usual rules and exceptions | Model writes them, code works out which rule stands and rejects an exception without a fact |
| Limits you state | Code strikes out every option that breaks one |
| Weights and scores | Model proposes, code normalises, ranks and picks the winner |
| Stability | Code moves every weight by half and reports what flips |
| Three views | Model writes them on their own, at the same time |
| Short answer | Model drafts from all of it, a second call reviews it, a third rewrites it ([brief.js](src/brief.js)) |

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
