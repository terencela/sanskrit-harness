// Synthetic library eligibility rules. Shared scope, specific exceptions, missing evidence.
import { resolve } from "../../src/rules.js";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const policy =
  "A library lends books for 14 days by default. In the research room, the default is 7 days. A research-room member with verified status gets 10 days. A reference book always has a 0-day loan, including for verified members. On closure days all loans are 0 days. In the research room a verified member with a reserved ordinary book gets 3 days. If membership status is unknown and could alter the answer, report unknown, except where a more specific condition fixes the answer.";
const items = [];
for (const room of ["normal", "research"])
  for (const member of ["verified", "unverified", "unknown"])
    for (const reference of [false, true])
      for (const closed of [false, true])
        for (const reserved of [false, true]) {
          const expected =
            closed || reference
              ? 0
              : room === "normal"
                ? 14
                : member === "unknown"
                  ? "unknown"
                  : member === "unverified"
                    ? 7
                    : reserved
                      ? 3
                      : 10;
          items.push({ room, member, reference, closed, reserved, expected });
        }
function compute(x) {
  const r = resolve(x, [
    { id: "base", when: () => true, apply: () => 14 },
    {
      id: "research",
      when: (x) => x.room === "research",
      blocks: ["base"],
      apply: () => 7,
    },
    {
      id: "member",
      when: (x) => x.room === "research" && x.member === "verified",
      blocks: ["base", "research"],
      apply: () => 10,
    },
    {
      id: "reserved",
      when: (x) =>
        x.room === "research" && x.member === "verified" && x.reserved,
      blocks: ["base", "research", "member"],
      apply: () => 3,
    },
    {
      id: "unknown",
      when: (x) => x.room === "research" && x.member === "unknown",
      blocks: ["base", "research"],
      apply: () => "unknown",
    },
    {
      id: "blocked",
      when: (x) => x.reference || x.closed,
      blocks: ["base", "research", "member", "reserved", "unknown"],
      apply: () => 0,
    },
  ]);
  return r.value;
}
const selected = items.filter((_, i) => i % 5 === 0);
const cases = selected.map(({ expected, ...input }) => input);
const keys = selected.map((x) => String(x.expected));
const actual = selected.map((x) => String(compute(x)));
if (items.some((x) => compute(x) !== x.expected))
  throw Error("Rule regression");
const dir = mkdtempSync(join(tmpdir(), "sanskrit-policy-"));
const schema = join(dir, "schema.json");
const format = {
  type: "object",
  required: ["answers"],
  additionalProperties: false,
  properties: {
    answers: {
      type: "array",
      items: { type: "string", enum: ["0", "3", "7", "10", "14", "unknown"] },
    },
  },
};
writeFileSync(schema, JSON.stringify(format));
console.log(
  JSON.stringify({
    mode: "rules",
    score: actual.filter((v, i) => v === keys[i]).length,
    total: keys.length,
    allCombinations: items.length,
    answers: actual,
    keys,
  }),
);
for (const provider of ["codex", "claude"]) {
  const prompt =
    policy +
    "\nGive each loan duration as a string matching the schema. Solve without tools and double-check each. Cases in order:\n" +
    JSON.stringify(cases);
  const output = join(dir, provider + ".json");
  const args =
    provider === "codex"
      ? [
          "exec",
          "--ephemeral",
          "--skip-git-repo-check",
          "-s",
          "read-only",
          "-C",
          dir,
          "-m",
          "gpt-6.2-sol",
          "--output-schema",
          schema,
          "-o",
          output,
          prompt,
        ]
      : [
          "-p",
          "--tools",
          "",
          "--no-session-persistence",
          "--model",
          "claude-sonnet-5-5",
          "--output-format",
          "json",
          "--json-schema",
          JSON.stringify(format),
          prompt,
        ];
  const start = Date.now();
  const run = spawnSync(provider, args, {
    cwd: dir,
    input: "",
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 4_000_000,
  });
  if (run.status !== 0) {
    console.log(JSON.stringify({ provider, error: "Provider unavailable" }));
    continue;
  }
  try {
    const data =
      provider === "codex"
        ? JSON.parse(readFileSync(output, "utf8"))
        : JSON.parse(run.stdout).structured_output;
    if (data.answers.length !== keys.length) throw Error("wrong length");
    console.log(
      JSON.stringify({
        provider,
        mode: "generic",
        score: data.answers.filter((v, i) => v === keys[i]).length,
        total: keys.length,
        answers: data.answers,
        keys,
        ms: Date.now() - start,
      }),
    );
  } catch {
    console.log(JSON.stringify({ provider, error: "invalid output" }));
  }
}
