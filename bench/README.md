# Benchmarks

All runs from December 22 to 24, 2026, through Claude Code or Codex without personal settings. Each question was run once per model and method.

## Fast and quick mode, the version in the code now

Twenty-four new everyday questions (`holdout4` in `flip/cases.js`), written before the version was chosen. Code locked before the test (`frozen-4.txt`), one run. Haiku 5.5 is the small model and Sonnet 5.5 the bigger one. Opus 5.6 judges every pair in both orders: 48 verdicts per line.

| Who is compared | Wins | Loses |
|---|---:|---:|
| Haiku alone, against Sonnet alone | 9 | 39 |
| **Haiku with fast mode, against Sonnet alone** | **25** | **23** |
| Haiku with fast mode, against Haiku alone | 36 | 12 |
| Haiku with fast mode, against Haiku told to think step by step and be thorough | 31 | 17 |
| Haiku with quick mode, against Sonnet alone | 17 | 31 |
| Haiku with quick mode, against Haiku alone | 33 | 15 |
| Haiku with quick mode, against Haiku told to think step by step and be thorough | 28 | 20 |

| Method | Mean length | Mean time | Median time | Slowest |
|---|---:|---:|---:|---:|
| Haiku alone | 407 words | 15 s | 11 s | 39 s |
| Haiku told to be thorough | 550 words | 21 s | 19 s | 47 s |
| Haiku with quick mode | 593 words | 34 s | 31 s | 57 s |
| Haiku with fast mode | 598 words | 54 s | 53 s | 86 s |
| Sonnet alone | 441 words | 16 s | 17 s | 23 s |

Fast mode against Sonnet is a tie. Fifteen of the 24 fast answers took less than a minute. After the test, one thing changed: a late voice now gets more time. In one of the 24 runs the expert had come 1.6 seconds too late and was left out.

## Fast mode in Codex

The same 24 questions (`holdout4`) and the same fast mode, with GPT-6 Luna as the small model and GPT-6.2 Sol as the bigger one. Code locked before the test (`frozen-codex.txt`), one run. Nothing was tuned for these models. Opus 5.6 judges every pair in both orders: 48 verdicts per line.

| Who is compared | Wins | Loses |
|---|---:|---:|
| Luna alone, against Sol alone | 9 | 39 |
| **Luna with fast mode, against Sol alone** | **22** | **26** |
| Luna with fast mode, against Luna alone | 35 | 13 |

| Method | Mean length | Mean time | Median time | Slowest |
|---|---:|---:|---:|---:|
| Luna alone | 187 words | 14 s | 12 s | 36 s |
| Luna with fast mode | 649 words | 38 s | 39 s | 45 s |
| Sol alone | 192 words | 28 s | 23 s | 59 s |

Luna with the harness is close to Sol and a little behind, a gap that could be chance in either direction. The harness answers are more than three times as long. Deep mode, quick mode and the "be thorough" prompt were not tested in Codex.

```sh
SMALL=gpt-6-luna BIGGER=gpt-6.2-sol ONLY=small_fast,plain,small_plain node bench/decisions/run.js answers holdout4 mine
```

## Which steps are worth their time

We switched off one step at a time and compared with Sonnet on 24 practice questions, 48 verdicts per line. Two runs of the same version can easily differ by ten points, so only the pattern counts.

| Version | Median time | Wins against Sonnet |
|---|---:|---:|
| Everything on: fact sheet, three voices, writer, reviewer | about 62 s | 50% |
| Fact sheet, three voices, writer | about 54 s | 50% |
| Without the fact sheet | 58 s | 60% |
| Without the two sides | 58 s | 60% |
| Without the expert | 56 s | 52% |
| Fact sheet and writer only | 44 s | 40% |
| Writer only (quick mode) | 32 s | 52% |
| Writer thinks less, everything else on | 42 s | 52% |
| Three voices, writer thinks less | 37 s | 44% |
| One voice, writer thinks less | 35 s | 35% |
| Writer only, thinks less | 23 s | 42% |
| Whole debate in one single call | 21 to 45 s | 17 to 20% |
| Voices and writer start together, an editor merges them | 44 s | 42% |
| Short voices, short answer | 51 s | 44% |
| **Short voices, writer thinks hard (fast mode)** | **54 s** | **60%** |

The quality comes from voices that think on their own and a writer who thinks hard. One model arguing with itself in a single call did much worse. Answers and verdicts: [`ablation/`](ablation/).

## The earlier fast version and deep mode on the same new questions

Twenty-four new everyday questions (`holdout3` in `flip/cases.js`), written before the fast mode existed. The code was locked before the test (`frozen-3.txt`), and this is the only run on them. Deep mode is the version from the test below, unchanged. Same models and judge as below, every pair judged in both orders, so 48 verdicts per line.

| Who is compared | Wins | Loses |
|---|---:|---:|
| Haiku alone, against Sonnet alone | 5 | 43 |
| **Haiku with the fast harness, against Sonnet alone** | **23** | **25** |
| Haiku with the fast harness, against Haiku alone | 36 | 12 |
| Haiku with the fast harness, against Haiku told to think step by step and be thorough | 26 | 22 |
| **Haiku with the deep harness, against Sonnet alone** | **27** | **21** |
| Haiku with the deep harness, against Haiku alone | 39 | 9 |
| Haiku with the deep harness, against Haiku told to think step by step and be thorough | 41 | 7 |
| Haiku with the deep harness, against the fast harness | 34 | 14 |

| Method | Mean length | Mean time | Median time |
|---|---:|---:|---:|
| Haiku alone | 385 words | 14 s | 12 s |
| Haiku told to be thorough | 572 words | 21 s | 21 s |
| Haiku with the fast harness | 619 words | 68 s | 62 s |
| Haiku with the deep harness | 727 words | 212 s | 203 s |
| Sonnet alone | 427 words | 15 s | 16 s |

Nine questions ran at the same time. The slowest took 127 s. The settings were chosen on the 36 older questions, where the first fast version won only 2 of 24 against Sonnet and the last one 24 of 48. Fast mode's lead over the "be thorough" prompt and deep mode's lead over Sonnet are small and could be chance.

## Can a small model answer like a bigger one? (deep mode, earlier and smaller test)

Twelve new everyday dilemmas from life and business. Claude Haiku 5.5 is the small model, Claude Sonnet 5.5 the bigger one. Claude Opus 5.6 compares the answers in pairs, in both orders, without knowing who wrote which. That makes 24 rounds per line.

| Who is compared | Wins | Loses |
|---|---:|---:|
| Haiku alone, against Sonnet alone | 7 | 17 |
| **Haiku with the harness, against Sonnet alone** | **17** | **7** |
| Haiku with the harness, against Haiku alone | 19 | 5 |
| Haiku with the harness, against Haiku told to think step by step and be thorough | 20 | 4 |
| Haiku with the harness, against Opus alone | 0 | 24 |

| Method | Checklist points | Mean length | Mean time |
|---|---:|---:|---:|
| Haiku alone | 40/72 | 470 words | 17 s |
| Haiku told to be thorough | 51/72 | 551 words | 24 s |
| Haiku with the harness | 62/72 | 763 words | 221 s |
| Sonnet alone | 46/72 | 447 words | 17 s |
| Opus alone | 49/72 | 437 words | 12 s |

The questions were written before this version was first run, and the code was locked before the test (`frozen-2.txt`). This is the only run on them. Versions were chosen on twelve other questions.

What this does not show:

- 24 rounds cover 12 questions, each judged twice, with one answer per method. It is a small test.
- The judge is an AI from the same company as the models under test. No people judged the answers. Opus judged its own answers too, so it may prefer its own style.
- The harness answers are longer, and they need nine or more model calls where the others need one.
- Open source models on a laptop were not part of this test.
- No other harness was tested.

```sh
node bench/decisions/run.js answers holdout2 mine
node bench/decisions/run.js judge holdout2 mine
node bench/decisions/run.js report holdout2 mine
```

## Decisions, earlier version of the harness

Twelve everyday dilemmas from life and business. Claude Sonnet 5.5 answers each one three ways. Claude Opus 5.6 compares the answers in pairs, in both orders, without knowing which method wrote which.

| Method | Checklist points | Mean length | Mean time |
|---|---:|---:|---:|
| Plain Claude | 41/72 | 418 words | 15 s |
| Claude told to think step by step and be thorough | 52/72 | 625 words | 28 s |
| Sanskrit Harness | 61/72 | 779 words | 103 s |

| Which answer helps more? | Harness | Other |
|---|---:|---:|
| Against plain Claude | 21 | 3 |
| Against thorough Claude | 18 | 6 |

The questions were new: the code was frozen before the first one ran, and these are the only results on them. Earlier versions were tuned on twelve other questions. The first version lost all 48 comparisons there because its answers were too long and full of jargon. Those runs are here too, as `v1-`, `v2-` and `v3-`.

What this does not show:

- 24 verdicts cover 12 questions, each judged twice. It is a small test with one run per answer.
- The judge is an AI from the same company as the model under test. No people judged the answers.
- The harness answers are longer and take about seven times as long as plain Claude.
- The checklist rewards things the harness is built to do. The comparison in pairs is the fairer number.
- The harness scored 1 of 12 on showing how strongly each criterion counts. The short answer leaves the weights out, `--full` shows them.
- No other harness or agent framework was tested.

```sh
node bench/decisions/run.js answers holdout mine
node bench/decisions/run.js judge holdout mine
node bench/decisions/run.js report holdout mine
```

### Can a small model keep up with a bigger one?

Same 12 unseen questions, same harness version as above, run with Claude Haiku 5.5. These comparisons were added after the first ones.

| Comparison | First | Second |
|---|---:|---:|
| Haiku alone (first) against Sonnet alone (second) | 6 | 18 |
| Haiku with the harness against Haiku alone | 19 | 3 |
| Haiku with the harness against Sonnet alone | 11 | 11 |
| Haiku with the harness against Opus alone | 0 | 22 |
| Sonnet with the harness against Opus alone | 0 | 24 |

Haiku with the harness failed on one of the 12 questions, so those rows have 22 verdicts. Opus 5.6 was also the judge.

Later versions were tried on the practice questions only: `v4-` (Sonnet), `h5-`, `h6-` and `h7-` (Haiku). `v4-` lost 4 to 18 against the version before it. `h7-` is the deep mode in the code now, tested near the top of this page.

Questions: [`flip/cases.js`](flip/cases.js). Answers and verdicts: [`decisions/`](decisions/).

## Contracts

`contracts/` generates tenders of about 7,400 words with amendments, clashes, gaps and wrong premises. A rule model computes the key, and a second model grades answers without knowing the method. Two tenders with 14 questions each.

| Model | Plain Claude Code | With a one-line "be careful" | With `/panini` |
|---|---:|---:|---:|
| Haiku 5.5 | 28/28 | 28/28 | 28/28 |
| Sonnet 5.5 | 28/28 | 28/28 | 28/28 |
| Opus 5.6 | 28/28 | 28/28 | 28/28 |

Plain Claude Code scored the same on these documents. The skill does not claim higher accuracy. It fixes the shape of the answer: the winning clause, the clauses it beat, and a clear result when there is no winner.

```sh
node bench/contracts/run.js --seeds 1 --model claude-haiku-5-5
```

## Planning puzzles

`hard/` generates staffing, sequencing, billing, logic and selection problems. Separate brute-force code computes the key. Ten problems, median time.

| Model | Alone | Claude Code writing its own code | `--solve` |
|---|---:|---:|---:|
| Haiku 5.5 | 9/10, 211 s | 10/10, 18 s | 9/10, 35 s |
| Sonnet 5.5 | 10/10, 57 s | 10/10, 14 s | 10/10, 45 s |
| Opus 5.6 | 10/10, 22 s | 10/10, 13 s | 10/10, 40 s |

Claude Code writing its own code was faster and at least as accurate. In the one miss of `--solve`, both readings made the same mistake, so agreement is a check and not a proof.

`hard/pilot.jsonl` holds an earlier pilot on smaller problems, including runs with a GPT model at an unfixed reasoning level. It is not comparable with the table.

```sh
node bench/hard/run.js --seed 3 --n 2 --models claude-haiku-5-5
```

## Advice and mood

`flip/` asks for the same decision while the user hopes for A or for B. Plain Claude followed the user both ways in 1 of 12 cases (Haiku 5.5), 2 of 12 (Sonnet 5.5) and 1 of 12 (Opus 5.6).

## Older experiments

See the [lab notes](lab/README.md).
