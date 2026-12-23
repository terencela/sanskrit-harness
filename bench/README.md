# Benchmarks

All runs from December 22, 2026, through Claude Code without personal settings. Each question was run once per model and method.

## The main test: fast and deep mode on the same new questions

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
