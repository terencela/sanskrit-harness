import { cheapest } from "./rules.js";
import { callModel } from "./model.js";

const string = { type: "string" };
function object(properties) {
  return {
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  };
}
const candidate = object({
  quote: string,
  alternative: string,
  reason: string,
  answer: string,
  short: string,
});
const review = object({
  challenge: string,
  verdict: { type: "string", enum: ["pass", "fail", "uncertain"] },
  correction: string,
});
const instructions = [
  "Solve the request in its language. Use only supplied facts. For messages acknowledge impact, never invent work in progress, reasons, dates or promises. Only commit to explicitly authorized steps. Quote one relevant exact substring of the request. Give a distinct alternative, a concise justification, usable answer and short answer. Put the complete usable response in answer, and a short summary in short.",
  "Independently solve from the original input. Look for a counterexample and check constraints, totals and missing data. Quote a literal excerpt. Put the complete usable response in answer, and a short summary in short.",
];
const audit =
  "Check candidate against the request and independent assessment. Test the strongest counterexample. Fail unsupported claims, wrong totals, lost constraints, misleading wording or contradictions between answer and short. For studies distinguish observation from causation and measured endpoints. For messages fail any invented work status, timeline, cause or commitment. Compare each claim with the original request. Give a concrete challenge, verdict and correction if needed.";
const normalize = (s) => s.trim().replace(/\s+/g, " ").toLowerCase();

export async function mini(
  question,
  {
    model = "qwen3:1.7b",
    maxRounds = 1,
    call = callModel,
    timeout = 90000,
  } = {},
) {
  if (!Number.isInteger(maxRounds) || maxRounds < 0 || maxRounds > 4)
    throw Error("Invalid revision limit");
  const start = Date.now();
  const history = [];
  async function ask(kind, system, user, schema) {
    const remaining = timeout - (Date.now() - start);
    if (remaining <= 0) throw Error("Mini deadline exceeded");
    const result = await call({
      kind,
      backend: "ollama",
      model,
      system,
      user,
      schema,
      timeout: remaining,
      limit: 512,
    });
    history.push({ kind, ms: result.usage?.ms, tokens: result.usage?.tokens });
    const data = result.data;
    for (const [key, field] of Object.entries(schema.properties)) {
      if (
        typeof data?.[key] !== "string" ||
        (field.enum && !field.enum.includes(data[key]))
      )
        throw Error("Invalid " + kind + " field " + key);
    }
    return data;
  }
  let draft = await ask("draft", instructions[0], question, candidate);
  const independent = await ask("blind", instructions[1], question, candidate);
  const seen = new Set();
  let errors,
    critic,
    round = 0,
    stop;
  for (;;) {
    const context = { question, draft, independent };
    critic = await ask("review", audit, JSON.stringify(context), review);
    errors = [];
    if (!Object.values(draft).every((s) => s.trim()))
      errors.push("Missing answer or supporting detail");
    if (!normalize(question).includes(normalize(draft.quote)))
      errors.push("Use an exact quote from the question");
    if (critic.verdict !== "pass" || !critic.challenge.trim())
      errors.push(critic.correction || "Review unresolved");
    if (
      /^[a-z][.)]?$/i.test(draft.answer.trim()) &&
      !/\b[A-Z][.)]\s/.test(question)
    )
      errors.push("Give the complete requested text in answer");
    const letter = (s) => normalize(s).replace(/[.*]/g, "");
    if (
      /^[a-z]$/.test(letter(independent.short)) &&
      letter(draft.short) !== letter(independent.short)
    )
      errors.push("Independent choice disagrees");
    if (!errors.length) {
      stop = "reviewed";
      break;
    }
    if (round >= maxRounds) {
      stop = "budget";
      break;
    }
    const signature = JSON.stringify(draft);
    if (seen.has(signature)) {
      stop = "no_progress";
      break;
    }
    seen.add(signature);
    draft = await ask(
      "revise",
      instructions[0] +
        " Correct only supported errors. Preserve original constraints.",
      JSON.stringify({ ...context, critic, errors }),
      candidate,
    );
    round++;
  }
  return {
    draft,
    independent,
    critic,
    result: {
      ok: stop === "reviewed",
      final: { answer: draft.answer, short: draft.short },
      errors,
      stop_reason: stop,
      rounds: round,
      history,
      usage: { calls: history.length, ms: Date.now() - start, cost: null },
    },
  };
}

export const choiceSchema = (labels) =>
  object({ short: { type: "string", enum: [...labels] } });

export async function choose(
  question,
  labels,
  { model = "qwen3:1.7b", call = callModel } = {},
) {
  if (!/^[A-Z]{2,12}$/.test(labels) || new Set(labels).size !== labels.length)
    throw Error("Use distinct uppercase choice labels");
  const exact = cheapest(question,labels);
  if (exact) return exact;
  const schema = choiceSchema(labels);
  const votes = [];
  const start = Date.now();
  for (const system of [
    "",
    "Check all hard constraints before selecting one answer.",
    "Try to disprove each candidate. Select the best supported answer.",
  ]) {
    const response = await call({
      backend: "ollama",
      model,
      system,
      user: question,
      schema,
      limit: 64,
      timeout: 30000,
    });
    const vote = response.data?.short;
    if (![...labels].includes(vote)) throw Error("Invalid choice");
    votes.push(vote);
  }
  const winner = votes.find(
    (label) => votes.filter((v) => v === label).length >= 2,
  );
  return {
    votes,
    result: {
      ok: !!winner,
      final: { answer: winner ?? "Unresolved", short: winner ?? "" },
      errors: winner ? [] : ["No majority"],
      stop_reason: winner ? "majority" : "disagreement",
      usage: { calls: 3, ms: Date.now() - start, cost: null },
    },
  };
}
