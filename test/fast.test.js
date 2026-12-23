import test from "node:test";
import assert from "node:assert/strict";
import { applyFixes, fast, gather, repair, wrongSums } from "../src/fast.js";
import { run } from "../src/engine.js";
const sheet = (x = {}) => ({
  facts: ["20% more pay", "money for 14 months"], assumptions: ["a"], left_behind: "a safe job", usual_advice: "Take more pay.", catch_fact: 2, catch: "The company may be gone in 14 months.",
  key_numbers: [{ meaning: "extra pay in months", expression: "14 * 0.2", value: 2.8 }],
  rules: [{ id: "R1", says: "Take more pay", favors: ["H1"], exception_to: "", because_fact: 0 }, { id: "R2", says: "Not if the money runs out", favors: ["H2"], exception_to: "R1", because_fact: 2 }],
  conditions: [], criteria: [{ name: "pay", weight: 1 }, { name: "safety", weight: 2 }],
  options: [{ id: "H1", name: "Take it", summary: "", scores: [1, 0.2] }, { id: "H2", name: "Stay", summary: "", scores: [0.4, 0.9] }, { id: "H3", name: "Ask first", summary: "", scores: [0.5] }],
  unknowns: [], flip_conditions: [{ information: "new funding", would_favor: "H1" }], ...x,
});
const brief = { do_this: "Stay for now, please.", why: ["The extra pay is 5 months."], next_steps: ["Ask them."], guess: "g", other_side: "c", also_check: ["y"], change_if: ["x"], sums: [{ expression: "14 * 0.2", value: 2.8 }] };
const fake = (review, seen = []) => async ({ schema }) => {
  const p = schema.properties;
  if (p.facts) return sheet();
  if (p.answer) return { answer: "view", one_line: "line" };
  if (p.serious) return review;
  seen.push("write"); return brief;
};

test("code repairs a wrong calculation, a made-up exception and a missing score without asking again", () => {
  const { record, fixed } = repair(sheet({ key_numbers: [{ meaning: "m", expression: "14 * 0.2", value: 5 }, { meaning: "m", expression: "about ten", value: 10 }], rules: [...sheet().rules, { id: "R3", says: "guess", favors: ["H9"], exception_to: "R1", because_fact: 7 }] }));
  assert.equal(record.key_numbers.length, 1); assert.equal(record.key_numbers[0].value, 2.8);
  assert.deepEqual(record.rules.map((r) => r.id), ["R1", "R2"]); assert.equal(fixed.length, 3);
  const res = run(record); assert.ok(res.ok, res.errors.join()); assert.equal(res.chosen.id, "H2");
});
test("a catch that rests on no fact is dropped", () => assert.equal(repair(sheet({ catch_fact: 9 })).record.catch, ""));
test("wrong sums are found, rounding is not a mistake", () => assert.deepEqual(wrongSums([{ expression: "14 * 0.2", value: 3 }, { expression: "1500 + 280", value: 1980 }, { expression: "abc", value: 1 }]), ["1500 + 280 is 1780, not 1980"]));
test("the reviewer's sentences replace the wrong ones", () => {
  const { brief: b, n } = applyFixes(brief, [{ quote: "The extra pay is 5 months.", better: "The extra pay is $2.80." }, { quote: "not in the draft at all", better: "x" }]);
  assert.equal(n, 1); assert.equal(b.why[0], "The extra pay is $2.80."); assert.equal(b.do_this, brief.do_this);
});
test("a good draft is written once, a wrong recommendation twice", async () => {
  for (const [serious, writes] of [[false, 1], [true, 2]]) {
    const seen = [], steps = [];
    const r = await fast("q", { call: fake({ one_line: "ok", fixes: [], missing: [], serious }, seen), onStep: (s) => steps.push(s.step) });
    assert.equal(seen.length, writes); assert.match(r.markdown, /Stay for now/);
    for (const s of ["The catch", "Expert", "For the first choice", "For the second choice", "Checked by code", "First draft"]) assert.ok(steps.includes(s), s);
  }
});
test("one very slow voice does not hold up the others", async () => {
  const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms).unref?.() ?? 0), t = Date.now();
  assert.deepEqual(await gather([wait(20, "a"), wait(30, "b"), wait(3000, "c")]), ["a", "b"]);
  assert.ok(Date.now() - t < 500);
  assert.deepEqual(await gather([wait(20, "a"), wait(30, "b"), wait(40, "c")]), ["a", "b", "c"]);
  await assert.rejects(gather([wait(5, "a"), Promise.reject(Error("down"))]), /down/);
});

test("voices and writer run together and the editor works the best points in", async () => {
  const steps = [], call = async ({ schema }) => {
    const p = schema.properties;
    if (p.wrong_advice) return { one_line: "ok", fixes: [{ quote: "The extra pay is 5 months.", better: "The extra pay is 2.8 months." }], add: ["Ask about tax."], wrong_advice: false };
    if (p.answer) return { answer: "view", one_line: "line", catch: "14 months" };
    return brief;
  };
  const r = await fast("q", { call, effort: { expert: "low", side: "low", write: "low", edit: "low" }, onStep: (s) => steps.push(s.step) });
  assert.match(r.markdown, /2\.8 months/); assert.match(r.markdown, /Ask about tax/); assert.ok(steps.includes("Reviewer improves 2 points")); assert.ok(steps.includes("The catch"));
});
