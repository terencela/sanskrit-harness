import test from "node:test";
import assert from "node:assert/strict";
import { council } from "../src/council.js";

function run(votes) {
  return council("original", "ABC", {
    call: async ({ user }) => {
      assert.equal(user, "original");
      return { data: { short: votes.shift() } };
    },
  });
}
test("external majority overturns architect", async () => {
  assert.equal((await run(["A", "B", "B", "A"])).result.final.short, "B");
});
test("split external votes stay unresolved", async () => {
  assert.equal((await run(["A", "A", "B", "C"])).result.ok, false);
});
