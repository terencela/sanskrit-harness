import test from "node:test";
import assert from "node:assert/strict";
import { compileExpr } from "../src/solve/expr.js";
import { solve } from "../src/solve/solver.js";
import { solveProblem } from "../src/solve/index.js";
const ev = (s, e = {}) => compileExpr(s).run(e);
const ir = (o) => ({ expressible: true, tables: [], variables: [], derived: [], constraints: [], objective: { sense: "none", expr: "" }, query: { kind: "value", expr: "0" }, ...o });
const v = (name, values) => ({ name, values });

test("expressions: precedence, logic, functions", () => {
  assert.equal(ev("1 + 2 * 3 - 8 / 4"), 5);
  assert.equal(ev("-a + 5", { a: 2 }), 3);
  assert.equal(ev("(a == 1 && !(b > 2)) ? 10 : 20", { a: 1, b: 2 }), 10);
  assert.equal(ev("a -> b", { a: 0, b: 0 }), 1);
  assert.equal(ev("a -> b", { a: 1, b: 0 }), 0);
  assert.equal(ev("count(a, b, 1) + max(1, 7) + alldiff(1, 2, 2)", { a: 0, b: 3 }), 9);
});
test("expressions reject code, unknown functions and chained comparisons", () => {
  for (const s of ["process.exit(1)", "constructor(1)", "a[0]", "1 < a < 3", "1 +", "`x`"]) assert.throws(() => ev(s, { a: 2 }));
});
test("solver: optimum, count, ambiguity, infeasible", () => {
  const x = [v("a", [0, 1, 2, 3]), v("b", [0, 1, 2, 3])];
  assert.equal(solve(ir({ variables: x, constraints: [{ expr: "a + b <= 4" }, { expr: "alldiff(a, b)" }], objective: { sense: "max", expr: "3*a + b" }, query: { kind: "value", expr: "3*a + b" } })).answer, 10);
  assert.equal(solve(ir({ variables: x, constraints: [{ expr: "a < b" }], query: { kind: "count", expr: "" } })).answer, 6);
  assert.equal(solve(ir({ variables: x, constraints: [{ expr: "a < b" }], query: { kind: "value", expr: "a" } })).status, "ambiguous");
  assert.equal(solve(ir({ variables: x, constraints: [{ expr: "a > 5" }] })).status, "infeasible");
  assert.equal(solve(ir({ query: { kind: "value", expr: "zz" } })).status, "invalid");
});
test("solver: tables are 1-based and range checked", () => {
  const t = { tables: [{ name: "cost", rows: [[5, 6], [7, 8]] }] };
  assert.equal(solve(ir({ ...t, query: { kind: "value", expr: "cost(2, 1)" } })).answer, 7);
  assert.equal(solve(ir({ ...t, query: { kind: "value", expr: "cost(0, 1)" } })).status, "invalid");
});
test("two readings: agreement, reconciliation, honest failure", async () => {
  const q = (n) => ({ data: ir({ query: { kind: "value", expr: String(n) } }), usage: {} });
  const play = (seq) => { let i = 0; return solveProblem("p", { call: async () => q(seq[i++]) }); };
  assert.deepEqual((({ verdict, answer }) => ({ verdict, answer }))(await play([4, 4])), { verdict: "agreed", answer: 4 });
  const r = await play([4, 5, 5]); assert.equal(r.verdict, "reconciled"); assert.equal(r.answer, 5);
  assert.equal((await play([1, 2, 3, 4, 5])).verdict, "unverified");
});
