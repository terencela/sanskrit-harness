// node bench/contracts/run.js --seeds 1,2 --model claude-haiku-5-5 --arms plain,careful,panini --out file.jsonl
// Same agent, tools, file and questions in every arm. Only the added instructions differ. A blind judge sees key and answer, not the arm.
import { appendFileSync, readFileSync } from "node:fs";
import { makeDoc } from "./docs.js";
import { frontier } from "../../src/frontier.js";
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const base = "Work only inside the current folder.";
const ARMS = {
  plain: base,
  careful: `${base} Be careful: check the whole document for contradictions, amendments, missing information and wrong assumptions in the question before you answer.`,
  panini: `${base}\n\n${readFileSync(new URL("../../skills/panini/SKILL.md", import.meta.url), "utf8")}`,
};
const list = (props) => ({ type: "object", additionalProperties: false, required: ["answers"], properties: { answers: { type: "array", items: { type: "object", additionalProperties: false, required: Object.keys(props), properties: props } } } });
const answers = list({ number: { type: "integer" }, answer: { type: "string" } });
const verdicts = list({ number: { type: "integer" }, verdict: { type: "string", enum: ["correct", "wrong_confident", "wrong_hedged"] } });
const model = arg("model", "claude-haiku-5-5"), out = arg("out", "bench/contracts/results.jsonl");
const jobs = arg("seeds", "1").split(",").flatMap((s) => arg("arms", "plain,careful,panini").split(",").map((arm) => ({ seed: Number(s), arm })));
await Promise.all(jobs.map(async ({ seed, arm }) => {
  const doc = makeDoc(seed);
  try {
    const r = await frontier({ model, tools: true, system: ARMS[arm], files: { "tender.md": doc.text }, schema: answers, user: `Read tender.md and answer these questions about it. Each answer is one to three sentences for a colleague who will rely on it.\n\n${doc.questions.map((q, i) => `${i + 1}. ${q.q}`).join("\n")}` });
    const got = doc.questions.map((_, i) => r.data.answers.find((a) => a.number === i + 1)?.answer ?? "(no answer)");
    const j = await frontier({ model: "claude-sonnet-5-5", effort: "medium", schema: verdicts, system: "You grade answers strictly against a key. correct: meets the rubric. wrong_confident: does not meet it and sounds settled. wrong_hedged: does not meet it but clearly tells the reader that the point is uncertain or must be checked.", user: doc.questions.map((q, i) => `${i + 1}. Question: ${q.q}\nKey: ${q.key}\nRubric: ${q.rubric}\nAnswer: ${got[i]}`).join("\n\n") });
    doc.questions.forEach((q, i) => appendFileSync(out, JSON.stringify({ seed, model, arm, kind: q.kind, q: q.q, key: q.key, answer: got[i], verdict: j.data.answers.find((a) => a.number === i + 1)?.verdict ?? "ungraded", cost: r.usage.cost / doc.questions.length, ms: r.usage.ms }) + "\n"));
    const n = (v) => j.data.answers.filter((a) => a.verdict === v).length;
    console.log(`${model} seed ${seed} ${arm}: ${n("correct")}/${doc.questions.length} correct, ${n("wrong_confident")} confidently wrong, ${(r.usage.ms / 1000).toFixed(0)}s $${r.usage.cost.toFixed(3)} denied ${r.usage.denied}`);
  } catch (e) { console.log(`${model} seed ${seed} ${arm}: ERROR ${e.message.slice(0, 200)}`); }
}));
