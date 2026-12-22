import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { run, standing } from "../src/engine.js";
const fixture = () => JSON.parse(readFileSync(new URL("./fixtures/travel.json", import.meta.url), "utf8"));
const rule = (id, exception_to = "", because_fact = 0, favors = []) => ({ id, says: id, favors, exception_to, because_fact });

test("an exception beats its rule, and an exception to the exception restores it", () => {
  const s = (r) => Object.fromEntries(standing(r).map((x) => [x.id, x.stands]));
  assert.deepEqual(s([rule("R1"), rule("R2")]), { R1: true, R2: true });
  assert.deepEqual(s([rule("R1"), rule("R2", "R1", 1)]), { R1: false, R2: true });
  assert.deepEqual(s([rule("R1"), rule("R2", "R1", 1), rule("R3", "R2", 1)]), { R1: true, R2: false, R3: true });
});
test("an exception without a fact, an unknown rule and a circle are rejected", () => {
  const bad = (rules) => run({ ...fixture(), rules }).errors.join(" ");
  assert.match(bad([rule("R1"), rule("R2", "R1", 0)]), /must name the number of a fact/);
  assert.match(bad([rule("R1"), rule("R2", "R9", 1)]), /unknown rule/);
  assert.match(bad([rule("R1"), rule("R2", "R3", 1), rule("R3", "R2", 1)]), /circle/);
});
test("a condition carries over to every option and strikes out the best scored one", () => {
  const cond = (broken_by) => [{ condition: "limit", from_fact: 1, broken_by }];
  const r = run({ ...fixture(), conditions: cond(["H2"]) });
  assert.ok(r.ok); assert.equal(r.chosen.id, "H3"); assert.ok(!r.ranked.some((x) => x.id === "H2"));
  assert.match(run({ ...fixture(), conditions: cond(["H1", "H2", "H3", "H4"]) }).errors.join(" "), /every option breaks/);
});
test("a winner that rests only on a beaten rule is flagged", () => {
  assert.ok(run({ ...fixture(), rules: [rule("R1", "", 0, ["H2"]), rule("R2", "R1", 1, ["H3"])] }).warnings.some((w) => /rests only on/.test(w)));
});
