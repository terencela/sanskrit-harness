# Where the thinking comes from

Every method below is real, has a source, and does a job in the code. The order of the steps and the maths checks are our own.

| Method | What it means in the tradition | What the harness does with it | Code |
|---|---|---|---|
| Kāraka | Pāṇini's grammar looks at an action through six roles: the doer, the thing it is done to, the means, the person it is for, the point it moves away from, and the place or time | Names these six for your decision, so that people and losses you did not mention come up | [`roles`](../src/schema.js) |
| Utsarga and apavāda | A usual rule and its exception. A special rule blocks the general rule it clashes with. An exception can have an exception of its own | Writes down the usual advice, then looks for a fact of yours that breaks it. Code works out which rule stands. An exception without a fact is rejected | [`standing`](../src/engine.js) |
| Anuvṛtti | Something said in one rule carries on into the rules that follow | A limit you state once counts for every option. Code strikes out options that break it | [`struck`](../src/engine.js) |
| Pūrvapakṣa | In Sanskrit debates and commentaries, the other view is set out and answered on the way to one's own conclusion | Makes the best case for the option it would reject, and answers it | [`objection`](../src/schema.js) |

Simple Sanskrit sentences usually put the action at the end: "Rama the fruit eats." The order is free, because word endings show who does what. We use it as a picture for deciding last. It is not a method from the grammar.

## Sources

- Rules, exceptions, exceptions to exceptions, and carrying on: Paul Kiparsky, [On the Architecture of Pāṇini's Grammar](https://web.stanford.edu/~kiparsky/Papers/hyderabad.pdf), sections 1.2 to 1.4
- The six roles: Amba Kulkarni, [Pāṇinian Syntactico-Semantic Relation Labels](https://aclanthology.org/W19-7724.pdf)
- The other side first: [Pūrvapakṣa](https://en.wikipedia.org/wiki/Purva_paksha), which cites Tubb and Boose, Scholastic Sanskrit (2007)
- Word order: [Sanskrit for Beginners](https://www.learnsanskrit.org/static/pdf/guide.pdf)

How exactly Pāṇini settles clashes between rules is still debated. See Rishi Rajpopat, [In Pāṇini We Trust](https://www.repository.cam.ac.uk/items/50535a1c-f264-40bd-9198-08693d3ac325) (Cambridge, 2022).
