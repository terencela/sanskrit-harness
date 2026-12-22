// Small, safe expression language for the reasoning IR. Own parser, no eval.
// Numbers, names, + - * / %, comparisons, && || ! (and/or/not), ->, cond ? a : b, and the functions below.
// Booleans are 1 and 0, so conditions can be added up.
const FUNCS = {
  min: Math.min, max: Math.max, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, round: Math.round,
  sum: (...a) => a.reduce((x, y) => x + y, 0),
  count: (...a) => a.filter(Boolean).length,
  alldiff: (...a) => (new Set(a).size === a.length ? 1 : 0),
};
const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(->|<=|>=|===|!==|==|!=|&&|\|\||[-+*/%<>!?:(),=]))/y;

function lex(src) {
  const out = []; TOKEN.lastIndex = 0;
  const text = src.trim();
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex, m = TOKEN.exec(text);
    if (!m) throw new Error(`cannot read "${text.slice(at, at + 12)}" in: ${src}`);
    if (m[1] !== undefined) out.push({ t: "num", v: Number(m[1]) });
    else if (m[2] !== undefined) out.push({ and: { t: "op", v: "&&" }, or: { t: "op", v: "||" }, not: { t: "op", v: "!" }, true: { t: "num", v: 1 }, false: { t: "num", v: 0 } }[m[2]] ?? { t: "name", v: m[2] });
    else out.push({ t: "op", v: { "===": "==", "!==": "!=", "=": "==" }[m[3]] ?? m[3] });
  }
  return out;
}

const BIN = [["||"], ["&&"], ["==", "!="], ["<", "<=", ">", ">="], ["+", "-"], ["*", "/", "%"]];
const OPS = {
  "==": (a, b) => +(Math.abs(a - b) < 1e-9), "!=": (a, b) => +(Math.abs(a - b) >= 1e-9),
  "<": (a, b) => +(a < b), "<=": (a, b) => +(a <= b), ">": (a, b) => +(a > b), ">=": (a, b) => +(a >= b),
  "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b, "%": (a, b) => a % b,
};

// Returns { run(env), names:Set }.
// tables: Map name -> rows. A table is called like a function with 1-based indexes: cost(job, person).
export function compileExpr(src, tables = new Map()) {
  const toks = lex(String(src)); let i = 0; const names = new Set();
  const is = (v) => toks[i]?.t === "op" && toks[i].v === v;
  const eat = (v) => { if (!is(v)) throw new Error(`expected "${v}" in: ${src}`); i++; };
  function ternary() {
    const c = implies();
    if (!is("?")) return c;
    i++; const a = ternary(); eat(":"); const b = ternary();
    return (e) => (c(e) ? a(e) : b(e));
  }
  function implies() {
    const a = binary(0);
    if (!is("->")) return a;
    i++; const b = implies();
    return (e) => (a(e) ? +!!b(e) : 1);
  }
  function binary(level) {
    if (level === BIN.length) return unary();
    let left = binary(level + 1), chained = false;
    while (toks[i]?.t === "op" && BIN[level].includes(toks[i].v)) {
      if (chained && (level === 2 || level === 3)) throw new Error(`chained comparison is ambiguous, use &&: ${src}`);
      chained = true;
      const op = toks[i++].v, l = left, r = binary(level + 1);
      left = op === "||" ? (e) => (l(e) ? 1 : +!!r(e)) : op === "&&" ? (e) => (l(e) ? +!!r(e) : 0) : (e) => OPS[op](l(e), r(e));
    }
    return left;
  }
  function unary() {
    if (is("!")) { i++; const a = unary(); return (e) => +!a(e); }
    if (is("-")) { i++; const a = unary(); return (e) => -a(e); }
    if (is("(")) { i++; const a = ternary(); eat(")"); return a; }
    const t = toks[i++];
    if (!t) throw new Error(`unexpected end of: ${src}`);
    if (t.t === "num") return () => t.v;
    if (t.t !== "name") throw new Error(`unexpected "${t.v}" in: ${src}`);
    if (is("(")) {
      if (!Object.hasOwn(FUNCS, t.v) && !tables.has(t.v)) throw new Error(`unknown function ${t.v} in: ${src}`);
      i++; const args = [];
      if (!is(")")) { args.push(ternary()); while (is(",")) { i++; args.push(ternary()); } }
      eat(")");
      if (tables.has(t.v)) {
        const rows = tables.get(t.v), flat = rows.length === 1;
        if (args.length !== 2 && !(args.length === 1 && flat)) throw new Error(`table ${t.v} needs (row, column) in: ${src}`);
        return (e) => {
          const [r, c] = args.length === 1 ? [1, args[0](e)] : [args[0](e), args[1](e)];
          const v = rows[r - 1]?.[c - 1];
          if (v === undefined) throw new Error(`table ${t.v} has no entry (${r}, ${c}); indexes start at 1`);
          return v;
        };
      }
      const f = FUNCS[t.v];
      return (e) => f(...args.map((a) => a(e)));
    }
    names.add(t.v);
    return (e) => e[t.v];
  }
  const run = ternary();
  if (i < toks.length) throw new Error(`unexpected "${toks[i].v}" in: ${src}`);
  return { run, names };
}
