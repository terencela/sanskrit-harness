import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { run, normaliseWeights, sensitivity } from "../src/engine.js";
import { reason } from "../src/index.js";

const fixture = () => JSON.parse(readFileSync(new URL("./fixtures/travel.json", import.meta.url), "utf8"));

test("weights normalise to 1", () => {
  const w = normaliseWeights([{ name: "a", weight: 3 }, { name: "b", weight: 1 }]);
  assert.equal(w.reduce((s, c) => s + c.weight, 0), 1);
  assert.equal(w[0].weight, 0.75);
});

test("winner is computed from scores, not from the model's claim", () => {
  const rec = fixture();
  const res = run(rec);
  assert.ok(res.ok);
  assert.equal(res.chosen.id, "H2");
  assert.deepEqual(res.ranked.map((r) => r.id), ["H2", "H3", "H1", "H4"]);
  rec.final_answer = { answer: "Take the bus", why: "cheap" };
  const res2 = run(rec);
  assert.equal(res2.chosen.id, "H2");
  assert.equal(res2.model_agrees, false);
  assert.ok(res2.warnings.some((w) => /disagree/.test(w)));
});

test("close race with many unknowns gives low confidence", () => {
  const res = run(fixture());
  assert.equal(res.confidence.label, "Low");
  assert.ok(res.confidence.value < 0.5);
});

test("clear winner gives high confidence and no weight flips", () => {
  const rec = fixture();
  for (const o of rec.options) if (o.id !== "H2") for (const s of o.scores) s.score = 0.1;
  for (const s of rec.options.find((o) => o.id === "H2").scores) s.score = 0.95;
  rec.unknowns = [];
  const res = run(rec);
  assert.equal(res.confidence.label, "High");
  assert.equal(res.weight_sensitivity.length, 0);
});

test("checks reject fact/assumption mix-up, missing scores, too few options, no flip conditions", () => {
  const rec = fixture();
  rec.assumptions.push(rec.facts[0]);
  rec.options[0].scores.pop();
  rec.flip_conditions = [];
  const res = run(rec);
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => /both fact and assumption/.test(e)));
  assert.ok(res.errors.some((e) => /no score for criterion/.test(e)));
  assert.ok(res.errors.some((e) => /flip conditions/.test(e)));
  const few = fixture(); few.options = few.options.slice(0, 2);
  assert.ok(run(few).errors.some((e) => /at least 3/.test(e)));
});

test("malformed record does not crash", () => {
  const res = run({ goal: "x" });
  assert.equal(res.ok, false);
  assert.ok(res.errors.length > 0);
});

test("scores outside 0..1 are clamped with a warning", () => {
  const rec = fixture();
  rec.options[0].scores[0].score = 4;
  const res = run(rec);
  assert.ok(res.warnings.some((w) => /outside 0..1/.test(w)));
  assert.ok(res.ranked.every((r) => r.utility <= 1));
});

test("sensitivity reports a flip when weights move", () => {
  const rec = fixture();
  const f = sensitivity(rec.options, normaliseWeights(rec.criteria), "H2");
  assert.ok(f.length > 0);
});

test("reason() retries once with the errors fed back", async () => {
  const bad = fixture(); bad.flip_conditions = [];
  const calls = [];
  const fn = async (q) => { calls.push(q); return calls.length === 1 ? bad : fixture(); };
  const out = await reason("q", { fn });
  assert.equal(calls.length, 2);
  assert.match(calls[1], /flip conditions/);
  assert.ok(out.result.ok);
  assert.match(out.markdown, /## 10\. Final answer/);
});
