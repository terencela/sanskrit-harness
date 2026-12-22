# Benchmarks

All runs from December 22, 2026, through Claude Code without personal settings. Each question was run once per model and method.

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
