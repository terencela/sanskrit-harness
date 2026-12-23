<h1 align="center">Sanskrit Harness</h1>

<p align="center">A harness that wraps around a small AI, so it thinks like a smarter one.</p>

<h3 align="center">We made a small AI argue with itself, like scholars in ancient India did.<br>Then it beat a bigger AI.</h3>

<p align="center">A small AI is cheap, but it often says the first thing that comes to mind.<br>With our harness, it hears both sides, looks for the catch and checks its own answer before you get it.</p>

<p align="center"><b>The small AI is Claude Haiku. The bigger one is Claude Sonnet. Alone, Haiku beat Sonnet only 15% of the time. With our harness in fast mode, it draws level in under a minute. In deep mode, it thinks for about four minutes and wins 56% of the time.</b><br>We asked both the same everyday questions. Another AI picked the better answer without knowing who wrote it.</p>

<p align="center"><a href="#try-it"><b>Try it with one command</b></a> · <a href="#what-is-a-harness">How it works</a> · <a href="#why-sanskrit">Why Sanskrit</a> · <a href="#how-we-tested-it">The test</a></p>

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/fast-deep-sonnet-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/fast-deep-sonnet-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/fast-deep-sonnet-dark.svg">
    <img src="assets/fast-deep-sonnet-light.svg" alt="Haiku with our harness beats Sonnet. Haiku alone: 15 percent, Sonnet 85 percent. Haiku with our harness in fast mode, under a minute: 52 percent, Sonnet 48 percent. Haiku with our harness in deep mode, about four minutes: 56 percent, Sonnet 44 percent." width="860">
  </picture>
</p>

**The harness has two modes, and you choose.** Fast mode is for everyday questions: three voices argue, then one writer decides. Deep mode is for big decisions: it goes through all ten steps and reviews its own answer, so it takes longer.

**It is still the same small AI, with no extra training. Only the way it thinks has changed.** So we also let Haiku with the harness compete against plain Haiku:

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/fast-deep-haiku-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/fast-deep-haiku-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/fast-deep-haiku-dark.svg">
    <img src="assets/fast-deep-haiku-light.svg" alt="Haiku with our harness also beats Haiku without it. Against Haiku alone: 75 percent in fast mode, 81 percent in deep mode. Against Haiku told to think hard: 65 percent in fast mode, 85 percent in deep mode." width="860">
  </picture>
</p>

Here are all the results in one table:

| How often Haiku with our harness gave the better answer | Fast, usually under a minute | Deep, about four minutes |
|---|---|---|
| Against Sonnet, a bigger AI | **52%**, level with it | **56%** |
| Against Haiku alone | **75%** | **81%** |
| Against Haiku, told to "think step by step and be thorough" | **65%** | **85%** |

In a hurry? Quick mode skips the voices and answers in about half a minute. It still beat Haiku alone 69% of the time. [See how we tested it](#how-we-tested-it)

## Does it work in Codex too?

Yes. Codex has its own small AI, GPT-6 Luna. We let it compete against the bigger GPT-6.2 Sol, with the same questions:

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/codex-luna-sol-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/codex-luna-sol-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/codex-luna-sol-dark.svg">
    <img src="assets/codex-luna-sol-light.svg" alt="In Codex, Luna almost catches up with Sol. Luna alone: 19 percent, Sol 81 percent. Luna with our harness in fast mode: 46 percent, Sol 54 percent. Luna with our harness: 73 percent, Luna alone 27 percent." width="860">
  </picture>
</p>

**With our harness, Luna went from 19% to 46% against the bigger AI.** Every answer took less than a minute.

## Watch it argue with itself

While it works, you see every side speak up. This is from a real run with the small AI, slightly shortened. The question: our kids of 8 and 10 want a dog. We both work full time, and nobody is home from 8 to 5. The kids promise to do all the walks. Should we get one?

```text
  7s  For the first choice
      Yes, if an adult dog gets reliable midday care;
      not on the kids' promises.
  7s  For the second choice
      Yes, if you arrange midday care and holiday cover;
      kids shouldn't be the plan.
 15s  Expert
      Not yet: the weekday hours and kids' promises don't cover a dog.
 15s  The catch
      The kids are at school during the 8-to-5 gap,
      so their walking promise cannot cover the day.
 15s  All sides heard
      Now it weighs them against each other.
 56s  Checked by code
      6 calculations, correct
 56s  Done
```

Both sides say yes only if someone looks after the dog at midday. So far, nobody can.

**The answer:** Not yet. Look after a dog for a few weeks first. Adopt one only when somebody can walk it at midday.

[Read the full answer](examples/dog.md)

## More real questions

The small AI answered all of these with our harness, each in about a minute:

| The question | The catch it found | Its answer |
|---|---|---|
| **Car:** Mine is worth 3,500, and the repair costs 2,400. Another one costs 9,000, and I have 6,000. Repair or buy? | Buying would use up nearly all your savings, even if you sell the old car. | Repair it, if a second mechanic says the rest of the car is fine. [Full answer](examples/car.md) |
| **Cafe:** A delivery app promises 40 more orders a week and keeps 30% of each. Should I join? | On Friday and Saturday evenings the kitchen is full. App orders would push out guests who bring in more. | Join, but switch the app off on those evenings. [Full answer](examples/cafe.md) |
| **Job:** A startup offers 20% more pay, but only has money for 14 months. Go or stay? | Six months of savings may not last if the startup closes. | Stay for now, and get your promotion in writing. [Full answer](examples/new-job-fast.md) |

## One real question, before and after

A family rents out a flat for 1,500 a month. Now their mortgage costs 280 a month more. **How much should they raise the rent?** Here is one line from each answer in our test:

| The small AI alone | The same small AI with our harness, deep mode |
|---|---|
| "1,780 restores your position exactly." | "If you pay higher-rate tax, 1,780 still leaves you about 56 a month short." |

1,500 plus 280 is 1,780, so the quick answer looks right. But the family pays tax on the extra rent. The small AI alone mentions tax later, but leaves it out of its number. With the harness, it works the tax out and catches the gap: if the family's tax rate is high, the higher rent does not fully pay the higher mortgage.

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
| **Grammar:** asked who does something, who gets it and who else is part of it | Sort the facts | Asks who is affected and what they could lose: you would give up a safe job |
| **Grammar:** let a special case beat the usual rule | Find the exception | Looks for the one fact that makes the usual advice wrong for you: the company only has money for 14 months |
| **Grammar:** stated a rule once, and it stayed true for the rules after it | Check it | Drops every choice that breaks your limit, for example a city you said you can't move to |

Want the Sanskrit names, the sources and the code? [Read where the thinking comes from](docs/thinking.md).

## Try it

It works in **Codex** and in **Claude Code**, two AI assistants that run on your computer. Sign in to one of them first, and install [Node](https://nodejs.org) 22 or newer. Then paste this into your terminal:

```sh
npx skills add terencela/sanskrit-harness --skill sanskrit
```

If it asks which assistant you use, pick yours. Then open your assistant and write your question:

| Your assistant | Type this | The small AI it uses |
|---|---|---|
| [Codex](https://openai.com/codex) | `$sanskrit Should we get a dog?` | GPT-6 Luna |
| [Claude Code](https://claude.com/claude-code) | `/sanskrit Should we get a dog?` | Claude Haiku 5.5 |

The harness is free and uses the account you already have. Codex asks for your OK before it starts. Say yes: the harness opens Codex several times, once for each voice.

## The job example, in full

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

Use it for any question where the quick answer could be wrong. In Codex, type `$` instead of `/`.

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

## Which steps we switched off

More steps do not always make a better answer. So we switched them off one by one and compared the answers. Two steps took time without making the answers better. Fast mode now skips them:

<p align="center">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="assets/steps-on-off-phone-dark.svg">
    <source media="(max-width: 600px)" srcset="assets/steps-on-off-phone-light.svg">
    <source media="(prefers-color-scheme: dark)" srcset="assets/steps-on-off-dark.svg">
    <img src="assets/steps-on-off-light.svg" alt="Two steps did not help, so we switched them off in fast mode: writing a fact sheet, and a second read by a reviewer. Three steps stay on: three voices argue, one writer thinks hard, code checks the sums. The usual time went from 62 to 53 seconds." width="860">
  </picture>
</p>

Deep mode still uses all of them. [See every step we tested](bench/README.md#which-steps-are-worth-their-time)

## How we tested it

We asked a small AI and a bigger AI the same everyday questions, 24 for each mode, such as "My sister wants to borrow 7,000 for a food truck. Should I lend it to her?" Then another AI read both answers, without knowing who wrote which, and picked the better one.

**Alone, the small AI gave the better answer in only 15% of the comparisons. With the harness it reached 52% in fast mode and 56% in deep mode.** In a smaller, earlier test with 12 other questions, deep mode reached 71%, and the small AI alone 29%.

The small AI is Claude Haiku 5.5, the bigger one Claude Sonnet 5.5. To be fair, each pair of answers was judged twice, in a different order. The questions were new: we did not use them to build the harness.

- **Can't I just tell the small AI to think hard?** We tried that too. Deep mode gave the better answer in 85% of the comparisons, fast mode in 65%.
- **Is every step needed?** We switched off one step at a time and measured what happened. Two steps did not help, so fast mode skips them. [See which ones](#which-steps-we-switched-off)
- **And in Codex?** Same 24 questions, with GPT-6 Luna as the small AI and GPT-6.2 Sol as the bigger one. Claude Opus judged again. We tested fast mode there. [See the numbers](bench/README.md#fast-mode-in-codex)
- **Which other AIs did you compare?** The full test also has the results against Claude Opus 5.6, a much larger AI.
- **How long does it take?** Usually a bit under a minute, and you can watch it think. `--quick` takes about half a minute. For big decisions, `--deep` takes about four minutes and thinks harder. The small AI alone answers in about 15 seconds.

[See every question, answer and verdict](bench/README.md)

## The ten steps in full

The four questions under "How it asks before it decides" are the short version of ten steps. The picture shows all ten, with a simple example: what is the best way to travel from City A to City B?

<p align="center">
  <img src="assets/method.jpg" alt="The ten steps drawn as a lotus: goal, facts and assumptions, structure, unknowns, options, decision rule, tests, choice, what would change it, final answer." width="720">
</p>

<details>
<summary><b>For developers: commands, code and local models</b></summary>

### Run it from the terminal

Needs Node 22 and a signed-in Codex or Claude Code. No extra key, no dependencies. It picks the login by itself, and `--backend codex` or `--backend claude` decides it.

```sh
npx -y github:terencela/sanskrit-harness "Your question"          # answer in under a minute, you watch it argue
npx -y github:terencela/sanskrit-harness --quick "Your question"  # about half a minute, without the voices
npx -y github:terencela/sanskrit-harness --deep "Your question"   # thinks about four minutes, for big decisions
npx -y github:terencela/sanskrit-harness --full "Your question"   # all ten steps with scores
npx -y github:terencela/sanskrit-harness --model claude-sonnet-5-5 "Your question"   # the same with a bigger model
npx -y github:terencela/sanskrit-harness --backend codex "Your question"   # with Codex and GPT-6 Luna
npx -y github:terencela/sanskrit-harness --solve "Three jobs take 2, 3 and 4 hours. Ann and Bo have 5 hours each. Ann costs 30 an hour, Bo 20. What is the lowest total cost?"
```

### Who does what

Fast mode uses the three views and the fast answer. Deep mode uses all the other rows, and the three views too.

| Step | Who |
|---|---|
| Goal, facts, assumptions, unknowns, options, tests | Model, into a [strict record](src/schema.js) |
| Calculations | Model writes them, [code](src/engine.js) recomputes each one and sends mistakes back |
| Usual rules and exceptions | Model writes them, code works out which rule stands and rejects an exception without a fact |
| Limits you state | Code strikes out every option that breaks one |
| Weights and scores | Model proposes, code normalises, ranks and picks the winner |
| Stability | Code moves every weight by half and reports what flips |
| Three views | Model writes them on their own, at the same time |
| Fast answer | Model writes it from the three views, code recomputes the sums and sends wrong ones back ([fast.js](src/fast.js)) |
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
