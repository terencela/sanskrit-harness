import test from "node:test";
import assert from "node:assert/strict";
import { compile } from "../src/policy.js";

test("overrides stay within inherited scope", () => {
  const apply = compile(
    [
      { pattern: "***", value: 20 },
      { pattern: "1**", value: 10 },
      { pattern: "11*", value: 7 },
      { pattern: "**1", value: 0 },
    ],
    3,
  );
  assert.deepEqual(
    ["000", "010", "100", "110", "111"].map(apply),
    [20, 20, 10, 7, 0],
  );
  assert.throws(() => apply("1?0"));
  assert.throws(() => compile([{ pattern: "1**", value: 4 }], 3));
});
