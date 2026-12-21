import test from "node:test";
import assert from "node:assert/strict";
import { mini, choose } from "../src/mini.js";

const draft = {
  quote: "under 50",
  alternative: "C",
  reason: "fee known",
  answer: "Take B",
  short: "B",
};
const review = { challenge: "checked fees", verdict: "pass", correction: "" };
const supply =
  (...values) =>
  async () => ({ data: values.shift() });

test("unsupported quote prevents approval", async () => {
  const out = await mini("under 40", {
    maxRounds: 0,
    call: supply(draft, draft, review),
  });
  assert.equal(out.result.ok, false);
});
test("blind disagreement blocks approval", async () => {
  const out = await mini("under 50", {
    maxRounds: 0,
    call: supply(draft, { ...draft, short: "C" }, review),
  });
  assert.equal(out.result.ok, false);
});
test("bounded repair can restore grounding", async () => {
  const out = await mini("under 50", {
    call: supply({ ...draft, quote: "invented" }, draft, review, draft, review),
  });
  assert.equal(out.result.ok, true);
  assert.equal(out.result.usage.calls, 5);
});
test("three different votes abstain", async () => {
  const out = await choose("pick", "ABC", {
    call: supply({ short: "A" }, { short: "B" }, { short: "C" }),
  });
  assert.equal(out.result.ok, false);
  assert.equal(out.result.final.short, "");
});
test("votes outside declared labels are rejected", async () => {
  await assert.rejects(
    choose("pick", "ABC", { call: supply({ short: "D" }) }),
    /Invalid choice/,
  );
});
