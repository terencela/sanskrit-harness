// Deterministic part of the harness: steps 6, 7-check, 8 and 9 are computed here, not by the model.
const r2 = (x) => Math.round(x * 100) / 100;
const clamp01 = (x) => Math.max(0, Math.min(1, x));

import { evalArithmetic } from "./rnf/engine.js";
export function normaliseWeights(criteria) {
  const clean = criteria.map((c) => ({ ...c, weight: Number.isFinite(c.weight) && c.weight > 0 ? c.weight : 0 }));
  const sum = clean.reduce((s, c) => s + c.weight, 0);
  if (sum === 0) return clean.map((c) => ({ ...c, weight: 1 / clean.length }));
  return clean.map((c) => ({ ...c, weight: c.weight / sum }));
}

function scoreMap(option) {
  const m = new Map();
  for (const s of option.scores) m.set(s.criterion, clamp01(Number(s.score)));
  return m;
}

export function utilities(options, criteria) {
  return options.map((o) => {
    const m = scoreMap(o);
    const parts = criteria.map((c) => ({ criterion: c.name, weight: c.weight, score: m.get(c.name) ?? 0, contribution: c.weight * (m.get(c.name) ?? 0) }));
    return { id: o.id, name: o.name, utility: parts.reduce((s, p) => s + p.contribution, 0), parts };
  });
}

// Structural problems the model must not ship. Returns { errors, warnings }.
export function check(rec) {
  const errors = [];
  const warnings = [];
  if (!rec.goal?.trim()) errors.push("goal is empty");
  if (rec.options.length < 3) errors.push(`only ${rec.options.length} options, need at least 3`);
  if (rec.criteria.length < 2) errors.push("need at least 2 criteria");
  const ids = new Set();
  for (const o of rec.options) {
    if (ids.has(o.id)) errors.push(`duplicate option id ${o.id}`);
    ids.add(o.id);
    const have = new Set(o.scores.map((s) => s.criterion));
    for (const c of rec.criteria) if (!have.has(c.name)) errors.push(`${o.id} has no score for criterion "${c.name}"`);
    for (const s of o.scores) {
      if (!rec.criteria.some((c) => c.name === s.criterion)) warnings.push(`${o.id} scores unknown criterion "${s.criterion}" (ignored)`);
      if (!(s.score >= 0 && s.score <= 1)) warnings.push(`${o.id}/${s.criterion} score ${s.score} outside 0..1 (clamped)`);
    }
  }
  const factSet = new Set(rec.facts.map((f) => f.trim().toLowerCase()));
  for (const a of rec.assumptions) if (factSet.has(a.trim().toLowerCase())) errors.push(`"${a}" is listed as both fact and assumption`);
  if (rec.assumptions.length === 0) warnings.push("no assumptions listed — usually there are some");
  for (const f of rec.flip_conditions) if (!ids.has(f.would_favor)) warnings.push(`flip condition favors unknown option "${f.would_favor}"`);
  if (rec.flip_conditions.length === 0) errors.push("no flip conditions (step 9 empty)");
  for (const k of rec.key_numbers ?? []) {
    const got = evalArithmetic(k.expression);
    if (!Number.isFinite(got)) errors.push(`calculation "${k.expression}" cannot be checked, use plain numbers and + - * / ( )`);
    else if (Math.abs(got - k.value) > Math.max(0.051, Math.abs(got) * 0.01)) errors.push(`wrong calculation: ${k.expression} = ${r2(got)}, the record says ${k.value}`);
  }
  return { errors, warnings };
}

// Does the winner survive when each weight is moved ±50% (others re-normalised)?
export function sensitivity(options, criteria, winnerId) {
  const fragile = [];
  for (const c of criteria) {
    for (const factor of [0.5, 1.5]) {
      const w = normaliseWeights(criteria.map((x) => ({ ...x, weight: x.name === c.name ? x.weight * factor : x.weight })));
      const u = utilities(options, w).sort((a, b) => b.utility - a.utility);
      if (u[0].id !== winnerId) fragile.push({ criterion: c.name, change: factor < 1 ? "weight −50%" : "weight +50%", new_winner: u[0].id });
    }
  }
  return fragile;
}

export function confidence(ranked, unknowns, fragile) {
  const best = ranked[0].utility;
  const margin = ranked.length > 1 ? best - ranked[1].utility : best;
  const marginPenalty = Math.max(0, 0.15 - margin);
  const unknownPenalty = 0.02 * unknowns.filter((u) => u.impact === "high").length;
  const fragilePenalty = 0.03 * new Set(fragile.map((f) => f.criterion)).size;
  const value = clamp01(best - marginPenalty - unknownPenalty - fragilePenalty);
  const label = value >= 0.7 ? "High" : value >= 0.5 ? "Medium" : "Low";
  return { value: r2(value), label, margin: r2(margin), penalties: { margin: r2(marginPenalty), unknowns: r2(unknownPenalty), weight_sensitivity: r2(fragilePenalty) } };
}

const ARRAYS = ["facts", "assumptions", "unknowns", "criteria", "options", "flip_conditions"];
export function shapeErrors(rec) {
  const e = [];
  for (const k of ARRAYS) if (!Array.isArray(rec?.[k])) e.push(`missing list: ${k}`);
  if (!rec?.structure) e.push("missing structure");
  if (!rec?.tests) e.push("missing tests");
  if (!rec?.final_answer) e.push("missing final_answer");
  return e;
}

export function run(rec) {
  const bad = shapeErrors(rec);
  if (bad.length) return { ok: false, errors: bad, warnings: [], criteria: [], ranked: [], chosen: { id: "", name: "" }, confidence: { value: 0, label: "Low", margin: 0, penalties: { margin: 0, unknowns: 0, weight_sensitivity: 0 } }, weight_sensitivity: [], model_agrees: false };
  const { errors, warnings } = check(rec);
  const criteria = normaliseWeights(rec.criteria);
  const ranked = utilities(rec.options, criteria).sort((a, b) => b.utility - a.utility);
  const winner = ranked[0];
  const fragile = sensitivity(rec.options, criteria, winner.id);
  const conf = confidence(ranked, rec.unknowns, fragile);
  const claimed = (rec.final_answer.answer + " " + rec.final_answer.why).toLowerCase();
  const winnerOpt = rec.options.find((o) => o.id === winner.id);
  const answerMentionsWinner = claimed.includes(winner.id.toLowerCase()) || claimed.includes(winnerOpt.name.toLowerCase());
  if (!answerMentionsWinner) warnings.push(`final answer does not mention the computed winner ${winner.id} (${winnerOpt.name}) — model and rule disagree`);
  return {
    ok: errors.length === 0,
    errors, warnings,
    criteria: criteria.map((c) => ({ ...c, weight: r2(c.weight) })),
    ranked: ranked.map((u) => ({ ...u, utility: r2(u.utility), parts: u.parts.map((p) => ({ ...p, weight: r2(p.weight), contribution: r2(p.contribution) })) })),
    chosen: { id: winner.id, name: winnerOpt.name },
    confidence: conf,
    weight_sensitivity: fragile,
    model_agrees: answerMentionsWinner,
  };
}
