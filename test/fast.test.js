import test from "node:test";
import assert from "node:assert/strict";
import { fast, gather, QUICK, wrongSums } from "../src/fast.js";
const brief = (value = 2.8) => ({ do_this: "Stay for now.", why: ["w"], other_side: "o", next_steps: ["n"], also_check: ["a"], change_if: ["c"], guess: "g", sums: [{ expression: "14 * 0.2", value }] });
const fake = (writes, values = [2.8]) => async ({ schema, user }) => (schema.properties.answer ? { answer: "view", one_line: "line", ...(schema.properties.catch && { catch: "14 months" }) } : (writes.push(user), brief(values[writes.length - 1])));

test("voices speak first, the writer hears all of them", async () => {
  const writes = [], steps = [], r = await fast("q", { call: fake(writes), onStep: (s) => steps.push(s.step) });
  assert.deepEqual([...steps].sort(), ["All sides heard", "Checked by code", "Expert", "For the first choice", "For the second choice", "The catch"]);
  assert.equal(writes.length, 1); for (const n of ["Expert", "For the first choice", "For the second choice", "The fact that matters most: 14 months"]) assert.ok(writes[0].includes(n));
  assert.match(r.markdown, /The other side/); assert.doesNotMatch(r.markdown, /14 \* 0\.2/);
});
test("a wrong sum is sent back once", async () => {
  const writes = [], steps = [], r = await fast("q", { call: fake(writes, [5, 2.8]), onStep: (s) => steps.push(s) });
  assert.equal(writes.length, 2); assert.match(writes[1], /14 \* 0\.2 is 2\.8, not 5/); assert.ok(r.result.ok);
});
test("quick mode has no voices", async () => { const w = [], steps = []; await fast("q", { call: fake(w), effort: QUICK, onStep: (s) => steps.push(s.step) }); assert.equal(w.length, 1); assert.deepEqual(steps, ["Checked by code"]); });
test("wrong sums are found, rounding is not a mistake", () => assert.deepEqual(wrongSums([{ expression: "14 * 0.2", value: 3 }, { expression: "1500 + 280", value: 1980 }, { expression: "abc", value: 1 }]), ["1500 + 280 is 1780, not 1980"]));
test("one very slow voice does not hold up the others", async () => {
  const wait = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms)), t = Date.now();
  assert.deepEqual(await gather([wait(20, "a"), wait(30, "b"), wait(1500, "c")]), ["a", "b"]);
  assert.ok(Date.now() - t < 500);
  assert.deepEqual(await gather([wait(20, "a"), wait(30, "b"), wait(40, "c")]), ["a", "b", "c"]);
  assert.deepEqual(await gather([]), []);
  await assert.rejects(gather([wait(5, "a"), Promise.reject(Error("down"))]), /down/);
});
test("a voice that comes too late is neither used nor shown", async () => {
  const writes = [], steps = [], base = fake(writes);
  await fast("q", { call: async (x) => { await new Promise((r) => setTimeout(r, x.schema.properties.catch ? 400 : 10)); return base(x); }, onStep: (s) => steps.push(s.step) });
  await new Promise((r) => setTimeout(r, 450));
  assert.ok(!steps.includes("The catch") && !steps.includes("Expert")); assert.ok(!writes[0].includes("=== Expert"));
});
