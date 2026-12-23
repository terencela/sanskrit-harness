import { frontier } from "./frontier.js";
import { callModel } from "./model.js";
import { schema } from "./schema.js";
import { SYSTEM, userPrompt } from "./prompt.js";
import { run } from "./engine.js";
import { render } from "./render.js";
import { fast } from "./fast.js";
import { BRIEF_SYSTEM, briefSchema, briefUser, renderBrief, REVIEW_SYSTEM, reviewSchema, reviewUser, reviseUser, VIEWS, viewSchema } from "./brief.js";

// Fill the ten steps, let code check and score them, retry once with the errors, then write a short answer and have it reviewed.
// fn(question) => record replaces the model in tests.
export async function reason(question, { backend = "claude", model = process.env.SANSKRIT_MODEL || "claude-sonnet-5-5", retries = 1, brief = false, deep = true, onStep, effort, fn } = {}) {
  const once = async (x) => (backend === "claude" || backend === "codex" ? await frontier({ model, ...x }) : await callModel({ backend, model, ...x })).data;
  const call = async (x) => { for (let n = 0; ; n++) try { return await once(x); } catch (e) { if (n >= 2 || !/structured ?_?output/i.test(e.message)) throw e; } }; // malformed output: two more tries
  if (brief && !deep) return fast(question, { call, onStep, effort });
  const ask = fn ?? ((q) => call({ system: SYSTEM, user: userPrompt(q), schema }));
  // Independent views run at the same time as the worksheet.
  const views = brief ? Promise.all(VIEWS.map((system) => call({ system, user: question, schema: viewSchema }).then((d) => d.answer))) : [];
  if (brief) views.catch(() => {});
  let q = question, rec, res;
  for (let i = 0; i <= retries; i++) {
    rec = await ask(q);
    res = run(rec);
    if (res.ok) break;
    q = `${question}\n\nYour previous record failed these checks, fix them:\n${res.errors.map((e) => `- ${e}`).join("\n")}`;
  }
  const out = { record: rec, result: res, markdown: render(rec, res) };
  if (brief && res.ok) {
    out.views = await views;
    const draft = renderBrief(await call({ system: BRIEF_SYSTEM, user: briefUser(question, rec, res, out.views), schema: briefSchema }));
    out.review = await call({ system: REVIEW_SYSTEM, user: reviewUser(question, draft), schema: reviewSchema });
    out.brief = await call({ system: BRIEF_SYSTEM, user: reviseUser(question, rec, res, out.views, draft, out.review), schema: briefSchema });
    out.markdown = renderBrief(out.brief);
  }
  return out;
}
export { run, render };
