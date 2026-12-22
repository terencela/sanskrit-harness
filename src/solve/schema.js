const str = { type: "string" }, num = { type: "number" };
const arr = (items) => ({ type: "array", items });
const obj = (p) => ({ type: "object", additionalProperties: false, required: Object.keys(p), properties: p });
export const irSchema = obj({
  expressible: { type: "boolean" },
  tables: arr(obj({ name: str, rows: arr(arr(num)) })),
  variables: arr(obj({ name: str, meaning: str, values: arr(num) })),
  derived: arr(obj({ name: str, meaning: str, expr: str })),
  constraints: arr(obj({ text: str, expr: str })),
  objective: obj({ sense: { type: "string", enum: ["min", "max", "none"] }, expr: str }),
  query: obj({ kind: { type: "string", enum: ["value", "count", "possible"] }, expr: str }),
});
export const answerSchema = obj({ answer: num });
