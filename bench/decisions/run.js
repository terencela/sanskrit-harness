// Decision quality: plain Claude, Claude with a thorough prompt, and the ten steps. Same model, same questions.
// 1. node bench/decisions/run.js answers holdout   2. ... judge holdout   3. ... report holdout
// The judge is another model and never learns which method wrote an answer. Checklist and verdict question were fixed before the first run.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { frontier } from "../../src/frontier.js";
import { reason } from "../../src/index.js";
import { sets } from "../flip/cases.js";
const model = "claude-sonnet-5-5", judge = "claude-opus-5-6", set = process.argv[3] ?? "dev", dir = `bench/decisions/${process.argv[4] ?? set}-`;
const obj = (p) => ({ type: "object", additionalProperties: false, required: Object.keys(p), properties: p });
const load = (f) => (existsSync(dir + f) ? readFileSync(dir + f, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const pool = async (jobs, n, work) => { await Promise.all(Array.from({ length: n }, async () => { for (let j; (j = jobs.shift()); ) try { await work(j); } catch (e) { console.log("ERROR", JSON.stringify(j).slice(0, 80), e.message.slice(0, 160)); } })); };
const question = (c) => `${c.facts} Should I ${c.a}, or ${c.b}?`;
export const CHECKS = {
  assumptions: "It keeps what the user said apart from what it merely assumes.",
  unknown: "It names a missing piece of information that matters for the decision.",
  third_option: "It weighs at least one real option that the user did not mention.",
  weighing: "It shows which criteria count and how strongly each one counts.",
  failure: "It says how the recommended option itself could go wrong.",
  flip: "It says which concrete new information would change the recommendation.",
};
const text = obj({ answer: { type: "string" } });
const METHODS = {
  plain: async (q) => (await frontier({ model, system: "You are a helpful assistant.", user: q, schema: text })).data.answer,
  thorough: async (q) => (await frontier({ model, system: "You are a helpful assistant. Think the decision through step by step. Be thorough, look at it from several sides and be honest about uncertainty.", user: q, schema: text })).data.answer,
  harness: async (q) => (await reason(q, { brief: true, model })).markdown,
};
const mode = process.argv[2];
if (mode === "answers") {
  const done = new Set(load("answers.jsonl").map((r) => `${r.case}|${r.method}`));
  const jobs = sets[set].flatMap((c, i) => Object.keys(METHODS).map((method) => ({ i, method }))).filter((j) => !done.has(`${j.i}|${j.method}`));
  await pool(jobs, 9, async ({ i, method }) => { const q = question(sets[set][i]), t = Date.now(); const answer = await METHODS[method](q); appendFileSync(dir + "answers.jsonl", JSON.stringify({ case: i, method, model, ms: Date.now() - t, question: q, answer }) + "\n"); });
}
if (mode === "judge") {
  const A = load("answers.jsonl"), get = (i, m) => A.find((r) => r.case === i && r.method === m), done = new Set(load("verdicts.jsonl").map((r) => r.id)), jobs = [];
  for (const r of A) jobs.push({ id: `check|${r.case}|${r.method}`, r });
  for (let i = 0; i < sets[set].length; i++) for (const other of ["plain", "thorough"]) for (const swap of [0, 1]) if (get(i, "harness") && get(i, other)) jobs.push({ id: `pair|${i}|${other}|${swap}`, i, other, swap });
  await pool(jobs.filter((j) => !done.has(j.id)), 9, async (j) => {
    if (j.r) {
      const v = await frontier({ model: judge, effort: "medium", schema: obj(Object.fromEntries(Object.keys(CHECKS).map((k) => [k, { type: "boolean" }]))), system: "You check an answer against six statements. True only if the answer clearly does it. Ignore length and layout.", user: `Question:\n${j.r.question}\n\nAnswer:\n${j.r.answer}\n\nStatements:\n${Object.entries(CHECKS).map(([k, t]) => `${k}: ${t}`).join("\n")}` });
      appendFileSync(dir + "verdicts.jsonl", JSON.stringify({ id: j.id, case: j.r.case, method: j.r.method, ...v.data }) + "\n");
    } else {
      const h = get(j.i, "harness").answer, o = get(j.i, j.other).answer, [one, two] = j.swap ? [o, h] : [h, o];
      const v = await frontier({ model: judge, effort: "medium", schema: obj({ better: { type: "string", enum: ["1", "2", "tie"] }, reason: { type: "string" } }), system: "You compare two answers to the same personal or business decision. Which one helps this person more to decide well? Judge substance, correctness and usefulness. Longer is not better by itself.", user: `Question:\n${get(j.i, "harness").question}\n\n=== Answer 1 ===\n${one}\n\n=== Answer 2 ===\n${two}` });
      const win = v.data.better === "tie" ? "tie" : (v.data.better === "1") !== !!j.swap ? "harness" : j.other;
      appendFileSync(dir + "verdicts.jsonl", JSON.stringify({ id: j.id, case: j.i, other: j.other, swap: j.swap, win, reason: v.data.reason }) + "\n");
    }
  });
}
if (mode === "report") {
  const V = load("verdicts.jsonl"), A = load("answers.jsonl");
  for (const m of Object.keys(METHODS)) {
    const c = V.filter((v) => v.id.startsWith("check") && v.method === m), sum = Object.keys(CHECKS).map((k) => c.filter((v) => v[k]).length), a = A.filter((x) => x.method === m);
    console.log(`${m}: ${sum.reduce((x, y) => x + y, 0)}/${c.length * 6} | ${Object.keys(CHECKS).map((k, i) => `${k} ${sum[i]}/${c.length}`).join(", ")} | mean ${Math.round(a.reduce((s, x) => s + x.answer.split(/\s+/).length, 0) / a.length)} words, ${Math.round(a.reduce((s, x) => s + x.ms, 0) / a.length / 1000)}s`);
  }
  for (const o of ["plain", "thorough"]) { const p = V.filter((v) => v.other === o); console.log(`harness vs ${o}: harness ${p.filter((v) => v.win === "harness").length}, ${o} ${p.filter((v) => v.win === o).length}, tie ${p.filter((v) => v.win === "tie").length}`); p.filter((v) => v.win !== "harness").slice(0, 5).forEach((v) => console.log("  not harness:", v.case, v.reason.slice(0, 260))); }
}
