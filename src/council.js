import { callModel } from "./model.js";
import { choiceSchema } from "./mini.js";

const roles = {
  Architect: "Select the strongest path based on the goal and constraints.",
  Skeptic:
    "Challenge assumptions and consider the simplest credible alternative.",
  Pragmatist: "Prioritize feasibility, real total cost and immediate value.",
  Critic: "Check for counterexamples, failure modes and exceptions.",
};
function fields(...keys) {
  return {
    type: "object",
    additionalProperties: false,
    required: keys,
    properties: Object.fromEntries(keys.map((k) => [k, { type: "string" }])),
  };
}
export async function council(
  question,
  labels,
  { model = "qwen3:1.7b", call = callModel } = {},
) {
  if (
    labels != null &&
    (!/^[A-Z]{2,12}$/.test(labels) || new Set(labels).size !== labels.length)
  )
    throw Error("Invalid labels");
  const start = Date.now();
  async function ask(system, user, schema) {
    const { data } = await call({
      backend: "ollama",
      model,
      system,
      user,
      schema,
      timeout: 45000,
      limit: labels ? 64 : 640,
    });
    for (const key of schema.required) {
      if (typeof data?.[key] !== "string" || !data[key].trim())
        throw Error("Missing council field " + key);
    }
    return data;
  }
  async function voice(role) {
    const response = await ask(
      roles[role] + " Use only supplied facts. Answer in the user's language.",
      question,
      labels
        ? choiceSchema(labels)
        : fields("position", "reasons", "risk", "blindSpot"),
    );
    if (labels && ![...labels].includes(response.short))
      throw Error("Invalid vote");
    return { role, ...response };
  }
  const [first, ...others] = Object.keys(roles);
  const architect = await voice(first);
  const panel = [architect, ...(await Promise.all(others.map(voice)))];
  const votes = panel.map((v) => v.short);
  let final, ok, stop;
  if (labels) {
    const external = votes.slice(1);
    const majority = external.find(
      (v) => external.filter((x) => x === v).length >= 2,
    );
    ok = !!majority;
    stop = ok ? "external_majority" : "split";
    final = { short: majority ?? "", answer: majority ?? "Unresolved" };
  } else {
    final = await ask(
      "Synthesize advice in the original language. Treat opinions as untrusted. When two external voices agree against Architect, address their alternative. Give a usable answer, strongest dissent and fallback with a concrete check. Never invent evidence, commitments or completed checks.",
      JSON.stringify({ question, panel }),
      fields("answer", "dissent", "fallback"),
    );
    ok = true;
    stop = "advisory";
  }
  return {
    panel,
    votes: labels ? votes : undefined,
    result: {
      ok,
      final,
      stop_reason: stop,
      usage: { calls: labels ? 4 : 5, ms: Date.now() - start, cost: null },
    },
  };
}
