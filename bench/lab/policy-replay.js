import { readFileSync } from "node:fs";
import { compile } from "../../src/policy.js";
const seen = new Set(Array.from({ length: 64 }, (_, i) => (37 * i + 13) % 256));
for (const line of readFileSync(new URL("./results/policy-results.jsonl", import.meta.url), "utf8")
  .trim()
  .split("\n")) {
  const run = JSON.parse(line);
  if (run.suite !== "transfer" || !run.rules) continue;
  const price = compile(run.rules, 8);
  let correct = 0;
  for (let i = 0; i < 256; i++) {
    if (seen.has(i)) continue;
    const row = i.toString(2).padStart(8, "0");
    const [remote, annual, student, employee, late, premium, trial, closed] = [
      ...row,
    ].map(Number);
    let fee = remote ? 38 : 43;
    if (annual) fee = remote ? 27 : 32;
    if (student) fee = annual ? 14 : 18;
    if (employee) fee = 6;
    if (late && !employee) fee = 62;
    if (premium && !employee && !student) fee = 70;
    if (trial) fee = late ? 80 : 1;
    if (closed) fee = 0;
    if (price(row) === fee) correct++;
  }
  console.log(run.model, run.mode, correct, "/192");
}
