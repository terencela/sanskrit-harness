import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { challenge } from "./challenge.js";

const suites = {
  development: challenge,
  holdout: [
    [
      "logic",
      "Every red object is metal. No metal object floats. Some objects float. A some floating objects are not red, B all nonred objects float, C some red objects float.",
      "A",
    ],
    [
      "logic",
      "Exactly one of P,Q,R holds. If P then Q. If R then P. A P holds, B Q holds, C R holds.",
      "B",
    ],
    [
      "planning",
      "Three books cost 12 each; shipping is 7 once. Alternative 4 books cost 10 each, shipping 4 once. Need at least 3 books. A first cheaper, B second cheaper, C equal.",
      "A",
    ],
    [
      "arithmetic",
      "A value increases 20% then decreases 20%. Net change? A zero B increase 4% C decrease 4%.",
      "C",
    ],
    [
      "logic",
      "A statement is false if and only if B is true. B is false. A True B False C undetermined (labels indicate truth of statement A).",
      "A",
    ],
    [
      "planning",
      "A shop normally closes 18:00. On public holidays it closes 14:00, except when holiday is Friday it closes 12:00. Today is a Friday public holiday. A 18:00 B 14:00 C 12:00.",
      "C",
    ],
    [
      "study",
      "Two groups have risks 18/300 and 9/100. Difference in absolute risk, ignoring uncertainty? A 3 percentage points B 50 percentage points C 33 percentage points.",
      "A",
    ],
    [
      "study",
      "Study reports randomized assignment, but outcomes unavailable for 40% of one group and 2% of another. A missingness cannot matter B assess differential attrition before causal claim C missingness proves harm.",
      "B",
    ],
    [
      "logic",
      "An alarm sounds whenever a door opens. It can also sound during a test. The alarm sounds. A door necessarily opened B test necessarily underway C neither is entailed.",
      "C",
    ],
    [
      "planning",
      "Deadline 10:20. Task X lasts 17 minutes then Y lasts 9 minutes. They cannot overlap. Starting 09:55 yields A 10:21 and misses deadline B 10:20 meets deadline C 10:12 meets deadline.",
      "A",
    ],
    [
      "communication",
      "A teammate gives you a private correction and asks to discuss later. A demand immediate public apology B acknowledge privately and agree a time C broadcast the correction.",
      "B",
    ],
    [
      "arithmetic",
      "A basket is CHF 100; 10% discount then 10% tax on discounted subtotal. A 100 B 99 C 90.",
      "B",
    ],
  ],
};
const modes = {
  direct: "Solve each question independently.",
  generic:
    "For each question solve, check your work and consider a counterexample before giving the answer.",
  panini:
    "For each question identify the exact relevant facts and governing scope (adhikāra). Carry the stated constraints through each step (anuvṛtti). Apply the general rule (vidhi), then any explicit exception (apavāda). Use the Nyāya thesis, reason, example, application and conclusion to check the inference; search for a counterexample. Compute arithmetic explicitly. Only return the selected answer.",
};
const suite = process.argv[2] ?? "development";
const provider = process.argv[3] ?? "codex";
if (!suites[suite] || !["codex", "claude"].includes(provider))
  throw Error("Invalid suite or provider");
const cases = suites[suite];
const dir = mkdtempSync(join(tmpdir(), "sanskrit-frontier-"));
const format = {
  type: "object",
  properties: {
    answers: {
      type: "array",
      items: { type: "string", enum: ["A", "B", "C"] },
    },
  },
  required: ["answers"],
  additionalProperties: false,
};
const schema = join(dir, "schema.json");
writeFileSync(schema, JSON.stringify(format));
for (const [mode, instruction] of Object.entries(modes)) {
  const prompt =
    instruction +
    "\nNo tools or files. Answer every question in order. Return one JSON object with answers array, letters only.\n" +
    cases.map((q, i) => i + 1 + ". " + q[1]).join("\n");
  const output = join(dir, mode + ".json");
  const start = Date.now();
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
  const result = spawnSync(provider, args, {
    cwd: dir,
    input: "",
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 4_000_000,
  });
  if (result.status !== 0) {
    console.log(
      JSON.stringify({
        suite,
        provider,
        mode,
        error: "Provider unavailable or timed out",
        status: result.status,
      }),
    );
    break;
  }
  try {
    const data =
      provider === "codex"
        ? JSON.parse(readFileSync(output, "utf8"))
        : JSON.parse(result.stdout).structured_output;
    const answers = data.answers;
    if (
      answers.length !== cases.length ||
      answers.some((a) => !["A", "B", "C"].includes(a))
    )
      throw Error("Invalid answer array");
    console.log(
      JSON.stringify({
        suite,
        provider,
        model: provider === "codex" ? "gpt-6.2-sol" : "claude-sonnet-5-5",
        mode,
        answers,
        keys: cases.map((x) => x[2]),
        score: answers.filter((a, i) => a === cases[i][2]).length,
        total: cases.length,
        ms: Date.now() - start,
      }),
    );
  } catch {
    console.log(
      JSON.stringify({
        suite,
        provider,
        mode,
        error: "Invalid structured output",
      }),
    );
  }
}
