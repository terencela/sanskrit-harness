import { resolve } from "./rules.js";

// Priority is explicit. Each exception overrides every matching earlier rule.
export function compile(entries, width) {
  if (
    !Number.isInteger(width) ||
    width < 1 ||
    !Array.isArray(entries) ||
    !entries.length ||
    entries.length > 256
  )
    throw Error("Invalid table");
  const rules = entries.map(({ pattern, value }, id) => {
    if (
      typeof pattern !== "string" ||
      pattern.length !== width ||
      /[^01*]/.test(pattern) ||
      !Number.isSafeInteger(value)
    )
      throw Error("Invalid rule");
    return {
      id,
      when: (row) =>
        [...pattern].every((bit, i) => bit === "*" || bit === row[i]),
      blocks: Array.from({ length: id }, (_, i) => i),
      apply: () => value,
    };
  });
  if (entries[0].pattern !== "*".repeat(width)) throw Error("Missing default");
  return (row) => {
    if (typeof row !== "string" || row.length !== width || /[^01]/.test(row))
      throw Error("Invalid row");
    return resolve(row, rules).value;
  };
}
