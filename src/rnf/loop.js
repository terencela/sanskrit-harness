import { callModel } from "../model.js";
import { draftSchema, criticSchema, respondSchema, STEPS } from "./schema.js";
import { DRAFT_SYSTEM, CRITIC_SYSTEM, REVISE_SYSTEM, RESPOND_SYSTEM, user, criticUser, reviseUser, respondUser } from "./prompts.js";
import { analyse, assess, remainingUncertainty, signature, handoff } from "./engine.js";
import { budgetFor, META_RULES } from "./rules.js";

// Loop: goal → evidence → structure → options → criteria → test → update ↺ → decision → verification
// `call` is injectable for tests: ({kind, system, user, schema}) => {data, usage}
export async function reason(question, { backend = "claude", model, research = false, maxRounds, strictRespond = false, call } = {}) {
  if (!["claude","api","ollama"].includes(backend)) throw Error("Unsupported backend");
  if (maxRounds != null && (!Number.isInteger(maxRounds) || maxRounds < 0 || maxRounds > 4)) throw Error("Rounds must be 0 to 4");
  const usage = { cost: 0, costKnown: true, ms: 0, calls: 0 };
  const go = async (kind, system, userText, schema) => {
    const r = await (call ?? ((x) => callModel({ backend, model, research: research && x.kind !== "respond", ...x })))({ kind, system, user: userText, schema });
    validate(r.data, schema, kind);
    usage.calls++; usage.ms += r.usage?.ms ?? 0;
    if (r.usage?.cost == null) usage.costKnown = false; else usage.cost += r.usage.cost;
    return r.data;
  };
  const history = [];
  let rec = await go("draft", DRAFT_SYSTEM, user(question), draftSchema);
  let a = analyse(rec);
  const budget = maxRounds ?? Math.max(1, budgetFor(rec.effort));
  let findings = [], verification = [], stop = "verified", round = 0;
  const seen = new Set();
  for (;;) {
    const crit = await go("critic", CRITIC_SYSTEM, criticUser(question, a.rec, a), criticSchema);
    findings = crit.findings; verification = crit.verification;
    const winnerId = a.chosen?.id ?? "";
    const blocking = findings.filter((f) => f.outcome !== "passed" && f.severity === "blocking");
    for (const c of a.rec.success_criteria) {
      const matches = verification.filter(v => v.criterion_id === c.id && v.evidence.trim());
      if (matches.length !== 1) verification.push({criterion_id:c.id,status:"unverifiable",evidence:"Missing or ambiguous review"});
    }
    if (!findings.some(f => (!f.option_id || f.option_id === winnerId) && f.description.trim() && f.outcome === "passed")) a.errors.push("Missing decision test");
    const notMet = verification.filter(v => v.status !== "met");
    history.push({ round, winner: winnerId || null, errors: a.errors.length, blocking: blocking.length, not_met: notMet.length, findings: findings.length });
    const sig = signature(a, findings);
    if (!blocking.length && !notMet.length && !a.errors.length && a.agrees !== false) { stop = "verified"; break; }
    if (round >= budget) { stop = "budget"; break; }
    if (seen.has(sig)) { stop = "no_progress"; break; }
    seen.add(sig);
    const jump = blocking.map((f) => f.jump_back_to).filter((j) => STEPS.includes(j)).sort((x, y) => STEPS.indexOf(x) - STEPS.indexOf(y))[0] ?? (a.errors.length ? "tests" : "options");
    const next = await go("revise", REVISE_SYSTEM, reviseUser(question, a.rec, [...blocking, ...notMet.map((v) => ({ kind: "success_criterion", description: `${v.criterion_id} not met: ${v.evidence}`, jump_back_to: "tests" }))], jump, a), draftSchema);
    for (const key of ["hard_constraints","success_criteria","criteria"]) next[key] = rec[key];
    const na = analyse(next);
    round++;
    // progress check M6: did anything verifiable change?
    if (seen.has(signature(na))) { stop = "no_progress"; break; }
    rec = next; a = na;
  }
  const conf = assess(a, findings, verification);
  if (stop !== "verified") {
    conf.label = "Low";
    conf.reasons.push("Review incomplete: " + stop);
  }
  const result = {
    ok: stop === "verified",
    errors: a.errors, warnings: a.warnings,
    chosen: a.chosen, feasible_ids: a.feasible_ids, eliminated: a.eliminated,
    criteria: a.criteria, ranked: a.ranked, weight_sensitivity: a.fragile,
    confidence: conf, findings, verification,
    meta_rules_fired: a.fired, stop_reason: stop, rounds: round, budget, history,
    model_agrees: a.agrees, usage,
  };
  result.remaining_uncertainty = remainingUncertainty(a, findings, verification);
  result.remaining_uncertainty.push(...a.errors);
  if (!result.ok) result.remaining_uncertainty.push("Review incomplete: " + stop);
  let final = { answer: a.rec.decision.answer, short: a.rec.decision.short };
  if (strictRespond && result.ok) {
    const formatted = await go("respond", RESPOND_SYSTEM, respondUser(a.rec, result), respondSchema);
    if (formatted.short === final.short && formatted.answer === final.answer) final = formatted;
    else result.warnings.push("Kept reviewed answer after formatter changed it");
  }
  result.final = final;
  const out = { record: a.rec, analysis: a, result };
  out.handoff = handoff(a, result);
  if (!result.ok) out.handoff.next_action = "Resolve review failures before acting";
  return out;
}

function validate(value, schema, path) {
  const type = Array.isArray(value) ? "array" : typeof value;
  if (value == null || type !== schema.type || (schema.enum && !schema.enum.includes(value)) ||
      (type === "number" && !Number.isFinite(value))) throw Error("Invalid model field " + path);
  if (type === "array") value.forEach((item,i) => validate(item,schema.items,path+"["+i+"]"));
  if (type === "object") {
    if (Object.keys(value).some(key => !Object.hasOwn(schema.properties,key))) throw Error("Unexpected field in "+path);
    for (const [key,child] of Object.entries(schema.properties)) validate(value[key],child,path+"."+key);
  }
}
