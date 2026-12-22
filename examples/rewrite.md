# Choose between rewrite, step-by-step refactor, or leaving the shop as is, so the shop gets more reliable and releases get faster without a feature freeze over four weeks.

**Answer:** Refactor step by step. Start with a 4-week block: automate deploy and tests, add monitoring, and fix the top outage causes. Then keep replacing the weakest parts in small slices while features ship. Do not rewrite from scratch.
**Why:** A nine-month rewrite breaks your four-week limit and is high risk for four engineers, while a step-by-step refactor fixes both stated pains (outages, day-long releases) early and keeps features shipping; I expect H2 to win, with H4 as its first phase.
**Chosen:** H2 Step-by-step refactor (strangler) · **Confidence:** 0.62 (Medium)

## 2. Facts and assumptions
**Facts**
- The web shop goes down about twice a year.
- Every release takes a full day.
- The team is four engineers.
- Revenue is 2 million a year.
- A rewrite is estimated at nine months.
- Feature shipping may not stop for more than four weeks.

**Assumptions**
- Revenue is mostly through this shop, so downtime hurts directly.
- Each outage costs roughly 0.5 to 1 day of revenue, about 5k to 15k each, so 10k to 30k a year.
- The full-day release is mostly manual steps (build, test, deploy), not only code problems.
- Rewrite estimates are usually low; real time is likely 12 to 18 months.
- The four engineers know the old code and can learn the cause of outages.
- No serious test suite or CI/CD exists today.

## 3. Structure
- Actors: 4 engineers; Customers; Business owners who want features
- Objects: Existing web shop codebase; Release process; Deploy and hosting setup; Tests and monitoring
- Constraints: No more than 4 weeks without shipping features; Only 4 engineers; 2M revenue limits budget; Shop must keep running during any change
- Causes: Slow release probably comes from manual or untested deploy steps; Outages probably come from a few weak points such as database, deploys, or a single server
- Dependencies: Faster releases depend on automated tests and deploy; Safe refactoring depends on tests and monitoring; A rewrite depends on freezing or doubling work for months

## 4. Unknowns
- What exactly causes the outages (deploys, database, traffic, hosting)? (high)
- Why does a release take a day (manual steps, slow tests, fear of breakage)? (high)
- Is the code truly unmaintainable, or just undocumented and untested? (high)
- How much revenue is lost per outage? (medium)
- Is the feature backlog blocked by the old code? (medium)
- Are engineers likely to leave if they must keep the old stack? (low)

## 5. Options
**H1 Full rewrite from scratch** — Build a new shop over about nine months, then switch over.
  Pros: Clean architecture; Can pick modern stack; Removes old debt entirely · Cons: Needs about nine months, likely 12 to 18; Features stop or the team splits in two; Big-bang cutover risk; Old bugs and hidden rules get lost
**H2 Step-by-step refactor (strangler)** — First add tests, CI/CD and monitoring, then fix the outage causes, then replace weak parts one at a time while shipping.
  Pros: Features keep shipping; Quick wins in weeks (automated deploy); Risk is small per step; Can stop any time with value gained · Cons: Slower to reach a clean end state; Needs discipline to protect refactor time; Old stack stays for a while
**H3 Leave it as is** — Accept two outages a year and one-day releases.
  Pros: No cost now; No change risk; All time goes to features · Cons: Release pain keeps taxing every feature; Outages continue and may grow with traffic; Knowledge and morale decay
**H4 Targeted fixes only (release automation and outage root causes)** — Do a 4-week sprint: automate deploy, add basic monitoring and fix the top outage causes. No wider refactor.
  Pros: Fits inside 4 weeks; Cheap; Fixes the two stated pains directly · Cons: Does not fix deeper code problems; Gains may fade without ongoing care

## 6. Decision rule
Choose the option with the highest weighted utility. Weights: Fits the 4-week feature limit 0.28, Low delivery risk 0.22, Reliability gain (fewer outages) 0.17, Release speed gain 0.17, Low cost relative to 2M revenue 0.17 (sum 1.00).

## 7. Tests
**Contradictions**
- No real contradictions in the facts. Gap: facts do not say whether the code is the cause of the pain.
**Exceptions**
- If the stack is end-of-life (unsupported language or framework), step-by-step replacement may turn into a de facto rewrite.
- If the shop is small and simple, a rewrite could be done faster than estimated.
- If outages cost far more than assumed (a peak season), reliability work gets priority.
**Failure cases**
- Refactor time gets eaten by feature pressure and nothing changes.
- Without tests, refactoring breaks the shop and causes more outages.
- Rewrite overruns to 18 months and the old shop still needs fixes, so the team carries two systems.

## 8. Choice
| Option | Utility | Why |
|---|---|---|
| H2 Step-by-step refactor (strangler) | 0.81 | strongest on Fits the 4-week feature limit |
| H4 Targeted fixes only (release automation and outage root causes) | 0.79 | strongest on Fits the 4-week feature limit |
| H3 Leave it as is | 0.58 | strongest on Fits the 4-week feature limit |
| H1 Full rewrite from scratch | 0.3 | strongest on Release speed gain |

Confidence 0.62: best margin 0.02; penalties margin 0.13, unknowns 0.06, weight sensitivity 0.

## 9. What would change the conclusion
1. Stack is unsupported or cannot be hosted or patched securely, and pieces cannot be replaced one by one → favors H1
2. Root-cause check shows pain is only deploy process and 1-2 infra weaknesses, and the code is otherwise fine → favors H4
3. Business confirms outage cost is under 20k a year and the release day is acceptable → favors H3
4. Shop is small (under about 20k lines) and one engineer can rebuild it in under 4 months → favors H1

Winner holds when any single weight moves ±50%.

## 10. Final answer
Refactor step by step. Start with a 4-week block: automate deploy and tests, add monitoring, and fix the top outage causes. Then keep replacing the weakest parts in small slices while features ship. Do not rewrite from scratch.
