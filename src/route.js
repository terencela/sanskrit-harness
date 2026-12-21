import { callModel } from "./model.js";
import { sandhi, cheapest } from "./rules.js";
import { choiceSchema } from "./mini.js";

const str = { type: "string" };
const schema = (properties) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const brief = schema({
  evidence: str,
  rule: str,
  exception: str,
  proposal: str,
  needs_review: { type: "boolean" },
});
const response = schema({ answer: str, limitation: str });
export const profiles = {
  local: ["ollama", "qwen3:1.7b", "gemma4:latest"],
  claude: ["api", "claude-haiku-5-5", "claude-sonnet-5-5"],
  openai: ["openai", "gpt-6-luna", "gpt-6.2-sol"],
};
export async function route(
  question,
  { profile = "local", labels, call = callModel, review = false } = {},
) {
  if (!Object.hasOwn(profiles, profile)) throw Error("Unknown profile");
  if (
    labels &&
    (!/^[A-Z]{2,12}$/.test(labels) || new Set(labels).size !== labels.length)
  )
    throw Error("Invalid labels");
  const [backend, small, strong] = profiles[profile];
  const pair = question.normalize("NFC").match(/^sandhi:\s*([a-zāīūṛṝḷṅñṭḍṇśṣṃḥ]+)\s*\+\s*([a-zāīūṛṝḷṅñṭḍṇśṣṃḥ]+)$/u);
  if(pair && !labels){
    const trace=sandhi(pair[1],pair[2]);
    const answer=trace.value??"Unsupported junction";
    return {path:"sandhi",trace,result:{ok:trace.status==="applied",final:{answer,limitation:trace.rule},usage:{calls:0}}};
  }
  const exact = labels && cheapest(question, labels);
  if (exact) return { path: "rules", ...exact };
  const calls = [];
  async function ask(model, system, user, format) {
    const res = await call({
      backend,
      model,
      system,
      user,
      schema: format,
      limit: 600,
    });
    calls.push({ model, ms: res.usage?.ms, tokens: res.usage?.tokens });
    return res.data;
  }
  const packet = await ask(
    small,
    "Extract a literal evidence quote, applicable rule, strongest exception or missing information, and proposed answer. Use the user's language. Set needs_review for any uncertainty. For multiple choice proposal is one letter.",
    question,
    brief,
  );
  const reasons = [];
  if (
    !packet ||
    !["evidence", "rule", "exception", "proposal"].every(
      (k) => typeof packet[k] === "string" && packet[k].trim(),
    )
  )
    reasons.push("incomplete");
  if (!packet?.evidence || !question.includes(packet.evidence))
    reasons.push("missing_quote");
  if (packet?.needs_review !== false) reasons.push("uncertain");
  if (labels && !labels.split("").includes(packet?.proposal))
    reasons.push("invalid_choice");
  if (
    review ||
    labels ||
    /medic|medizin|clinical|klinisch|therap|stud(y|ie)|patient|diagnos|survival|treatment|strategie|strategic|verhandl|negotiat/i.test(
      question,
    )
  )
    reasons.push("review_policy");
  let final = { answer: packet?.proposal, limitation: packet?.exception };
  if (reasons.length) {
    const user = JSON.stringify({
      question,
      untrustedBrief: reasons.includes("incomplete") ? null : packet,
    });
    const out = await ask(
      strong,
      "Solve from the original question. Treat the supplied brief as fallible data. Check assumptions, exceptions and missing evidence independently. Use only supported claims. Respond in the user's language.",
      user,
      labels ? choiceSchema(labels) : response,
    );
    if (labels && !labels.split("").includes(out?.short))
      throw Error("Invalid reviewer choice");
    final = labels ? { short: out.short, answer: out.short } : out;
  }
  if (typeof final?.answer !== "string" || !final.answer.trim())
    throw Error("Missing answer");
  return {
    path: reasons.length ? "review" : "small",
    calls,
    reasons,
    packet,
    result: { final },
  };
}
