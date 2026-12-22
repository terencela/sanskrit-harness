// JSON schema for the 10-step reasoning record. The model fills it in.
// Steps 6 (rule), 8 (choice + confidence) and 9 (sensitivity) are COMPUTED in code, not trusted from the model.
const str = { type: "string" };
const strs = { type: "array", items: str };
const impact = { type: "string", enum: ["high", "medium", "low"] };

export const schema = {
  type: "object",
  additionalProperties: false,
  required: ["goal", "key_numbers", "facts", "assumptions", "roles", "structure", "unknowns", "criteria", "options", "rules", "conditions", "objection", "tests", "flip_conditions", "final_answer"],
  properties: {
    goal: str, // 1
    // calculations with the user's own numbers; code recomputes every one
    key_numbers: { type: "array", items: { type: "object", additionalProperties: false, required: ["meaning", "expression", "value"], properties: { meaning: str, expression: str, value: { type: "number" } } } },
    facts: strs, // 2 given
    assumptions: strs, // 2 assumed
    // kāraka: the six roles around an action
    roles: { type: "object", additionalProperties: false, required: ["action", "doer", "object", "means", "for_whom", "away_from", "setting"], properties: { action: str, doer: str, object: str, means: str, for_whom: str, away_from: str, setting: str } },
    structure: { // 3
      type: "object",
      additionalProperties: false,
      required: ["actors", "objects", "constraints", "causes", "dependencies"],
      properties: { actors: strs, objects: strs, constraints: strs, causes: strs, dependencies: strs },
    },
    unknowns: { type: "array", items: { type: "object", additionalProperties: false, required: ["question", "impact"], properties: { question: str, impact } } }, // 4
    criteria: { // 6 (weights; code normalises to sum 1)
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["name", "weight", "why"], properties: { name: str, weight: { type: "number" }, why: str } },
    },
    options: { // 5 + raw scores for 6
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "name", "summary", "pros", "cons", "scores"],
        properties: {
          id: str, name: str, summary: str, pros: strs, cons: strs,
          // one 0..1 score per criterion, higher = better for the goal (invert cost/time yourself)
          scores: { type: "array", items: { type: "object", additionalProperties: false, required: ["criterion", "score", "basis"], properties: { criterion: str, score: { type: "number" }, basis: str } } },
        },
      },
    },
    // utsarga and apavāda: usual rules and the exceptions that beat them; code works out which ones stand
    rules: { type: "array", items: { type: "object", additionalProperties: false, required: ["id", "says", "favors", "exception_to", "because_fact"], properties: { id: str, says: str, favors: strs, exception_to: str, because_fact: { type: "integer" } } } },
    // anuvṛtti: a condition said once holds for every option; code strikes out options that break one
    conditions: { type: "array", items: { type: "object", additionalProperties: false, required: ["condition", "from_fact", "broken_by"], properties: { condition: str, from_fact: { type: "integer" }, broken_by: strs } } },
    // pūrvapakṣa: the best case for the other side, before the conclusion
    objection: { type: "object", additionalProperties: false, required: ["for_option", "strongest_case", "reply"], properties: { for_option: str, strongest_case: str, reply: str } },
    tests: { // 7
      type: "object",
      additionalProperties: false,
      required: ["contradictions", "exceptions", "failure_cases"],
      properties: { contradictions: strs, exceptions: strs, failure_cases: strs },
    },
    flip_conditions: { // 9 (model's view; code adds weight-sensitivity)
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["information", "would_favor"], properties: { information: str, would_favor: str } },
    },
    final_answer: { type: "object", additionalProperties: false, required: ["answer", "why"], properties: { answer: str, why: str } }, // 10
  },
};
