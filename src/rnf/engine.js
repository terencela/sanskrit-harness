import { normaliseWeights, utilities, sensitivity } from "../engine.js";
import { META_RULES } from "./rules.js";

const r2 = (x) => Math.round(x * 100) / 100;
export const norm = (s) => String(s ?? "").trim().toLowerCase();

// Safe arithmetic: digits, + - * / ( ) . ^ and spaces only.
export function evalArithmetic(expr) {
  const e = String(expr).replace(/,/g, "").replace(/\^/g, "**").replace(/×/g, "*").replace(/÷/g, "/");
  if (!/^[0-9+\-*/().\s*]+$/.test(e) || !e.trim()) return NaN;
  try { return Function(`"use strict"; return (${e});`)(); } catch { return NaN; }
}
const num = (v) => { const m = String(v).replace(/,/g, "").match(/-?\d+(\.\d+)?(e-?\d+)?/i); return m ? Number(m[0]) : NaN; };

// M2: facts with no evidence become assumptions. Returns the repaired record and what was demoted.
export function ground(rec) {
  const facts = [], demoted = [], assumptions = [...(rec.assumptions ?? [])];
  for (const f of rec.facts ?? []) {
    if (norm(f.evidence_ref)) facts.push(f);
    else { const id = `A_${f.id}`; assumptions.push({ id, text: f.text }); demoted.push({ from: f.id, to: id, text: f.text }); }
  }
  return { rec: { ...rec, facts, assumptions }, demoted };
}

// M3: does every derivation reference exist, does arithmetic hold, does the decision reach an evidenced fact?
export function compile(rec) {
  const errors = [], warnings = [];
  const ids = new Set([...rec.facts.map((x) => x.id), ...rec.assumptions.map((x) => x.id), ...rec.hard_constraints.map((x) => x.id), ...rec.unknowns.map((x) => x.id), ...rec.options.map((x) => x.id), ...rec.derivation.map((x) => x.id)]);
  const byId = new Map(rec.derivation.map((d) => [d.id, d]));
  const factIds = new Set(rec.facts.map((f) => f.id));
  const assumptionIds = new Set(rec.assumptions.map((a) => a.id));
  for (const d of rec.derivation) {
    for (const f of d.from) if (!ids.has(f)) errors.push(`${d.id} refers to unknown id ${f}`);
    if (d.rule === "arithmetic" ) {
      const got = evalArithmetic(d.expression), claimed = num(d.value);
      if (!Number.isFinite(got)) errors.push(`${d.id}: expression "${d.expression}" cannot be evaluated by code`);
      else if (!Number.isFinite(claimed) || Math.abs(got - claimed) > 1e-6 * Math.max(1, Math.abs(got))) errors.push(`${d.id}: arithmetic mismatch, ${d.expression} = ${r2(got)} but the record says ${d.value}`);
    }
  }
  const reach = (start, seen = new Set()) => { if (seen.has(start)) return seen; seen.add(start); const d = byId.get(start); if (d) d.from.forEach((x) => reach(x, seen)); return seen; };
  const trace = new Set();
  for (const id of rec.decision.derived_from) { if (!ids.has(id)) errors.push(`decision refers to unknown id ${id}`); reach(id, trace); }
  if (rec.decision.derived_from.length === 0) errors.push("decision has no derivation trace");
  else if (![...trace].some((x) => factIds.has(x))) errors.push("answer does not compile: its trace reaches no evidenced fact");
  const onAssumptions = [...trace].filter((x) => assumptionIds.has(x));
  if (onAssumptions.length) warnings.push(`decision rests on assumption(s): ${onAssumptions.join(", ")}`);
  return { errors, warnings, trace: [...trace], onAssumptions };
}

export function analyse(raw) {
  const { rec, demoted } = ground(raw);
  const errors = [], warnings = [], fired = new Set();
  if (demoted.length) { fired.add("M2"); warnings.push(`${demoted.length} claim(s) had no evidence and were demoted to assumptions: ${demoted.map((d) => d.from).join(", ")}`); }
  if (![rec.goal,rec.decision.short,rec.decision.answer,rec.decision.why].every(norm)) errors.push("Empty goal or decision");
  if (rec.options.length < 2) errors.push("need at least 2 options or hypotheses");
  if (rec.criteria.length < 1) errors.push("need at least 1 criterion");
  if (!rec.success_criteria?.length) errors.push("no success criteria");
  const cids = new Set(rec.hard_constraints.map((c) => c.id));
  const names = new Set(rec.criteria.map(c => c.name));
  if (names.size !== rec.criteria.length || rec.criteria.some(c => c.weight < 0) || !rec.criteria.some(c => c.weight > 0)) errors.push("Invalid criteria or weights");
  const ids = new Set();
  for (const item of [...rec.facts,...rec.assumptions,...rec.options,...rec.unknowns,...rec.hard_constraints,...rec.success_criteria,...rec.derivation]) {
    if (!norm(item.id) || ids.has(item.id)) errors.push("Missing or duplicate ID " + item.id);
    ids.add(item.id);
  }
  const earlier = new Set();
  for (const d of rec.derivation) {
    if (d.from.some(id => rec.derivation.some(x => x.id === id) && !earlier.has(id))) errors.push("Circular or forward reference " + d.id);
    earlier.add(d.id);
  }
  if (!rec.decision.derived_from.every(id => earlier.has(id))) errors.push("Decision requires derivation IDs");
  if (!rec.flip_conditions.length) errors.push("Missing flip condition");
  if (rec.assumptions.some(a => rec.facts.some(f => norm(f.text) === norm(a.text)))) errors.push("Fact also listed as assumption");
  const oids = new Set();
  for (const o of rec.options) {
    if (oids.has(o.id)) errors.push(`duplicate option id ${o.id}`);
    oids.add(o.id);
    if (o.scores.length !== names.size || o.constraint_checks.length !== cids.size) errors.push("Incorrect score or check count " + o.id);
    const have = new Set(o.scores.map((s) => s.criterion));
    for (const c of rec.criteria) if (!have.has(c.name)) errors.push(`${o.id} has no score for criterion "${c.name}"`);
    for (const s of o.scores) if (!(s.score >= 0 && s.score <= 1)) errors.push(`${o.id}/${s.criterion} score ${s.score} outside 0..1 (clamped)`);
    const checked = new Set(o.constraint_checks.map((k) => k.constraint_id));
    for (const c of cids) if (!checked.has(c)) errors.push(`${o.id} has no check for hard constraint ${c}`);
  }
  // M1: constraints first
  const eliminated = [], feasible = [];
  for (const o of rec.options) {
    const failed = o.constraint_checks.filter((k) => k.result !== "pass");
    if (failed.length || o.constraint_checks.length !== cids.size) eliminated.push({ id: o.id, name: o.name, because: failed.map((k) => `${k.constraint_id}: ${k.note}`) }); else feasible.push(o);
  }
  if (!feasible.length && rec.options.some(o => !o.constraint_checks.some(k=>k.result==="fail"))) {
    errors.push("Feasibility unresolved. Check unknown constraints before concluding none.");
  }
  if (eliminated.length) fired.add("M1");
  const comp = compile(rec);
  errors.push(...comp.errors); warnings.push(...comp.warnings);
  if (comp.errors.length || comp.warnings.length) fired.add("M3");
  const criteria = normaliseWeights(rec.criteria);
  let ranked = [], fragile = [], chosen = null;
  if (feasible.length) {
    ranked = utilities(feasible, criteria).sort((a, b) => b.utility - a.utility).map((u) => ({ ...u, utility: r2(u.utility), parts: u.parts.map((p) => ({ ...p, weight: r2(p.weight), contribution: r2(p.contribution) })) }));
    chosen = { id: ranked[0].id, name: ranked[0].name };
    fragile = sensitivity(feasible, criteria, chosen.id);
  }
  const agrees = rec.decision.option_id === (chosen?.id ?? "none");
  if (!agrees) errors.push("Decision must match computed option " + (chosen?.id ?? "none"));
  return { rec, errors, warnings, demoted, eliminated, feasible_ids: feasible.map((o) => o.id), criteria: criteria.map((c) => ({ ...c, weight: r2(c.weight) })), ranked, chosen, fragile, agrees, trace: comp.trace, on_assumptions: comp.onAssumptions, fired: [...fired] };
}

// Confidence is qualitative with reasons (M7). No invented percentages.
export function assess(a, findings = [], verification = []) {
  const reasons = [];
  const rec = a.rec;
  const top = a.ranked[0], second = a.ranked[1];
  const chosenId = a.chosen?.id;
  if (!a.chosen) reasons.push("no option demonstrably satisfies the hard constraints, the answer is the absence of a feasible option");
  if (top && second && top.utility - second.utility < 0.1) reasons.push(`thin margin: ${top.id} ${top.utility} vs ${second.id} ${second.utility}`);
  const hi = rec.unknowns.filter((u) => u.impact === "high");
  if (hi.length) reasons.push(`${hi.length} high-impact unknown(s) open`);
  const winner = rec.options.find((o) => o.id === chosenId);
  if (winner?.constraint_checks.some((k) => k.result === "unknown")) reasons.push("winner has a hard constraint that was not checked");
  if (a.fragile.length) reasons.push(`winner flips if a weight moves ±50% (${[...new Set(a.fragile.map((f) => f.criterion))].join(", ")})`);
  if (a.demoted.length) reasons.push(`${a.demoted.length} claim(s) lacked evidence`);
  if (a.on_assumptions.length) reasons.push(`decision rests on assumption(s) ${a.on_assumptions.join(", ")}`);
  const mine = findings.filter((f) => f.option_id === chosenId || f.option_id === "");
  const open = mine.filter((f) => f.outcome === "failed");
  const inconcl = mine.filter((f) => f.outcome === "inconclusive");
  if (open.length) reasons.push(`${open.length} test(s) on the decision failed`);
  if (inconcl.length) reasons.push(`${inconcl.length} test(s) inconclusive`);
  const unmet = verification.filter((v) => v.status !== "met");
  if (unmet.length) reasons.push(`${unmet.length} success criterion/criteria not verified`);
  const blocking = open.some((f) => f.severity === "blocking") || a.errors.length > 0;
  const label = blocking ? "Low" : reasons.length === 0 ? "High" : reasons.length <= 2 ? "Medium" : "Low";
  return { label, reasons };
}

export function remainingUncertainty(a, findings, verification) {
  const out = [];
  for (const u of a.rec.unknowns) if (u.impact !== "low") out.push(`unknown (${u.impact}): ${u.question}`);
  for (const f of findings) if (f.outcome === "inconclusive") out.push(`untested: ${f.description}`);
  for (const f of findings) if (f.outcome === "failed" && (f.option_id === a.chosen?.id || f.option_id === "")) out.push(`unresolved: ${f.description}`);
  for (const v of verification) if (v.status !== "met") out.push(`success criterion ${v.criterion_id} ${v.status}`);
  for (const d of a.demoted) out.push(`assumed, no evidence: ${d.text}`);
  return out;
}

export const signature = a => JSON.stringify(a.rec);

// Handoff for another agent: normalized state, obligations, outputs, proof trace, next action.
export function handoff(a, res) {
  const rec = a.rec;
  return {
    format: "rnf-handoff/1",
    state: { goal: rec.goal, success_criteria: rec.success_criteria, facts: rec.facts, assumptions: rec.assumptions, hard_constraints: rec.hard_constraints },
    outputs: { chosen: a.chosen, eliminated: a.eliminated, ranked: a.ranked.map((r) => ({ id: r.id, utility: r.utility })), decision: rec.decision, confidence: res.confidence },
    obligations: res.remaining_uncertainty,
    unresolved_variables: rec.unknowns.map((u) => ({ id: u.id, question: u.question, impact: u.impact, resolve_by: u.resolve_by })),
    proof_trace: rec.derivation,
    flip_conditions: rec.flip_conditions,
    next_action: res.remaining_uncertainty.length ? `resolve: ${res.remaining_uncertainty[0]}` : "act on the decision and verify the outcome",
  };
}
