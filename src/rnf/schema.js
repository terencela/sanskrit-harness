// Reasoning Normal Form (RNF): the typed intermediate representation between the user's words and the answer.
const str = { type: "string" };
const strs = { type: "array", items: str };
const obj = (props, req = Object.keys(props)) => ({ type: "object", additionalProperties: false, required: req, properties: props });
const impact = { type: "string", enum: ["high", "medium", "low"] };
const arr = (items) => ({ type: "array", items });

export const STEPS = ["goal", "evidence", "structure", "unknowns", "options", "criteria", "tests"];

export const draftSchema = obj({
  goal: str,
  success_criteria: arr(obj({ id: str, text: str, how_to_verify: str })),
  effort: obj({ difficulty: impact, stakes: impact, reason: str }),
  facts: arr(obj({ id: str, text: str, evidence_kind: { type: "string", enum: ["user_stated", "source", "derived"] }, evidence_ref: str })),
  assumptions: arr(obj({ id: str, text: str })),
  roles: obj({ actors: strs, objects: strs, constraints: strs, causes: strs, dependencies: strs, time: strs, exceptions: strs }),
  hard_constraints: arr(obj({ id: str, text: str })),
  unknowns: arr(obj({ id: str, question: str, impact, resolve_by: str })),
  criteria: arr(obj({ name: str, weight: { type: "number" }, why: str })),
  options: arr(obj({
    id: str, name: str, summary: str, pros: strs, cons: strs,
    constraint_checks: arr(obj({ constraint_id: str, result: { type: "string", enum: ["pass", "fail", "unknown"] }, note: str })),
    scores: arr(obj({ criterion: str, score: { type: "number" }, basis: str })),
  })),
  derivation: arr(obj({
    id: str, conclusion: str, from: strs,
    rule: { type: "string", enum: ["given", "constraint_filter", "arithmetic", "logical_inference", "elimination", "comparison", "simulation", "definition"] },
    expression: str, // arithmetic only: plain numbers and + - * / ( ), else ""
    value: str,      // arithmetic only: the number you claim it evaluates to, else ""
  })),
  flip_conditions: arr(obj({ information: str, would_favor: str })),
  decision: obj({ option_id: str, answer: str, short: str, why: str, derived_from: strs }),
});

export const criticSchema = obj({
  findings: arr(obj({
    option_id: str, // "" when general
    kind: { type: "string", enum: ["contradiction", "counterexample", "failure_case", "experiment", "arithmetic_recheck"] },
    description: str,
    outcome: { type: "string", enum: ["failed", "passed", "inconclusive"] },
    severity: { type: "string", enum: ["blocking", "minor"] },
    jump_back_to: { type: "string", enum: [...STEPS, "none"] },
    cheap_experiment: str,
  })),
  verification: arr(obj({ criterion_id: str, status: { type: "string", enum: ["met", "not_met", "unverifiable"] }, evidence: str })),
});

export const respondSchema = obj({ answer: str, short: str });
