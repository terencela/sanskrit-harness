import { compileExpr } from "./expr.js";
const NAME = /^[A-Za-z_]\w*$/;
const near = (a, b) => Math.abs(a - b) < 1e-9;

// Exact solver for the IR: { tables:[{name,rows}], variables:[{name,values}], derived:[{name,expr}], constraints:[{text,expr}],
//   objective:{sense:"min"|"max"|"none",expr}, query:{kind:"value"|"count"|"possible",expr} }
// Exhaustive backtracking: every assignment is covered, so an answer is proven for the given IR.
export function solve(ir, { maxNodes = 1e8, maxMs = 90000 } = {}) {
  const fail = (status, message) => ({ status, message });
  let vars, derived, cons, objective, query;
  try {
    const seen = new Set();
    const claim = (n) => { if (!NAME.test(n)) throw new Error(`bad name ${n}`); if (seen.has(n)) throw new Error(`name ${n} defined twice`); seen.add(n); };
    vars = ir.variables.map((v) => { claim(v.name); if (!v.values.length) throw new Error(`${v.name} has no values`); return { name: v.name, values: [...new Set(v.values)] }; });
    const tables = new Map((ir.tables ?? []).map((t) => { claim(t.name); return [t.name, t.rows]; }));
    const needs = new Map(vars.map((v) => [v.name, new Set([v.name])]));
    const build = (src) => {
      const c = compileExpr(src, tables), vs = new Set();
      for (const n of c.names) { if (!needs.has(n)) throw new Error(`unknown name ${n} in: ${src} (derived values must be defined before use)`); needs.get(n).forEach((x) => vs.add(x)); }
      return { run: c.run, vs };
    };
    derived = ir.derived.map((d) => { claim(d.name); const b = build(d.expr); needs.set(d.name, b.vs); return { name: d.name, ...b }; });
    cons = ir.constraints.flatMap((c) => {
      const m = /^\s*alldiff\(([\w\s,]+)\)\s*$/.exec(c.expr); // pairwise split prunes early
      if (!m) return [build(c.expr)];
      const n = m[1].split(",").map((x) => x.trim()), out = [];
      for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) out.push(build(`${n[i]} != ${n[j]}`));
      return out;
    });
    objective = ir.objective.sense === "none" ? null : { sense: ir.objective.sense, ...build(ir.objective.expr) };
    query = ir.query.kind === "value" ? build(ir.query.expr) : null;
  } catch (e) { return fail("invalid", e.message); }

  // Evaluate each derived value and constraint at the first depth where all its variables are set.
  const depth = new Map(vars.map((v, i) => [v.name, i + 1]));
  const at = (vs) => Math.max(0, ...[...vs].map((v) => depth.get(v)));
  const dAt = vars.concat(0).map(() => []), cAt = vars.concat(0).map(() => []);
  derived.forEach((d) => dAt[at(d.vs)].push(d)); cons.forEach((c) => cAt[at(c.vs)].push(c));

  const env = Object.create(null), t0 = Date.now();
  let nodes = 0, count = 0, best = null, answers = new Set(), example = null;
  const step = (k) => {
    if (++nodes > maxNodes || ((nodes & 4095) === 0 && Date.now() - t0 > maxMs)) throw new Error("search limit");
    for (const d of dAt[k]) env[d.name] = d.run(env);
    for (const c of cAt[k]) if (!c.run(env)) return;
    if (k < vars.length) { for (const v of vars[k].values) { env[vars[k].name] = v; step(k + 1); } return; }
    if (objective) {
      const o = objective.run(env);
      if (!Number.isFinite(o)) throw new Error("objective is not a finite number");
      if (best !== null && !near(o, best) && (objective.sense === "min" ? o > best : o < best)) return;
      if (best === null || !near(o, best)) { best = o; count = 0; answers = new Set(); example = null; }
    }
    count++;
    if (query) answers.add(Math.round(query.run(env) * 1e9) / 1e9);
    example ??= Object.fromEntries(vars.map((v) => [v.name, env[v.name]]));
  };
  try { step(0); } catch (e) { return fail(e.message === "search limit" ? "limit" : "invalid", e.message); }
  const info = { nodes, solutions: count, best, example };
  if (ir.query.kind === "count") return { status: "solved", answer: count, ...info };
  if (ir.query.kind === "possible") return { status: "solved", answer: count ? 1 : 0, ...info };
  if (!count) return { status: "infeasible", message: "no assignment satisfies all constraints", ...info };
  if (answers.size > 1) return { status: "ambiguous", message: `query has ${answers.size} different values: ${[...answers].slice(0, 5).join(", ")}`, ...info };
  const [answer] = answers;
  return Number.isFinite(answer) ? { status: "solved", answer, ...info } : fail("invalid", "query is not a finite number");
}
