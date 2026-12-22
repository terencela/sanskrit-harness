// The fast path: everything that can happen at the same time does, code repairs instead of asking again,
// and the rewrite only happens when the reviewer finds a real mistake.
import { evalArithmetic } from "./rnf/engine.js";
import { schema } from "./schema.js";
import { run } from "./engine.js";
import { reviewUser, VIEWS } from "./brief.js";

const s = { type: "string" };
const obj = (p) => ({ type: "object", additionalProperties: false, required: Object.keys(p), properties: p });
const list = (items) => ({ type: "array", items });

// The same methods as the full record (usual rules and exceptions, roles, carried conditions), only the parts that change a decision.
const P = schema.properties;
export const shortSchema = obj({
  facts: P.facts, assumptions: P.assumptions, left_behind: s,
  usual_advice: s, catch_fact: { type: "integer" }, catch: s,
  key_numbers: P.key_numbers, rules: P.rules, conditions: P.conditions,
  criteria: list(obj({ name: s, weight: { type: "number" } })),
  options: list(obj({ id: s, name: s, summary: s, scores: list({ type: "number" }) })),
  unknowns: P.unknowns, flip_conditions: P.flip_conditions,
});
export const SHORT_SYSTEM = `You prepare a decision for someone else. Fill the record. Be brief: short phrases, no filler, the user's language.
- facts: only what the user said. assumptions: at most three things you had to guess.
- left_behind: who or what is given up or could be hurt, including people the user did not mention. One sentence.
- usual_advice: what most people would answer at once, in one sentence.
- catch_fact and catch: go through the facts one by one and find the one that makes the usual advice wrong or risky for this person: a limit, a deadline, a debt, a promise that is not in writing, a number that is smaller than it looks. catch_fact = its number, counted from 1. catch = what it changes, in at most 18 plain words. Only if truly no fact does this: 0 and "".
- key_numbers: the two to four calculations this decision hangs on, with the user's own numbers: what is left over, how long money lasts, worth per year, break-even. Compare the options on the same basis. expression = plain numbers with + - * / ( ), value = the result, meaning = what it says, without repeating the value.
- rules: two or three usual rules for this kind of decision, ids R1, R2. If there is a catch, add it as the exception: exception_to = the id of the usual rule it beats, because_fact = the number of that fact, counted from 1. Usual rules have exception_to "" and because_fact 0. Never invent an exception. favors = option ids.
- conditions: hard limits the user stated, from_fact = the number of the fact, broken_by = ids of options that break them. Often empty.
- options: three or four that really differ, ids H1, H2. Include a cheap way to test or a better version of what the user has in mind.
- criteria: three or four with weights. scores = one number from 0 to 1 per criterion, in the same order as the criteria, higher is better.
- unknowns: at most three. flip_conditions: two or three findings that would change the decision, would_favor = an option id.`;

export const fastViewSchema = obj({ answer: s, one_line: s });
export const FAST_VIEWS = ["Expert", "For the first choice", "For the second choice"].map((name, i) => [name, `${VIEWS[i]} At most 350 words. one_line: your position in at most 14 plain words.`]);

export const fastReviewSchema = obj({ one_line: s, fixes: list(obj({ quote: s, better: s })), missing: list(s), serious: { type: "boolean" } });
export const FAST_REVIEW_SYSTEM = `You have twenty years of experience in exactly the field of this decision. Check a draft before it goes to the person.
- fixes: redo every calculation and comparison. For each sentence that is wrong, misleading or states something the person never said: quote = that sentence copied exactly from the draft, better = the corrected sentence that replaces it, same language and tone. Only real mistakes. Look above all for parts that contradict each other (thresholds, deadlines, steps that undermine the recommendation), conclusions that point the wrong way, and figures an expert would call unrealistic.
- missing: at most two points an expert would raise first and the draft leaves out. Give the point itself.
- serious: true only if the recommendation itself is wrong or a missing point would change it. Otherwise false; your fixes are put in directly.
- one_line: your verdict in at most 16 plain words.
Empty lists are fine.`;

// Code repairs what it can prove, so the model does not have to answer twice.
export function repair(short) {
  const facts = short.facts.length, fixed = [];
  const key_numbers = short.key_numbers.flatMap((k) => {
    const got = evalArithmetic(k.expression);
    if (!Number.isFinite(got)) { fixed.push(`dropped "${k.expression}"`); return []; }
    if (Math.abs(got - k.value) > Math.max(0.051, Math.abs(got) * 0.01)) { fixed.push(`${k.expression} is ${Math.round(got * 100) / 100}, not ${k.value}`); return [{ ...k, value: Math.round(got * 100) / 100, corrected: true }]; }
    return [k];
  });
  const isFact = (n) => Number.isInteger(n) && n >= 1 && n <= facts;
  const found = isFact(short.catch_fact) && short.catch; // a catch needs a fact the person gave
  const ids = new Set(short.options.map((o) => o.id));
  let rules = short.rules.map((r) => ({ ...r, favors: r.favors.filter((x) => ids.has(x)) }));
  for (let n = -1; n !== rules.length; ) { // dropping one exception can orphan the next
    n = rules.length;
    rules = rules.filter((r) => { const keep = !r.exception_to || (isFact(r.because_fact) && rules.some((x) => x.id === r.exception_to)); if (!keep) fixed.push(`dropped exception ${r.id}`); return keep; });
  }
  const conditions = short.conditions.filter((c) => isFact(c.from_fact)).map((c) => ({ ...c, broken_by: c.broken_by.filter((x) => ids.has(x)) }));
  const record = {
    ...short, catch: found ? short.catch : "", catch_fact: found ? short.catch_fact : 0, key_numbers, rules, conditions, goal: "Decide", structure: {}, tests: { contradictions: [], exceptions: [], failure_cases: [] },
    criteria: short.criteria.map((c) => ({ ...c, why: "" })), options: short.options.map((o) => ({ ...o, pros: [], cons: [], scores: short.criteria.map((c, i) => ({ criterion: c.name, score: o.scores[i] ?? 0.5 })) })), final_answer: { answer: "", why: "" },
  };
  return { record, fixed };
}

const writerUser = (question, record, res, views) => `Question:\n${question}\n\nWorksheet:\n${JSON.stringify({
  facts: record.facts, assumptions: record.assumptions, left_behind: record.left_behind, usual_advice: record.usual_advice, the_catch: record.catch ? { fact: record.facts[record.catch_fact - 1], changes: record.catch } : undefined, unknowns: record.unknowns.map((u) => u.question),
  calculations_checked_by_code: record.key_numbers.map(({ meaning, expression, value }) => ({ meaning, calculation: `${expression} = ${value}` })),
  rules: res.rules.map((r) => ({ says: r.says, because: r.exception_to ? record.facts[r.because_fact - 1] : undefined, stands: r.stands })),
  options: res.ranked.map((r) => ({ name: r.name, summary: record.options.find((o) => o.id === r.id).summary, score: r.utility })), ruled_out: res.struck, would_change_it: record.flip_conditions.map((f) => f.information),
})}\n\nThe options are ranked by code, best first.${res.confidence.margin < 0.05 ? " It is a close call." : ""}${views.map(([name, v]) => `\n\n=== ${name} ===\n${v.answer}`).join("")}`;

// The answer people read. The other side gets its own place, as in a Sanskrit debate.
export const fastBriefSchema = obj({ do_this: s, why: list(s), other_side: s, next_steps: list(s), also_check: list(s), change_if: list(s), guess: s });
const WRITER = `You advise one person on one decision. You get their question, a worksheet whose sums were checked by code, and views written independently that contradict each other. Look at everything first and decide last. Then write the advice they will read, as a wise friend with twenty years in this field would: warm, clear, calibrated.
- do_this: one or two sentences. A clear lean that answers the question they asked. If a middle way or a cheap trial is really better than both choices, recommend that. At most one condition.
- why: three or four points. Explain the mechanism behind each: what really drives this decision, and which of their facts makes the difference. Compare the choices on the same basis: all costs, the same period, what is left at the end. If the question hides a cause that must be known first, say which causes are possible and how to tell them apart.
- other_side: two or three sentences. The best honest case for the choice you advise against, and for whom or when it would be the right one.
- next_steps: three or four actions in order that they can really do, each with how to do it. If a talk with someone decides it, give the words to say.
- also_check: three to five short points that people in this field check and outsiders forget: terms in a contract, tax, insurance, side costs, other people affected, what the person really wants, a further option.
- change_if: two findings that would turn the advice around, and what to do then.
- guess: the most important thing you had to assume.
Accuracy decides whether they can trust you:
- Only use figures the person gave, sums that follow from them, and typical ranges that experts agree on, marked as typical. Never make up limits, deadlines, percentages or dates. If a limit cannot be derived, describe the finding in words.
- Every part must fit every other part. No step may undermine the recommendation, and every finding must point the logical way.
- Never state something the person did not say as a fact. Rules differ by country: say what to check.
- Never mention the worksheet, the views, "usual advice" or your method.
Write in the language of the question, words a twelve-year-old knows, whole sentences. 450 to 600 words in total. No point twice.`;
export const renderFast = (b) => [`**${b.do_this}**`, `**Why**\n${b.why.map((x) => `- ${x}`).join("\n")}`, `**The other side:** ${b.other_side}`, `**What to do now**\n${b.next_steps.map((x, n) => `${n + 1}. ${x}`).join("\n")}`, `**Also check**\n${b.also_check.map((x) => `- ${x}`).join("\n")}`, `**Change your mind if**\n${b.change_if.map((x) => `- ${x}`).join("\n")}`, `**My guess, please check:** ${b.guess}`].join("\n\n");

// The reviewer's corrected sentences go straight into the draft.
export function applyFixes(brief, fixes) {
  let n = 0;
  const swap = (t) => fixes.reduce((x, f) => (f.quote.length > 12 && f.better && x.includes(f.quote) ? (n++, x.replace(f.quote, () => f.better)) : x), t);
  const out = Object.fromEntries(Object.entries(brief).map(([k, v]) => [k, Array.isArray(v) ? v.map(swap) : swap(v)]));
  return { brief: out, n };
}

// How hard the model thinks at each step. Views and the answer get the most: that is where the quality comes from.
export const EFFORT = { sheet: "low", expert: "high", side: "high", write: "high", review: "low" };

// One very slow voice does not hold up the others: once all but one are in, it gets as long again as they took, then the work goes on.
export async function gather(jobs, patience = 1) {
  const t0 = Date.now(), done = [];
  let enough;
  const late = new Promise((resolve) => (enough = resolve));
  let timer;
  await Promise.race([Promise.all(jobs.map(async (j, i) => { done[i] = await j; if (done.filter(Boolean).length === jobs.length - 1) timer = setTimeout(enough, (Date.now() - t0) * patience); })), late]);
  clearTimeout(timer);
  return done.filter(Boolean);
}

// call({ system, user, schema, effort }) => data. onStep({ step, text }) reports progress as it happens.
export async function fast(question, { call, onStep = () => {}, effort = EFFORT }) {
  const worksheet = async (extra = "") => repair(await call({ system: SHORT_SYSTEM, user: `Question:\n${question}${extra}`, schema: shortSchema, effort: effort.sheet }));
  const [first, views] = await Promise.all([
    worksheet().then((w) => { onStep({ step: "The catch", text: w.record.catch || "No fact breaks the usual advice here." }); return w; }),
    gather(FAST_VIEWS.map(async ([name, system], i) => { const v = await call({ system, user: question, schema: fastViewSchema, effort: i ? effort.side : effort.expert }); onStep({ step: name, text: v.one_line }); return [name, v]; })),
  ]);
  let { record, fixed } = first, res = run(record);
  if (!res.ok) { ({ record, fixed } = await worksheet(`\n\nAvoid these mistakes from your last try:\n${res.errors.map((e) => `- ${e}`).join("\n")}`)); res = run(record); }
  if (!res.ok) return { record, result: res, views, markdown: "" };
  onStep({ step: "Checked by code", text: `${record.key_numbers.length} calculations${fixed.length ? `, repaired: ${fixed.join("; ")}` : ", all correct"}` });
  const user = writerUser(question, record, res, views);
  let brief = await call({ system: WRITER, user, schema: fastBriefSchema, effort: effort.write });
  onStep({ step: "First draft", text: brief.do_this });
  if (effort.review === "none") return { record, result: res, views, brief, markdown: renderFast(brief) };
  const review = await call({ system: FAST_REVIEW_SYSTEM, user: reviewUser(question, renderFast(brief)), schema: fastReviewSchema, effort: effort.review });
  if (review.serious) {
    onStep({ step: "Reviewer objects", text: review.one_line });
    brief = await call({ system: WRITER, user: `${user}\n\nYour draft:\n${renderFast(brief)}\n\nReview by an experienced colleague:\n${JSON.stringify(review)}\n\nWrite the final advice. Use the fixes and work in the missing points that matter. Keep what was good.`, schema: fastBriefSchema, effort: effort.write });
  } else {
    const fixedDraft = applyFixes(brief, review.fixes);
    brief = fixedDraft.brief;
    onStep({ step: fixedDraft.n ? `Reviewer corrects ${fixedDraft.n} ${fixedDraft.n === 1 ? "sentence" : "sentences"}` : "Reviewer agrees", text: review.one_line });
  }
  return { record, result: res, views, review, brief, markdown: renderFast(brief) };
}
