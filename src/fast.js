// The fast path: three independent voices at the same time, then one writer who thinks hard. Code checks the sums.
import { evalArithmetic } from "./rnf/engine.js";
import { VIEWS } from "./brief.js";

const s = { type: "string" };
const obj = (p) => ({ type: "object", additionalProperties: false, required: Object.keys(p), properties: p });
const list = (items) => ({ type: "array", items });

export const fastViewSchema = obj({ answer: s, one_line: s });
export const expertSchema = obj({ catch: s, answer: s, one_line: s });
const CATCH = " catch: go through their facts one by one and find the one that makes the usual quick advice wrong or risky for this person: a limit, a deadline, a debt, a promise that is not in writing, a number that is smaller than it looks. Say in at most 20 plain words what it changes. Empty if truly no fact does.";
export const FAST_VIEWS = ["Expert", "For the first choice", "For the second choice"].map((name, i) => [name, `${VIEWS[i]} At most 350 words. one_line: your position in at most 14 plain words.`]);

// The answer people read. The other side gets its own place, as in a Sanskrit debate.
export const fastBriefSchema = obj({ do_this: s, why: list(s), other_side: s, next_steps: list(s), also_check: list(s), change_if: list(s), guess: s, sums: list(obj({ expression: s, value: { type: "number" } })) });
const WRITER = `You advise one person on one decision. You get their question, a worksheet whose sums were checked by code, and views written independently that contradict each other. Look at everything first and decide last. Then write the advice they will read, as a wise friend with twenty years in this field would: warm, clear, calibrated.
- do_this: one or two sentences. A clear lean that answers the question they asked. If a middle way or a cheap trial is really better than both choices, recommend that. At most one condition.
- why: three or four points. Explain the mechanism behind each: what really drives this decision, and which of their facts makes the difference. Compare the choices on the same basis: all costs, the same period, what is left at the end. If the question hides a cause that must be known first, say which causes are possible and how to tell them apart.
- other_side: two or three sentences. The best honest case for the choice you advise against, and for whom or when it would be the right one.
- next_steps: three or four actions in order that they can really do, each with how to do it. If a talk with someone decides it, give the words to say.
- also_check: three to five short points that people in this field check and outsiders forget: terms in a contract, tax, insurance, side costs, other people affected, what the person really wants, a further option.
- change_if: two findings that would turn the advice around, and what to do then.
- guess: the most important thing you had to assume.
- sums: every calculation behind a figure in your text, so that code can check it. expression = plain numbers with + - * / ( ), value = the result you wrote. Not shown to the person.
Accuracy decides whether they can trust you:
- Only use figures the person gave, sums that follow from them, and typical ranges that experts agree on, marked as typical. Never make up limits, deadlines, percentages or dates. If a limit cannot be derived, describe the finding in words.
- Every part must fit every other part. No step may undermine the recommendation, and every finding must point the logical way.
- Never state something the person did not say as a fact. Rules differ by country: say what to check.
- Never mention the worksheet, the views, "usual advice" or your method.
Write in the language of the question, words a twelve-year-old knows, whole sentences. 450 to 600 words in total. No point twice.`;
export const renderFast = (b) => [`**${b.do_this}**`, `**Why**\n${b.why.map((x) => `- ${x}`).join("\n")}`, `**The other side:** ${b.other_side}`, `**What to do now**\n${b.next_steps.map((x, n) => `${n + 1}. ${x}`).join("\n")}`, `**Also check**\n${b.also_check.map((x) => `- ${x}`).join("\n")}`, `**Change your mind if**\n${b.change_if.map((x) => `- ${x}`).join("\n")}`, `**My guess, please check:** ${b.guess}`].join("\n\n");

// Recompute what the writer calculated. Rounding to two digits or to the nearest whole number is fine.
export const wrongSums = (sums = []) => sums.flatMap(({ expression, value }) => {
  const got = evalArithmetic(expression);
  return !Number.isFinite(got) || Math.abs(got - value) <= Math.max(0.5, Math.abs(got) * 0.02) ? [] : [`${expression} is ${Math.round(got * 100) / 100}, not ${value}`];
});

// How hard the model thinks at each step, "none" leaves it out. Measured step by step in bench/ablation:
// the quality comes from independent voices first and a writer who thinks hard.
export const FAST = { expert: "medium", side: "low", write: "high" };
export const QUICK = { expert: "none", side: "none", write: "high" };

// One very slow voice does not hold up the others: once all but one are in, it gets three times as long as they took, then the work goes on.
export async function gather(jobs, patience = 3) {
  if (jobs.length < 2) return Promise.all(jobs);
  const t0 = Date.now(), done = [];
  let enough;
  const late = new Promise((resolve) => (enough = resolve));
  let timer;
  await Promise.race([Promise.all(jobs.map(async (j, i) => { done[i] = await j; if (done.filter(Boolean).length === jobs.length - 1) timer = setTimeout(enough, (Date.now() - t0) * patience); })), late]);
  clearTimeout(timer);
  return done.filter(Boolean);
}

// call({ system, user, schema, effort }) => data. onStep({ step, text }) reports progress as it happens.
export async function fast(question, { call, onStep = () => {}, effort = FAST }) {
  let open = true; // a voice that comes too late is not shown, because the answer does not use it
  const views = await gather(FAST_VIEWS.map(([name, system], i) => ({ name, system, effort: i ? effort.side : effort.expert })).filter((v) => v.effort !== "none").map(async ({ name, system, effort }) => {
    const expert = name === "Expert", v = await call({ system: system + (expert ? CATCH : ""), user: question, schema: expert ? expertSchema : fastViewSchema, effort });
    if (open) onStep({ step: name, text: v.one_line });
    if (open && v.catch) onStep({ step: "The catch", text: v.catch });
    return [name, v];
  }));
  open = false;
  if (views.length) onStep({ step: "All sides heard", text: "Now it weighs them against each other." });
  const user = `Question:\n${question}${views.map(([name, v]) => `\n\n=== ${name} ===\n${v.catch ? `The fact that matters most: ${v.catch}\n` : ""}${v.answer}`).join("")}`;
  let brief = await call({ system: WRITER, user, schema: fastBriefSchema, effort: effort.write });
  const wrong = wrongSums(brief.sums);
  if (wrong.length) brief = await call({ system: WRITER, user: `${user}\n\nYour draft:\n${renderFast(brief)}\n\nCode found wrong calculations in it:\n${wrong.map((w) => `- ${w}`).join("\n")}\n\nWrite the same answer again with the right figures, and adjust what follows from them. Keep everything else.`, schema: fastBriefSchema, effort: "low" });
  onStep({ step: "Checked by code", text: brief.sums.length ? `${brief.sums.length} ${brief.sums.length === 1 ? "calculation" : "calculations"}, ${wrong.length ? `${wrong.length} corrected` : "correct"}` : "No calculation needed" });
  return { views, brief, result: { ok: true }, markdown: renderFast(brief) };
}
