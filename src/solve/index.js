import { irSchema } from "./schema.js";
import { solve } from "./solver.js";
import { compileExpr } from "./expr.js";

export const LANGUAGE = `You translate a problem into a small formal language. An exact solver then computes the answer, so do not solve it yourself.
Record fields:
- expressible: false only if the question cannot be reduced to one number computed from finite choices and rules.
- tables: number tables, used like functions with 1-based indexes: cost(2, 3) is row 2, column 3. A one-row table takes one index: hours(4).
- variables: the open choices, each with its finite list of allowed numbers. Use as few as possible. A yes/no choice is [0, 1]. No open choice means an empty list.
- derived: named intermediate values, defined in order, each may use earlier names.
- constraints: one entry per rule. text quotes the rule from the problem, expr is true when the rule holds.
- objective: min or max of an expression, or none.
- query: kind "value" returns expr at the optimum (or in every valid assignment), "count" returns the number of valid assignments, "possible" returns 1 or 0.
Expressions: numbers, names, + - * / %, == != < <= > >=, && || !, a -> b (if a then b), c ? x : y, min max abs floor ceil round sum(...) count(...) alldiff(...). True is 1 and false is 0. No arrays, loops or strings. Write sums out term by term.
Rules of reading:
- Governing scope: a condition stays in force for everything below it until the text itself lifts it.
- The specific rule beats the general one, an exception beats its rule, and an exception to the exception restores the rule. Encode only priorities the text states or implies this way.
- Encode every sentence that restricts or changes a value. Add nothing that the text does not say.`;

const PASS = [
  "Work through the text from first sentence to last.",
  "Start from what is asked, then collect every rule that can touch it. Finally read the text once more and check that every sentence is covered.",
];

// Which rules of one reading reject the solution of the other? Only possible when both use the same names.
export function crossCheck(ir, example) {
  if (!example || !ir.variables.every((v) => v.name in example)) return [];
  try {
    const tables = new Map(ir.tables.map((t) => [t.name, t.rows])), env = { ...example };
    for (const d of ir.derived) env[d.name] = compileExpr(d.expr, tables).run(env);
    return ir.constraints.filter((c) => !compileExpr(c.expr, tables).run(env)).map((c) => c.text);
  } catch { return []; }
}

const brief = (r) => ({ status: r.status, answer: r.answer, message: r.message, best: r.best, example: r.example });
const same = (a, b) => a.status === "solved" && b.status === "solved" && Math.abs(a.answer - b.answer) < 1e-6;

// Two independent readings are compiled and solved. Equal answers are accepted.
// Otherwise a fresh reader gets both readings plus the concrete disagreement, until two readings agree.
// call({system, user, schema}) => {data, usage}
export async function solveProblem(question, { call, maxRepairs = 3 }) {
  const usage = { calls: 0, cost: 0, tokens: 0 };
  const ask = async (user) => {
    const r = await call({ system: LANGUAGE, user, schema: irSchema });
    usage.calls++; usage.cost += r.usage?.cost ?? 0; usage.tokens += r.usage?.tokens ?? 0;
    return { ir: r.data, result: r.data.expressible ? solve(r.data) : { status: "not_expressible" } };
  };
  const readings = await Promise.all(PASS.map((p) => ask(`${p}\n\nProblem:\n${question}`)));
  const done = (verdict, pick) => ({ verdict, answer: pick?.result.answer ?? null, ir: pick?.ir ?? null, result: pick?.result ?? null, readings, usage });
  if (readings.every((r) => r.result.status === "not_expressible")) return done("not_expressible");
  if (same(readings[0].result, readings[1].result)) return done("agreed", readings[0]);
  for (let i = 0; i < maxRepairs; i++) {
    const [a, b] = readings.slice(-2);
    const next = await ask(`Problem:\n${question}\n\nTwo readings of this problem disagree or failed. Go through the problem sentence by sentence, find where they differ, decide from the text which one is right (both can be wrong), and return the correct full translation.

Reading A: ${JSON.stringify(a.ir)}
Solver on A: ${JSON.stringify(brief(a.result))}
Rules of B that A's solution breaks: ${JSON.stringify(crossCheck(b.ir, a.result.example))}

Reading B: ${JSON.stringify(b.ir)}
Solver on B: ${JSON.stringify(brief(b.result))}
Rules of A that B's solution breaks: ${JSON.stringify(crossCheck(a.ir, b.result.example))}`);
    const match = readings.some((r) => same(r.result, next.result));
    readings.push(next);
    if (match) return done("reconciled", next);
  }
  return done("unverified", readings.findLast((r) => r.result.status === "solved"));
}
