// node bench/hard/report.js file.jsonl ...
// Accuracy with 95% Wilson interval, silent errors, median time, mean list-price cost.
import { readFileSync } from "node:fs";
const rows = process.argv.slice(2).flatMap((f) => readFileSync(f, "utf8").trim().split("\n").map((l) => JSON.parse(l)));
const groups = Map.groupBy(rows, (r) => `${r.model} ${r.arm}`);
const median = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const [name, all] of [...groups].sort()) {
  const g = all.filter((r) => !r.error), n = g.length, ok = g.filter((r) => r.ok).length;
  if (!n) { console.log(`${name}: no completed runs, ${all.length} errors`); continue; }
  const p = ok / n, z = 1.96, d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d, half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  const silent = g.filter((r) => !r.ok && r.verdict !== "unverified").length;
  const cost = g[0].cost == null ? "-" : (g.reduce((s, r) => s + r.cost, 0) / n).toFixed(3);
  console.log(`${name}: ${ok}/${n} [${Math.round(100 * (mid - half))}-${Math.round(100 * (mid + half))}%], silent wrong ${silent}, median ${(median(g.map((r) => r.ms)) / 1000).toFixed(0)}s, mean $${cost}, run errors ${all.length - n}`);
}
for (const r of rows) if (!r.ok) console.log("miss", r.id, r.model, r.arm, (r.error ?? `got ${r.answer} key ${r.key} ${r.verdict ?? ""} ${JSON.stringify(r.readings ?? "")}`).slice(0, 420));
