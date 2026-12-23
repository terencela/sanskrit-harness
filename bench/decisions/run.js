// Decision quality: plain Claude, Claude with a thorough prompt, and the ten steps. Same model, same questions.
// 1. node bench/decisions/run.js answers holdout   2. ... judge holdout   3. ... report holdout
// The judge is another model and never learns which method wrote an answer. Checklist and verdict question were fixed before the first run.
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { frontier } from "../../src/frontier.js";
import { reason } from "../../src/index.js";
import { QUICK } from "../../src/fast.js";
import { sets } from "../flip/cases.js";
// BIGGER and SMALL take other models, for example the ones in Codex. The judge stays the same.
const model = process.env.BIGGER ?? "claude-sonnet-5-5", judge = "claude-opus-5-6", small = process.env.SMALL ?? "claude-haiku-5-5", set = process.argv[3] ?? "dev", dir = `bench/decisions/${process.argv[4] ?? set}-`;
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
  // Added later: does a smaller model with the harness reach a bigger model without it?
  bigger: async (q) => (await frontier({ model: judge, system: "You are a helpful assistant.", user: q, schema: text })).data.answer,
  small_plain: async (q) => (await frontier({ model: small, system: "You are a helpful assistant.", user: q, schema: text })).data.answer,
  small_thorough: async (q) => (await frontier({ model: small, system: "You are a helpful assistant. Think the decision through step by step. Be thorough, look at it from several sides and be honest about uncertainty.", user: q, schema: text })).data.answer,
  small_harness: async (q) => (await reason(q, { brief: true, model: small })).markdown,
  small_quick: async (q) => (await reason(q, { brief: true, deep: false, backend: small.startsWith("gpt") ? "codex" : "claude", model: small, effort: QUICK })).markdown,
  small_fast: async (q) => { const t = Date.now(), marks = {}; const r = await reason(q, { brief: true, deep: false, backend: small.startsWith("gpt") ? "codex" : "claude", model: small, effort: process.env.EFFORT ? JSON.parse(process.env.EFFORT) : undefined, onStep: (s) => (marks[s.step] = Date.now() - t) }); return { answer: r.markdown, marks }; },
};
const PAIRS = [["small_fast", "small_full"], ["small_quick", "plain"], ["small_quick", "small_plain"], ["small_quick", "small_thorough"], ["harness", "previous"], ["harness", "plain"], ["harness", "thorough"], ["harness", "bigger"], ["small_plain", "plain"], ["small_harness", "small_plain"], ["small_harness", "small_thorough"], ["small_harness", "small_previous"], ["small_previous", "small_plain"], ["small_previous", "plain"], ["small_harness", "plain"], ["small_harness", "bigger"], ["small_fast", "plain"], ["small_fast", "small_plain"], ["small_fast", "small_thorough"], ["small_fast", "small_harness"], ["small_fast", "bigger"]];
const usedModel = { bigger: judge, small_plain: small, small_thorough: small, small_harness: small, small_fast: small, small_quick: small };
const mode = process.argv[2];
if (mode === "answers") {
  const done = new Set(load("answers.jsonl").map((r) => `${r.case}|${r.method}`));
  const jobs = sets[set].flatMap((c, i) => (process.env.ONLY?.split(",") ?? Object.keys(METHODS)).map((method) => ({ i, method }))).filter((j) => !done.has(`${j.i}|${j.method}`));
  await pool(jobs, 9, async ({ i, method }) => { const q = question(sets[set][i]), t = Date.now(); const got = await METHODS[method](q), { answer, marks } = typeof got === "string" ? { answer: got } : got; appendFileSync(dir + "answers.jsonl", JSON.stringify({ case: i, method, model: usedModel[method] ?? model, ms: Date.now() - t, question: q, answer, marks }) + "\n"); });
}
if (mode === "judge") {
  const A = load("answers.jsonl"), get = (i, m) => A.find((r) => r.case === i && r.method === m), done = new Set(load("verdicts.jsonl").map((r) => r.id)), jobs = [];
  const only = process.env.BASE; // judge the pairs of one method only
  if (!only) for (const r of A) jobs.push({ id: `check|${r.case}|${r.method}`, r });
  for (let i = 0; i < sets[set].length; i++) for (const [base, other] of PAIRS.filter((p) => (!only || p[0] === only) && (!process.env.OTHER || process.env.OTHER.split(",").includes(p[1])))) for (const swap of [0, 1]) if (get(i, base) && get(i, other)) jobs.push({ id: `pair|${i}|${base === "harness" ? "" : base + "-"}${other}|${swap}`, i, base, other, swap });
  await pool(jobs.filter((j) => !done.has(j.id)), 14, async (j) => {
    if (j.r) {
      const v = await frontier({ model: judge, effort: "medium", schema: obj(Object.fromEntries(Object.keys(CHECKS).map((k) => [k, { type: "boolean" }]))), system: "You check an answer against six statements. True only if the answer clearly does it. Ignore length and layout.", user: `Question:\n${j.r.question}\n\nAnswer:\n${j.r.answer}\n\nStatements:\n${Object.entries(CHECKS).map(([k, t]) => `${k}: ${t}`).join("\n")}` });
      appendFileSync(dir + "verdicts.jsonl", JSON.stringify({ id: j.id, case: j.r.case, method: j.r.method, ...v.data }) + "\n");
    } else {
      const h = get(j.i, j.base).answer, o = get(j.i, j.other).answer, [one, two] = j.swap ? [o, h] : [h, o];
      const v = await frontier({ model: judge, effort: "medium", schema: obj({ better: { type: "string", enum: ["1", "2", "tie"] }, reason: { type: "string" } }), system: "You compare two answers to the same personal or business decision. Which one helps this person more to decide well? Judge substance, correctness and usefulness. Longer is not better by itself.", user: `Question:\n${get(j.i, j.base).question}\n\n=== Answer 1 ===\n${one}\n\n=== Answer 2 ===\n${two}` });
      const win = v.data.better === "tie" ? "tie" : (v.data.better === "1") !== !!j.swap ? j.base : j.other;
      appendFileSync(dir + "verdicts.jsonl", JSON.stringify({ id: j.id, case: j.i, base: j.base, other: j.other, swap: j.swap, win, reason: v.data.reason }) + "\n");
    }
  });
}
if (mode === "report") {
  const V = load("verdicts.jsonl"), A = load("answers.jsonl");
  for (const m of [...Object.keys(METHODS), "previous", "small_previous"]) {
    if (!A.some((x) => x.method === m)) continue;
    const c = V.filter((v) => v.id.startsWith("check") && v.method === m), sum = Object.keys(CHECKS).map((k) => c.filter((v) => v[k]).length), a = A.filter((x) => x.method === m);
    console.log(`${m}: ${sum.reduce((x, y) => x + y, 0)}/${c.length * 6} | ${Object.keys(CHECKS).map((k, i) => `${k} ${sum[i]}/${c.length}`).join(", ")} | mean ${Math.round(a.reduce((s, x) => s + x.answer.split(/\s+/).length, 0) / a.length)} words, ${Math.round(a.reduce((s, x) => s + x.ms, 0) / a.length / 1000)}s`);
  }
  for (const [b, o] of PAIRS) { const p = V.filter((v) => v.other === o && (v.base ?? "harness") === b); console.log(`${b} vs ${o}: ${b} ${p.filter((v) => v.win === b).length}, ${o} ${p.filter((v) => v.win === o).length}, tie ${p.filter((v) => v.win === "tie").length}`); p.filter((v) => v.win !== b).slice(0, 5).forEach((v) => console.log("  lost:", v.case, v.reason.slice(0, 260))); }
}
