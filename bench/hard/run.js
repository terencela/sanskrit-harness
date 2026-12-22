// node bench/hard/run.js --seed 1 --n 1 --models claude-sonnet-5-5 --arms direct,agent,ours --out file.jsonl
// direct = model alone. agent = Claude Code / Codex as a product, may write and run code. ours = src/solve.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { makeTasks } from "./tasks.js";
import { frontier } from "../../src/frontier.js";
import { solveProblem } from "../../src/solve/index.js";
import { answerSchema } from "../../src/solve/schema.js";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const tasks = makeTasks(Number(arg("seed", 1)), Number(arg("n", 1)), Number(arg("level", 2))), out = arg("out", "bench/hard/results.jsonl");
const models = arg("models", "claude-sonnet-5-5").split(","), arms = arg("arms", "direct,agent,ours").split(","), width = Number(arg("parallel", 5));
const seen = new Set(existsSync(out) ? readFileSync(out, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((r) => !r.error).map((r) => `${r.id}|${r.model}|${r.arm}`) : []);
const ARMS = {
  direct: async (q, model) => { const r = await frontier({ model, system: "Solve the problem carefully and check your result. Return the final number as answer.", user: q, schema: answerSchema }); return { answer: r.data.answer, ...r.usage, calls: 1 }; },
  agent: async (q, model) => { const r = await frontier({ model, tools: true, system: "Solve the problem. You can write and run Python or Node programs in the current folder to compute and to check the result. Return the final number as answer.", user: q, schema: answerSchema }); return { answer: r.data.answer, ...r.usage, calls: 1 }; },
  ours: async (q, model) => { const r = await solveProblem(q, { call: (x) => frontier({ model, ...x }) }); return { answer: r.answer, verdict: r.verdict, ...r.usage, cost: model.startsWith("gpt") ? null : r.usage.cost, readings: r.readings.map((x) => ({ status: x.result.status, answer: x.result.answer, message: x.result.message })), irs: r.readings.map((x) => x.ir) }; },
};
const queue = tasks.flatMap((t) => models.flatMap((model) => arms.map((arm) => ({ t, model, arm })))).filter((j) => !seen.has(`${j.t.id}|${j.model}|${j.arm}`));
console.log(`${queue.length} runs`);
await Promise.all(Array.from({ length: width }, async () => {
  for (let j; (j = queue.shift()); ) {
    const t0 = Date.now(), row = { id: j.t.id, family: j.t.family, model: j.model, arm: j.arm, key: j.t.key };
    try { const r = await ARMS[j.arm](j.t.text, j.model); Object.assign(row, r, { ms: Date.now() - t0, ok: Math.abs(r.answer - j.t.key) < 1e-6 && r.answer !== null }); }
    catch (e) { row.error = e.message.slice(0, 300); }
    appendFileSync(out, JSON.stringify(row) + "\n");
    console.log(row.id, row.model, row.arm, row.error ? `ERROR ${row.error.slice(0, 140)}` : `${row.ok ? "ok " : "BAD"} got ${row.answer} key ${row.key} ${(row.ms / 1000).toFixed(0)}s $${row.cost?.toFixed(3) ?? "-"} ${row.verdict ?? ""}`);
  }
}));
