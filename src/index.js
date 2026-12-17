import { backends } from "./backends.js";
import { run } from "./engine.js";
import { render } from "./render.js";

// Ask, check, and retry once with the errors fed back if the record fails the checks.
export async function reason(question, { backend = "claude", model, retries = 1, fn } = {}) {
  const call = fn ?? backends[backend];
  if (!call) throw new Error(`unknown backend ${backend}`);
  let q = question, rec, res;
  for (let i = 0; i <= retries; i++) {
    rec = await call(q, { model });
    res = run(rec);
    if (res.ok) break;
    q = `${question}\n\nYour previous record failed these checks, fix them:\n${res.errors.map((e) => `- ${e}`).join("\n")}`;
  }
  return { record: rec, result: res, markdown: render(rec, res) };
}
export { run, render };
