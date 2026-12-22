<h1 align="center">Sanskrit Harness</h1>

<p align="center">A harness that wraps around a small AI, so it thinks like a smarter one.</p>

<h3 align="center">We made a small AI argue with itself, like scholars in ancient India did.<br>Then it beat a bigger AI.</h3>

<p align="center">A small AI is cheap, but it often says the first thing that comes to mind.<br>With our harness, it hears both sides, looks for the catch and checks its own answer before you get it.</p>

<p align="center"><b>A small AI normally loses to a bigger one. With our harness, it draws level in about a minute. Give it four minutes, and it wins 71% of the time.</b><br>We asked both the same everyday questions. Another AI picked the better answer without knowing who wrote it.</p>

<p align="center"><a href="#try-it"><b>Try it with one command</b></a> · <a href="#what-is-a-harness">How it works</a> · <a href="#why-sanskrit">Why Sanskrit</a> · <a href="#how-we-tested-it">The test</a></p>

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/win-rate-deep-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/win-rate-deep-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/win-rate-deep-dark.svg">
    <img src="assets/win-rate-deep-light.svg" alt="The small AI now beats the bigger one. Alone it wins 29 percent of the time, with our harness in deep mode 71 percent." width="860">
  </picture>
</p>

**It is still the same small AI, with no extra training. Only the way it thinks has changed.** You choose how long it may think:

| How often our answer was better than | Fast, about a minute | Deep, about four minutes |
|---|---|---|
| A bigger AI | **48%**, level with it | **71%** |
| The same small AI without the harness | **75%** | **79%** |
| The same small AI, told to "think step by step and be thorough" | **54%** | **83%** |

On the questions of the fast test, the small AI alone beat the bigger one only 10% of the time. [See how we tested it](#how-we-tested-it)

## Watch it argue with itself

While it works, you see every side speak up. This is from a real run with the small AI, slightly shortened. The question: a startup offers 20% more pay, but only has money for 14 months. Take the job, or stay?

```text
 13s  For the first choice
      Take the new job if the startup's runway and offer check out in writing.
 14s  For the second choice
      Stay for now: secure the promotion in writing, then decide.
 16s  The catch
      The startup's cash ends at 14 months, so the raise may stop while savings
      cover only six months.
 16s  Checked by code
      3 calculations, all correct
 47s  First draft
      Stay in your safe job for now, and treat the startup as a yes to revisit later.
 55s  Reviewer corrects 1 sentence
      Sound advice: stay for now. One savings sentence is misleading; fix it.
 55s  Done
```

[Read the full answer](examples/new-job-fast.md)

## One real question, before and after

A family rents out a flat for 1,500 a month. Now their mortgage costs 280 a month more. **How much should they raise the rent?** Here is one line from each answer in our test:

| The small AI alone | The same small AI with our harness, deep mode |
|---|---|
| "1,780 restores your position exactly." | "If you pay higher-rate tax, 1,780 still leaves you about 56 a month short." |

1,500 plus 280 is 1,780, so the quick answer looks right. But the family pays tax on the extra rent. The small AI alone mentions tax later, but leaves it out of its number. With the harness, it works the tax out and catches the gap.

[Read both answers in full](examples/rent-before-and-after.md)

## What is a harness?

Small AIs are cheap, and many run for free on your own laptop. But they often answer too fast and miss what matters. A harness fixes this: it is a program that wraps around an AI and guides it step by step. The AI stays the same, but it can't skip the hard parts anymore. Ours has five parts. Most of them come from the way Sanskrit scholars in ancient India worked through hard questions.

Here you see all five at work on one question. The orange words show which old method a part comes from:

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/how-it-works-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/how-it-works-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works-dark.svg">
    <img src="assets/how-it-works-light.svg" alt="How the harness works, with the job example. Hear all sides: take it, more pay; stay, it is safe. Sort the facts: they have cash for only 14 months. Find the exception: more pay is good, but for how long? Check it: 14 months of 20% extra is 2.8 months of pay. Decide last: not yet, ask about their money first." width="860">
  </picture>
</p>

## Why Sanskrit?

Sanskrit is an ancient language of India. You don't need to learn it. We use how its scholars **thought**.

About 2,400 years ago, a scholar named Pāṇini described the whole language in around 4,000 short rules. They work almost like a computer program: usual rules, exceptions, and clear ways to tell which one wins. Scholars who debated in Sanskrit had a habit too: take the other side seriously and answer it before you conclude.

A quick AI answer often lacks exactly that. It gives the usual advice, misses the exception and forgets the other side. So we turned the old methods into parts of the harness:

| What the scholars did | The part of the harness | What your AI does now |
|---|---|---|
| **Debate:** gave the other side its best argument first | Hear all sides | Writes one answer for each choice before it picks one: "Take the job" and "Stay" |
| **Grammar:** looked at everyone around an action, not only the one who acts | Sort the facts | Asks who is affected and what they could lose: you would give up a safe job |
| **Grammar:** let a special case beat the usual rule | Find the exception | Looks for the one fact that makes the usual advice wrong for you: the company only has money for 14 months |
| **Grammar:** said a limit once, and it counted for everything after | Check it | Drops every choice that breaks your limit, for example a city you said you can't move to |

Want the Sanskrit names, the sources and the code? [Read where the thinking comes from](docs/thinking.md).

## Try it

You need [Claude Code](https://claude.com/claude-code), an AI assistant that runs on your computer. Paste this into your terminal:

```sh
npx skills add terencela/sanskrit-harness --skill sanskrit
```

Then open Claude Code, type `/sanskrit` and write your question. The harness is free. It uses Haiku, the smallest Claude model, through your own Claude account.

## The same example, in full

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/fast-or-careful-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/fast-or-careful-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/fast-or-careful-dark.svg">
    <img src="assets/fast-or-careful-light.svg" alt="You ask: a new job pays 20% more, but the company only has money for 14 months. Should I take it? An answer that comes too fast: Yes, more money! With our harness: Not yet. In 14 months the company could be broke. Ask about their money first." width="860">
  </picture>
</p>

You have a safe job. A startup offers you **20% more pay**, but it only has enough money to keep going for **14 months**. Your boss promised you a promotion, but not in writing. You have savings for six months.

You ask: **"Should I take the new job?"** This is what the small AI answered with our harness, in short:

1. **Don't quit yet.** It's close, but staying looks slightly better. Take the new job only if the startup shows that it has enough money.
2. **The extra pay is smaller than it sounds.** 20% extra for 14 months adds up to about 3 months of your normal pay. If the startup then closes and you need 4 months to find a new job, you end up with less than if you had stayed.
3. **Do this next:** ask the startup how much cash it has and how much it spends each month. Ask your boss to write down the promotion, with the title, the date and the new pay.
4. **It had to guess something:** that the 14 months start on your first day there. It tells you so, and you can correct it.
5. **It could change its mind:** if the startup shows new money and promises you a few months of pay in case it lets you go, take the new job.

[Read the small AI's full answer](examples/new-job-small-ai.md) or [the answer of a bigger AI with the harness](examples/new-job.md)

## How it asks before it decides

While it sorts the facts and looks for the exception, the AI has to answer four questions. Only then may it decide:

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

## How we tested it

We asked a small AI and a bigger AI the same 12 everyday questions, such as "My mother fell twice this winter. Should she move in with us?" Then another AI read both answers, without knowing who wrote which, and picked the better one.

**In deep mode, the small AI gave the better answer in 71% of the comparisons.** Alone, it managed that in only 29%. We tested the fast mode later on 24 other new questions: it reached 48%, and the small AI alone 10%.

The small AI is Claude Haiku 5.5, the bigger one Claude Sonnet 5.5. To be fair, each pair of answers was judged twice, in a different order. The questions were new: we did not use them to build the harness.

- **Can't I just tell the small AI to think hard?** We tried that too. Deep mode gave the better answer in 83% of the comparisons, fast mode in 54%.
- **Which other AIs did you compare?** The full test also has the results against Claude Opus 5.6, a much larger AI.
- **How long does it take?** Usually about a minute, and you can watch it think. For big decisions, `--deep` takes about four minutes and thinks harder. The small AI alone answers in about 15 seconds.

[See every question, answer and verdict](bench/README.md)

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
npx -y github:terencela/sanskrit-harness "Your question"          # answer in about a minute, you watch it argue
npx -y github:terencela/sanskrit-harness --deep "Your question"   # thinks about four minutes, for big decisions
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
| Fast answer | Model drafts from all of it, a reviewer writes corrected sentences and code swaps them in. Only a wrong recommendation is rewritten ([fast.js](src/fast.js)) |
| Deep answer | Model drafts from the full ten steps, a second call reviews it, a third rewrites it ([brief.js](src/brief.js)) |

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
