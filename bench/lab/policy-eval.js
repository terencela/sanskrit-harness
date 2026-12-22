import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compile } from "../../src/policy.js";

const provider = process.argv[2];
const model = { codex: "gpt-6.2-sol", claude: "claude-sonnet-5-5" }[provider];
if (!model) throw Error("Choose codex or claude");
const suites = [
  {
    flags: "rush member international bulky fragile suspended",
    policy:
      "Shipping fee starts at 12. Members pay 4 instead. Rush replaces either base with 23, except rush members pay 15. International replaces all preceding rates with 39, or 51 if bulky. Fragile AND bulky always replaces the preceding rates with 65. Suspended orders always pay 0, overriding everything.",
    key: ([r, m, i, b, f, s]) =>
      s ? 0 : b && f ? 65 : i ? (b ? 51 : 39) : r ? (m ? 15 : 23) : m ? 4 : 12,
  },
  {
    flags: "student staff weekend guest festival closed",
    policy:
      "Entry price starts at 19. Students pay 9. Staff pay 0 even if students. On weekends everyone except staff pays 24, including students. Guests always replace those prices with 32, except student guests pay 21 even on weekends. Festival replaces all preceding prices with 45 for everyone except guests who retain their guest rate. Closed days override everything with 0.",
    key: ([s, t, w, g, f, c]) =>
      c ? 0 : g ? (s ? 21 : 32) : f ? 45 : t ? 0 : w ? 24 : s ? 9 : 19,
  },
];
if (process.argv.includes("--transfer"))
  suites.splice(0, 2, {
    flags: "remote annual student employee late premium trial closed",
    policy:
      "Monthly service charge starts at 43. Remote accounts pay 38. Annual accounts instead pay 32, except remote annual accounts pay 27. Students replace any previous rate with 18 except annual students pay 14. Employees pay 6 regardless of earlier rules. Late accounts replace previous rates with 62 except late employees who retain 6. Premium accounts that are neither employees nor students instead pay 70 even if late. Trials always cost 1 except late trials pay 80, including employees. Closed accounts always cost 0.",
    key: ([r, a, s, e, l, p, t, c]) =>
      c
        ? 0
        : t
          ? l
            ? 80
            : 1
          : e
            ? 6
            : p && !s
              ? 70
              : l
                ? 62
                : s
                  ? a
                    ? 14
                    : 18
                  : a
                    ? r
                      ? 27
                      : 32
                    : r
                      ? 38
                      : 43,
  });
const obj = (properties) => ({
  type: "object",
  additionalProperties: false,
  required: Object.keys(properties),
  properties,
});
const arr = (items) => ({ type: "array", items });
const integer = { type: "integer" };
const direct = obj({ answers: arr(integer) });
const structured = obj({
  rules: arr(obj({ pattern: { type: "string" }, value: integer })),
});
function invoke(prompt, format, tools) {
  const dir = mkdtempSync(join(tmpdir(), "policy-"));
  const schema = join(dir, "schema.json"),
    file = join(dir, "out");
  writeFileSync(schema, JSON.stringify(format));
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
          model,
          "--output-schema",
          schema,
          "-o",
          file,
          prompt,
        ]
      : [
          "-p",
          "--tools",
          tools ? "Bash" : "",
          "--no-session-persistence",
          "--model",
          model,
          "--output-format",
          "json",
          "--json-schema",
          JSON.stringify(format),
          prompt,
        ];
  const run = spawnSync(provider, args, {
    cwd: dir,
    input: "",
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 4000000,
  });
  if (run.status !== 0) throw Error("Provider unavailable " + run.status);
  return provider === "codex"
    ? JSON.parse(readFileSync(file, "utf8"))
    : JSON.parse(run.stdout).structured_output;
}
for (const [index, suite] of suites.entries()) {
  const width = suite.flags.split(" ").length;
  const rows = Array.from({ length: 64 }, (_, i) =>
    ((37 * i + 13 + index * 18) % 2 ** width).toString(2).padStart(width, "0"),
  );
  const keys = rows.map((row) => suite.key([...row].map(Number)));
  const common =
    "No tools. " +
    suite.policy +
    " Each row uses 1 for true and 0 for false in this order: " +
    suite.flags +
    ". Rows: " +
    rows.join(" ") +
    ". ";
  for (const mode of process.argv.includes("--tools")
    ? ["tools"]
    : index
      ? ["compiled", "direct", "table"]
      : ["direct", "table", "compiled"]) {
    const start = Date.now();
    try {
      const raw = mode === "direct" || mode === "tools";
      const task = raw
        ? "Compute all 64 prices in row order. Check every exception. Return answers."
        : (mode === "compiled"
            ? "Use scope inheritance: carry each governing condition through its exceptions. Expand each exception into its full context. Check whether later overrides remove earlier conditions. "
            : "") +
          "Translate into ordered rules, least priority first, last matching rule wins. Each pattern has " +
          width +
          " characters (0 false, 1 true, * either). Include a default. Return rules only.";
      const data = invoke(
        (mode === "tools"
          ? common.replace(
              "No tools.",
              "Use local arithmetic code if helpful. Only compute in memory; no file changes or network.",
            )
          : common) + task,
        raw ? direct : structured,
        mode === "tools",
      );
      const answers = raw ? data.answers : rows.map(compile(data.rules, width));
      if (answers.length !== 64) throw Error("Wrong length " + answers.length);
      console.log(
        JSON.stringify({
          model,
          index,
          mode,
          ms: Date.now() - start,
          score: keys.filter((k, i) => answers[i] === k).length,
          answers,
          keys,
          rules: data.rules,
        }),
      );
    } catch (e) {
      console.log(
        JSON.stringify({ model, index, mode, error: e.message.slice(0, 80) }),
      );
    }
  }
}
