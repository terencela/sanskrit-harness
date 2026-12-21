import test from "node:test";
import assert from "node:assert/strict";
import { route } from "../src/route.js";
import { sandhi, resolve, cheapest } from "../src/rules.js";

test("same vowel blocks glide and different vowel permits glide", () => {
  assert.deepEqual(sandhi("giri", "īśa"), {
    matched: ["6.1.77", "6.1.101"],
    blocked: ["6.1.77"],
    status: "applied",
    rule: "6.1.101",
    value: "girīśa",
  });
  assert.equal(sandhi("iti", "api").value, "ityapi");
  assert.equal(sandhi("deva", "indra").value, "devendra");
  assert.equal(sandhi("deva", "ālaya").value, "devālaya");
  assert.equal(sandhi("deva", "eva").value, "devaiva");
});
test("unresolved conflict abstains", () => {
  const rule = { when: () => true, apply: () => 1 };
  assert.equal(
    resolve({}, [
      { ...rule, id: "a" },
      { ...rule, id: "b" },
    ]).status,
    "conflict",
  );
});
test("tie and extra instructions do not produce fabricated winner", () => {
  assert.equal(
    cheapest("Pick cheapest available. A 30, B 30.", "AB").result.ok,
    false,
  );
  assert.equal(
    cheapest("Pick cheapest available. A 30, B 34 after tax.", "AB"),
    null,
  );
});
test("new fee combinations match exhaustive integer oracle", () => {
  for (let x = 1; x <= 15; x++)
    for (let y = 1; y <= 15; y++) {
      const out = cheapest(
        "Pick cheapest available. A " +
          x +
          " plus mandatory 3, B " +
          y +
          ", C 1 sold out.",
        "ABC",
      );
      assert.equal(
        out.result.final.short,
        x + 3 === y ? "" : x + 3 < y ? "A" : "B",
      );
    }
});
const packet = {
  evidence: "Hallo",
  rule: "translate",
  exception: "none",
  proposal: "Hello",
  needs_review: false,
};
test("easy task stays local and takes one call", async () => {
  const out = await route("Hallo", { call: async () => ({ data: packet }) });
  assert.equal(out.path, "small");
  assert.equal(out.calls.length, 1);
});
for (const profile of ["local", "claude", "openai"])
  test(profile + " routes unsupported claim to reviewer", async () => {
    const out = await route("Translate Guten Tag", {
      profile,
      call: async ({ user }) => ({
        data: user.startsWith("{")
          ? { answer: "Good day", limitation: "none" }
          : packet,
      }),
    });
    assert.equal(out.result.final.answer, "Good day");
    assert.notEqual(out.calls[0].model, out.calls[1].model);
  });

test("ordinary sandhi routes locally with explicit exception trace",async()=>{
  const out=await route("sandhi: mahā + auṣadha",{call:()=>assert.fail("unexpected model call")});
  assert.equal(out.result.final.answer,"mahauṣadha");
  assert.deepEqual(out.trace.blocked,["6.1.87"]);
  assert.equal(sandhi("maha\u0304","ṛṣi").value,"maharṣi");
  assert.equal(sandhi("vai","atra").status,"unsupported");
});
test("each supported vowel boundary has exactly one resolution",()=>{
  for(const x of "aāiīuūṛṝ") for(const y of [..."aāiīuūṛṝeo","ai","au"]){
    const result=sandhi(x,y);
    assert.equal(result.status,"applied");
    assert.ok(result.value && !result.value.includes("undefined"));
  }
});
