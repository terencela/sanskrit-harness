// The short answer people read. Written from the checked record, in words a twelve-year-old understands.
const s = { type: "string" };
export const briefSchema = {
  type: "object", additionalProperties: false,
  required: ["do_this", "why", "next_steps", "guess", "could_go_wrong", "change_if"],
  properties: { do_this: s, why: { type: "array", items: s }, next_steps: { type: "array", items: s }, guess: s, could_go_wrong: s, change_if: { type: "array", items: s } },
};
export const BRIEF_SYSTEM = `You advise one person on one decision. You get their question, a checked worksheet (facts, assumptions, options, usual rules and their exceptions, scores, calculations) and several views written independently before anything was decided. Look at everything first and decide last. Then write the advice they will read.
- Speak to them as "you", in the language of the question. Words a twelve-year-old knows. Short sentences. No jargon, no option ids, no talk of criteria, weights or scores.
- The views are raw material and contradict each other. Take over their most useful specifics where they hold: realistic figures and time frames, named methods or resources, the best argument of the side you reject. Leave out what is doubtful.
- do_this: the recommendation in one or two sentences. Specific enough to act on. Follow the winning option. If the winner needs a condition or a limit, say it with a number or a date.
- why: two to four points. Each ties to something they told you. Use the checked calculations: the number that surprises most comes first, with what it means for them.
- next_steps: two to four concrete actions in order, first one doable this week. Include how to find out the unknown that matters most, and the words to say if a talk with someone is needed.
- guess: the most important thing you assumed and did not know.
- could_go_wrong: the most likely way this advice fails, and what to do then.
- change_if: one to three concrete findings that would change the advice, each with the option it points to and a threshold where possible.
If one of their facts breaks the usual advice, say so in plain words; if none does, do not claim it. One consistent line: the steps fit the recommendation and no step undermines another. Be honest about a close call. Leave out anything that does not help them decide.`;

export const briefUser = (question, rec, res, views = []) => `Question:\n${question}\n\nWorksheet:\n${JSON.stringify({ facts: rec.facts, assumptions: rec.assumptions, unknowns: rec.unknowns, calculations: rec.key_numbers ?? [], objection: rec.objection, options: rec.options.map(({ id, name, summary, pros, cons }) => ({ id, name, summary, pros, cons })), tests: rec.tests, flip_conditions: rec.flip_conditions })}\n\nResult computed by code:\n${JSON.stringify({ usual_rules_and_exceptions: (res.rules ?? []).map((r) => ({ says: r.says, exception_to: r.exception_to || undefined, because: r.exception_to ? rec.facts[r.because_fact - 1] : undefined, stands: r.stands })), ruled_out: res.struck ?? [], winner: res.chosen, ranking: res.ranked.map((r) => ({ id: r.id, name: r.name, score: r.utility })), close_call: res.confidence.margin < 0.05 })}${views.map((v, i) => `\n\n=== View ${i + 1} ===\n${v}`).join("")}`;

// Several views first, the decision last. Each view is a full answer written on its own, before anything is decided.
export const viewSchema = { type: "object", additionalProperties: false, required: ["answer"], properties: { answer: s } };
export const VIEWS = [
  "You have worked for twenty years in exactly the field of this question. Give your full advice: what usually goes wrong here, what outsiders do not know, realistic figures and durations, names of proven methods or resources, and a clear recommendation.",
  "You are the most capable supporter of the FIRST choice in this question. Make the strongest honest case for it: why it wins here, how to do it well, how to handle its risks. Then name the finding that would make you give it up.",
  "You are the most capable supporter of the SECOND choice in this question. Make the strongest honest case for it: why it wins here, how to do it well, how to handle its risks. Then name the finding that would make you give it up.",
];
// A second reader looks for mistakes and blind spots before the answer goes out.
const a = { type: "array", items: s };
export const reviewSchema = { type: "object", additionalProperties: false, required: ["mistakes", "invented", "missing", "unfair"], properties: { mistakes: a, invented: a, missing: a, unfair: a } };
export const REVIEW_SYSTEM = `You have twenty years of experience in exactly the field of this decision. A colleague drafted advice. Check it before it goes to the person.
- mistakes: redo every calculation and comparison in the draft. Name each wrong or misleading one with the right figure. Check units, per person versus total, per month versus per year, and costs that were left out.
- invented: anything stated as fact that the person never said.
- missing: the two or three points that experienced people in this field would raise first and the draft leaves out. Think of the real cause behind the question, hidden costs, common traps, contracts, other people affected, timing, and a middle way. Give the point itself, with a typical figure if you are sure of it.
- unfair: where the draft undersells the option it advises against, or avoids the actual question.
Only real points. Empty lists are fine.`;
export const reviewUser = (question, text) => `Question:\n${question}\n\nDraft advice:\n${text}`;
export const reviseUser = (question, rec, res, views, text, review) => `${briefUser(question, rec, res, views)}\n\nYour draft:\n${text}\n\nReview by an experienced colleague:\n${JSON.stringify(review)}\n\nWrite the final advice. Correct every mistake, drop what was invented, and work the missing points that matter into the right place. If the review shows that the recommendation needs a limit or a better version, say so in do_this. Answer the actual question clearly. Keep it tight: cut whatever does not help.`;

const list = (a, n) => a.map((x, i) => `${n ? `${i + 1}.` : "-"} ${x}`).join("\n");
export const renderBrief = (b) => [`**${b.do_this}**`, `**Why**\n${list(b.why)}`, `**What to do now**\n${list(b.next_steps, true)}`, `**My guess, please check:** ${b.guess}`, `**What could go wrong:** ${b.could_go_wrong}`, `**Change your mind if**\n${list(b.change_if)}`].join("\n\n");
