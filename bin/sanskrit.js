#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { reason, run, render } from "../src/index.js";

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); if (i < 0) return null; const [, v] = args.splice(i, 2); return v; };
const bool = (n) => { const i = args.indexOf(n); if (i < 0) return false; args.splice(i, 1); return true; };
const backend = flag("--backend") ?? (process.env.ANTHROPIC_API_KEY ? "api" : "claude");
const model = flag("--model") ?? undefined;
const file = flag("--from-json"); // re-run the engine on a saved record, no model call
const json = bool("--json");
if (bool("-h") || bool("--help")) {
  console.log(`sanskrit "question"            run the 10-step harness (default: Claude Code login, or API if ANTHROPIC_API_KEY)
  --backend claude|api   --model <id>   --json (full record + computed result)
  --from-json file.json  re-check and re-render a saved record, no model call
  echo "question" | sanskrit`);
  process.exit(0);
}
let out;
if (file) {
  const parsed = JSON.parse(readFileSync(file, "utf8"));
  const record = parsed.record ?? parsed;
  const result = run(record);
  out = { record, result, markdown: render(record, result) };
} else {
  const q = args.join(" ").trim() || readFileSync(0, "utf8").trim();
  if (!q) { console.error("no question"); process.exit(2); }
  out = await reason(q, { backend, model });
}
console.log(json ? JSON.stringify({ record: out.record, result: out.result }, null, 2) : out.markdown);
process.exit(out.result.ok ? 0 : 1);
