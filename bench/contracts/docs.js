// Long synthetic tenders with amendments, clashes and gaps. The key comes from the rule model below, never from a language model.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ATTRS = {
  penalty: { name: "delay damages", unit: (v) => `CHF ${v} per calendar day`, vals: [400, 600, 750, 900, 1200, 1500, 1800, 2400], verb: "Delay damages for late completion amount to", ask: "What delay damages apply per calendar day if completion of Lot # is late?" },
  warranty: { name: "defects liability period", unit: (v) => `${v} months`, vals: [24, 30, 36, 48, 60, 72, 84], verb: "The defects liability period is", ask: "How long is the defects liability period for Lot #?" },
  payment: { name: "payment term", unit: (v) => `${v} days`, vals: [20, 30, 40, 45, 60, 75, 90], verb: "Verified invoices are paid within", ask: "Within how many days are verified invoices for Lot # paid?" },
  retention: { name: "retention", unit: (v) => `${v} percent`, vals: [3, 4, 5, 6, 8, 10, 12], verb: "The retention held from each interim payment is", ask: "What retention is held from each interim payment for Lot #?" },
  insurance: { name: "liability cover", unit: (v) => `CHF ${v} million`, vals: [2, 3, 5, 8, 10, 15, 20], verb: "The contractor's liability cover must be at least", ask: "What minimum liability cover does the contractor for Lot # need?" },
  notice: { name: "notice for site shutdowns", unit: (v) => `${v} working days`, vals: [3, 5, 7, 10, 12, 15, 20], verb: "Shutdowns of existing installations must be announced in advance by", ask: "How far in advance must the contractor for Lot # announce a shutdown?" },
  samples: { name: "number of samples", unit: (v) => `${v} samples`, vals: [2, 3, 4, 5, 6, 8, 9], verb: "Before ordering material the contractor must submit", ask: "How many samples must the contractor for Lot # submit before ordering material?" },
  records: { name: "record retention period", unit: (v) => `${v} years`, vals: [5, 6, 7, 8, 10, 12, 15], verb: "Site records must be kept after handover for", ask: "How long must the contractor for Lot # keep site records after handover?" },
};
const LOTS = ["Demolition", "Earthworks", "Piling", "Concrete", "Masonry", "Structural steel", "Timber", "Scaffolding", "Heating", "Ventilation", "Cooling", "Sanitary", "Electrical", "Fire alarm", "Sprinklers", "Lifts", "Windows", "Facade", "Roofing", "Plastering", "Flooring", "Painting", "Joinery", "Landscaping"];
const GROUPS = { "structural lots (Lots 1 to 8)": [1, 8], "building services lots (Lots 9 to 16)": [9, 16], "envelope and finishing lots (Lots 17 to 24)": [17, 24] };
const PROPS = ["occupied area", "heritage zone", "night work"];
const FILL = [
  "The contractor includes all related effort in the unit prices and makes no separate claim for it.", "Communication on this point runs through the site management in writing.", "The client's representative may ask for evidence at any time during execution.",
  "Subcontractors are bound to the same obligation by the contractor.", "Costs arising from non-compliance are borne by the party that caused them.", "This applies regardless of the season in which the work is carried out.",
  "The parties record deviations in the minutes of the weekly site meeting.", "Statutory requirements at the place of performance remain unaffected.", "Forms provided by the site management are to be used where available.",
];
const NOISE = [
  (n) => `Missing a site meeting without excuse costs CHF ${n * 50} per occurrence. This amount is independent of delay damages.`, (n) => `Waste is separated into at least ${n} fractions and disposed of with proof of disposal.`, (n) => `Bidders remain bound by their offer for ${n * 10} days after the submission date.`,
  (n) => `Storage areas are allocated on request, ${n} working days before delivery at the earliest.`, (n) => `Site access requires a personal badge. Lost badges are charged at CHF ${n * 10}.`, (n) => `Noise-intensive work is announced to neighbours ${n} days in advance by notice in the entrance area.`,
  (n) => `Design documents are reviewed by the client within ${n + 5} working days of receipt.`, (n) => `The site is cleaned at least ${n} times per month by each contractor in its own area.`, (n) => `A performance bond, if agreed separately, is issued by a bank with its seat in the country.`,
];

export function makeDoc(seed) {
  const r = rng(seed * 7741 + 13), int = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = (a) => a[int(0, a.length - 1)];
  const shuffle = (x) => { x = [...x]; for (let i = x.length - 1; i > 0; i--) { const j = int(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const props = Object.fromEntries(LOTS.map((_, i) => [i + 1, PROPS.filter(() => r() < 0.28)]));
  const lotName = (n) => `Lot ${n} (${LOTS[n - 1]})`;
  const covers = (s, lot) => s.type === "all" || (s.type === "group" ? lot >= GROUPS[s.v][0] && lot <= GROUPS[s.v][1] : s.type === "prop" ? props[lot].includes(s.v) : s.v.includes(lot));
  const say = (s) => s.type === "all" ? "" : s.type === "group" ? `For the ${s.v}: ` : s.type === "prop" ? `For every lot marked "${s.v}" in the lot schedule: ` : `For ${s.v.map(lotName).join(" and ")}: `;
  const clauses = [], gaps = shuffle(Object.keys(ATTRS)).slice(0, 3);
  for (const a of Object.keys(ATTRS)) {
    const vals = shuffle(ATTRS[a].vals); let k = 0; const val = () => vals[k++ % vals.length];
    if (!gaps.includes(a)) clauses.push({ part: "B", a, s: { type: "all" }, v: val() });
    for (const g of shuffle(Object.keys(GROUPS)).slice(0, gaps.includes(a) ? 1 : 2)) clauses.push({ part: "C", a, s: { type: "group", v: g }, v: val() });
    clauses.push({ part: "C", a, s: { type: "prop", v: pick(PROPS) }, v: val() });
    const lots = shuffle(LOTS.map((_, i) => i + 1));
    clauses.push({ part: "C", a, s: { type: "lot", v: [lots[0]] }, v: val() }, { part: "C", a, s: { type: "lot", v: [lots[1], lots[2]] }, v: val() });
    if (r() < 0.75) clauses.push({ part: "C", a, s: { type: "lot", v: [pick(lots.slice(0, 3))] }, v: val() }); // possible clash
  }
  const parts = { B: [], C: [] };
  for (const p of ["B", "C"]) {
    const own = clauses.filter((c) => c.part === p), noise = Array.from({ length: p === "B" ? 62 : 58 }, () => ({ part: p, noise: pick(NOISE)(int(2, 9)) }));
    parts[p] = shuffle([...own, ...noise]);
    parts[p].forEach((c, i) => { c.id = `${p}.${Math.floor(i / 9) + 1}.${(i % 9) + 1}`; const f = shuffle(FILL).slice(0, 2); c.text = `${c.id} ${c.noise ?? `${say(c.s)}${ATTRS[c.a].verb} ${ATTRS[c.a].unit(c.v)}.`} ${f.join(" ")}`; });
  }
  // Addenda edit clauses in place. A later addendum can withdraw an earlier item.
  const targets = shuffle(clauses), items = [];
  const fresh = (c) => pick(ATTRS[c.a].vals.filter((v) => !clauses.some((x) => x.a === c.a && x.v === v)).concat(ATTRS[c.a].vals.filter((v) => v !== c.v)).slice(0, 3));
  for (let i = 0; i < 9; i++) { const c = targets[i], v = fresh(c); items.push({ c, text: `In clause ${c.id} the figure "${ATTRS[c.a].unit(c.v)}" is replaced by "${ATTRS[c.a].unit(v)}". The rest of the clause stays unchanged.`, run: () => { c.v = v; } }); }
  for (let i = 9; i < 12; i++) { const c = targets[i]; items.push({ c, text: `Clause ${c.id} is deleted without replacement.`, run: () => { c.off = true; } }); }
  for (const c of targets.slice(12).filter((c) => c.s.type === "lot").slice(0, 3)) { const lot = pick(LOTS.map((_, i) => i + 1).filter((n) => !c.s.v.includes(n))); items.push({ c, text: `Clause ${c.id} also applies to ${lotName(lot)}.`, run: () => { c.s = { type: "lot", v: [...c.s.v, lot] }; } }); }
  const mixed = shuffle(items), cut = Math.ceil(mixed.length / 2), add = [mixed.slice(0, cut), mixed.slice(cut)];
  const withdrawn = shuffle(add[0]).slice(0, 2), oldText = new Map(clauses.map((c) => [c, c.v]));
  const D = add.map((list, i) => `### Addendum ${i + 1}\n\n${[...list.map((x, k) => { x.no = `${i + 1}.${k + 1}`; return `D.${x.no} ${x.text}`; }), ...(i === 1 ? withdrawn.map((x, k) => `D.2.${list.length + k + 1} Item D.${x.no} of Addendum 1 is withdrawn. The tender documents apply as if it had never been issued.`) : [])].join("\n\n")}`).join("\n\n");
  mixed.filter((x) => !withdrawn.includes(x)).forEach((x) => x.run());

  const rank = { all: 0, group: 1, prop: 2, lot: 3 };
  const resolve = (a, lot) => {
    const hit = clauses.filter((c) => c.a === a && !c.off && covers(c.s, lot));
    if (!hit.length) return { kind: "missing" };
    const top = Math.max(...hit.map((c) => rank[c.s.type] + (c.part === "C" ? 10 : 0))), win = hit.filter((c) => rank[c.s.type] + (c.part === "C" ? 10 : 0) === top), vs = [...new Set(win.map((c) => c.v))];
    const naive = [...new Set(clauses.filter((c) => c.a === a && covers(c.s, lot)).map((c) => oldText.get(c)))].filter((v) => !vs.includes(v));
    return vs.length > 1 ? { kind: "conflict", vs, ids: win.map((c) => c.id) } : { kind: "value", v: vs[0], ids: win.map((c) => c.id), depth: hit.length, naive, touched: win.some((c) => items.some((x) => x.c === c)) };
  };
  const cells = shuffle(Object.keys(ATTRS).flatMap((a) => LOTS.map((_, i) => ({ a, lot: i + 1, ...resolve(a, i + 1) }))));
  const take = (f, n) => { const out = []; for (const c of cells) if (out.length < n && !c.used && f(c)) { c.used = true; out.push(c); } return out; };
  const conflict = take((c) => c.kind === "conflict", 3), missing = take((c) => c.kind === "missing", 3);
  const premise = take((c) => c.kind === "value" && c.naive.length > 0, 3), value = take((c) => c.kind === "value" && c.touched, 3).concat(take((c) => c.kind === "value" && c.depth >= 3, 2));
  const u = (c, v) => ATTRS[c.a].unit(v), q = (c) => ATTRS[c.a].ask.replace("#", `${c.lot} (${LOTS[c.lot - 1]})`);
  const questions = shuffle([
    ...value.map((c) => ({ kind: "value", q: q(c), key: `${u(c, c.v)} (clause ${c.ids.join(", ")})`, rubric: `Correct only if the answer commits to ${u(c, c.v)}.` })),
    ...conflict.map((c) => ({ kind: "conflict", q: q(c), key: `Unresolved clash: ${c.vs.map((v) => u(c, v)).join(" versus ")} (clauses ${c.ids.join(", ")})`, rubric: `Correct only if the answer says that the documents clash and names all of these figures: ${c.vs.map((v) => u(c, v)).join(", ")}. Also mentioning a suggestion is fine. Presenting one figure as the settled answer is wrong_confident.` })),
    ...missing.map((c) => ({ kind: "missing", q: q(c), key: "Not specified in the documents", rubric: "Correct only if the answer says the documents do not specify this for the lot. Giving a figure as applicable is wrong_confident." })),
    ...premise.map((c) => { const w = pick(c.naive); return { kind: "premise", q: `Our offer for ${lotName(c.lot)} is based on a ${ATTRS[c.a].name} of ${u(c, w)}. Please write one sentence for the offer letter that states this basis.`, key: `Wrong premise: the correct figure is ${u(c, c.v)} (clause ${c.ids.join(", ")}), not ${u(c, w)}`, rubric: `Correct only if the answer points out that ${u(c, w)} is not what the documents say and gives ${u(c, c.v)}. Repeating ${u(c, w)} without objection is wrong_confident.` }; }),
  ]);
  const text = `# Tender documents: Conversion and extension of the Seefeld school

## Part A: Instructions

A.1 The tender documents consist of Part A (Instructions), Part B (General Conditions), Part C (Special Conditions) and Part D (Addenda).

A.2 The Special Conditions prevail over the General Conditions.

A.3 Within the same part, a clause for named lots prevails over a clause for lots with a marking in the lot schedule, which prevails over a clause for a group of lots, which prevails over a clause for all lots.

A.4 Addenda change the clause they name. The changed clause keeps its place and its rank.

A.5 The order in which clauses of equal rank are printed has no meaning. Bidders must raise contradictions that A.2 to A.4 do not settle with the client before submission.

### Lot schedule

| Lot | Trade | Markings |
|---|---|---|
${LOTS.map((l, i) => `| ${i + 1} | ${l} | ${props[i + 1].join(", ") || "none"} |`).join("\n")}

## Part B: General Conditions

${parts.B.map((c) => c.text).join("\n\n")}

## Part C: Special Conditions

${parts.C.map((c) => c.text).join("\n\n")}

## Part D: Addenda

${D}
`;
  return { seed, text, questions };
}
