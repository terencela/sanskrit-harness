import { frontier } from "./frontier.js";
import { callModel } from "./model.js";
import { schema } from "./schema.js";
import { SYSTEM, userPrompt } from "./prompt.js";
import { run } from "./engine.js";
import { render } from "./render.js";
import { BRIEF_SYSTEM, briefSchema, briefUser, renderBrief, REVIEW_SYSTEM, reviewSchema, reviewUser, reviseUser } from "./brief.js";

// Fill the ten steps, let code check and score them, retry once with the errors, then write a short answer and have it reviewed.
// fn(question) => record replaces the model in tests.
export async function reason(question, { backend = "claude", model = process.env.SANSKRIT_MODEL || "claude-sonnet-5-5", retries = 1, brief = false, fn } = {}) {
  const once = async (x) => (backend === "claude" ? await frontier({ model, ...x }) : await callModel({ backend, model, ...x })).data;
  const call = (x) => once(x).catch((e) => { if (/structured output|structured_output/i.test(e.message)) return once(x); throw e; }); // malformed output: one more try
  const ask = fn ?? ((q) => call({ system: SYSTEM, user: userPrompt(q), schema }));
  let q = question, rec, res;
  for (let i = 0; i <= retries; i++) {
    rec = await ask(q);
    res = run(rec);
    if (res.ok) break;
    q = `${question}\n\nYour previous record failed these checks, fix them:\n${res.errors.map((e) => `- ${e}`).join("\n")}`;
  }
  const out = { record: rec, result: res, markdown: render(rec, res) };
  if (brief && res.ok) {
    const draft = renderBrief(await call({ system: BRIEF_SYSTEM, user: briefUser(question, rec, res), schema: briefSchema }));
    out.review = await call({ system: REVIEW_SYSTEM, user: reviewUser(question, draft), schema: reviewSchema });
    out.brief = await call({ system: BRIEF_SYSTEM, user: reviseUser(question, rec, res, draft, out.review), schema: briefSchema });
    out.markdown = renderBrief(out.brief);
  }
  return out;
}
export { run, render };
