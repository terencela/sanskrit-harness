// Fresh hard problems from a seed. The key is computed by plain brute force here,
// deliberately NOT with src/solve, so the harness is never graded by its own solver.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const kit = (seed) => { const r = rng(seed); const int = (a, b) => a + Math.floor(r() * (b - a + 1)); const shuffle = (x) => { x = [...x]; for (let i = x.length - 1; i > 0; i--) { const j = int(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; }; return { int, shuffle, chance: (p) => r() < p }; };
const sum = (a) => a.reduce((x, y) => x + y, 0);

function staffing({ int, shuffle }, big) {
  const P = ["Ada", "Ben", "Cleo", "Dan"], n = big ? 10 : 8, J = "ABCDEFGHIJ".slice(0, n).split("");
  const cost = J.map(() => P.map(() => int(11, 48))), hrs = J.map(() => int(2, 7)), cap = P.map(() => (big ? int(12, 18) : int(10, 15)));
  const [a, b, c, d, e, f, g, h] = shuffle([...J.keys()]), [p, q, r, s] = shuffle([0, 1, 2, 3]);
  const fee = int(9, 19), rebate = int(8, 16);
  const text = `${big ? "Ten" : "Eight"} jobs must each be given to exactly one of four people. Cost of each job per person (${P.join(", ")}):
${J.map((j, i) => `Job ${j} (${hrs[i]} hours): ${cost[i].join(", ")}`).join("\n")}
Maximum hours: ${P.map((x, i) => `${x} ${cap[i]}`).join(", ")}.
Jobs ${J[a]} and ${J[b]} must go to different people. If ${P[p]} does job ${J[c]}, then ${P[p]} must also do job ${J[d]}, unless ${P[q]} does job ${J[e]}. ${P[r]} may do at most two jobs, but a third is allowed if one of ${P[r]}'s jobs is ${J[f]}. Anyone who gets no job at all costs a standby fee of ${fee}. If jobs ${J[g]} and ${J[h]} go to the same person, the total drops by ${rebate}, except when that person is ${P[s]}.
What is the lowest possible total cost, including standby fees and any reduction?`;
  let best = Infinity;
  for (let m = 0; m < 4 ** n; m++) {
    const x = J.map((_, i) => (m >> (2 * i)) & 3), load = [0, 0, 0, 0], k = [0, 0, 0, 0];
    x.forEach((w, i) => { load[w] += hrs[i]; k[w]++; });
    if (load.some((l, i) => l > cap[i]) || x[a] === x[b]) continue;
    if (x[c] === p && x[d] !== p && x[e] !== q) continue;
    if (k[r] > (x[f] === r ? 3 : 2)) continue;
    let t = sum(x.map((w, i) => cost[i][w])) + fee * k.filter((v) => !v).length;
    if (x[g] === x[h] && x[g] !== s) t -= rebate;
    best = Math.min(best, t);
  }
  return Number.isFinite(best) ? { text, key: best } : null;
}

function sequence({ int, shuffle }, big) {
  const J = (big ? "ABCDEFGHI" : "ABCDEFG").split(""), type = J.map(() => int(0, 2)), dur = J.map(() => int(3, 9)), due = J.map(() => int(10, big ? 52 : 38)), w = J.map(() => int(1, 5));
  const T = ["red", "blue", "green"], [a, b, c, d, e] = shuffle([...J.keys()]), setup = int(2, 4), long = setup + int(2, 3);
  const text = `One machine processes ${big ? "nine" : "seven"} jobs one after another, starting at time 0, without idle time.
${J.map((j, i) => `Job ${j}: ${T[type[i]]}, takes ${dur[i]}, due at ${due[i]}, penalty ${w[i]} per time unit late`).join("\n")}
Between two consecutive jobs of different colours there is a cleaning of ${setup}, but going directly from red to green needs ${long}. No cleaning is needed before the first job or between jobs of the same colour.
Job ${J[a]} must be processed at some point before job ${J[b]}. Job ${J[c]} may not directly follow job ${J[d]}. Job ${J[e]} may not be last. A job is late by the time between its due time and its completion, if it completes after it is due.
What is the lowest possible total penalty?`;
  let best = Infinity;
  const go = (seq, left, t, pen) => {
    if (pen >= best) return;
    if (!left.length) { if (seq.at(-1) !== e) best = pen; return; }
    for (const j of left) {
      const l = seq.at(-1);
      if (j === b && !seq.includes(a)) continue;
      if (j === c && l === d) continue;
      const s = l === undefined || type[l] === type[j] ? 0 : type[l] === 0 && type[j] === 2 ? long : setup;
      const end = t + s + dur[j];
      go([...seq, j], left.filter((x) => x !== j), end, pen + w[j] * Math.max(0, end - due[j]));
    }
  };
  go([], [...J.keys()], 0, 0);
  return Number.isFinite(best) ? { text, key: best } : null;
}

function billing({ int, chance }, big) {
  const rows = Array.from({ length: big ? 40 : 16 }, () => ({ kg: int(1, 30), zone: int(1, 3), express: chance(0.45), member: chance(0.5), fragile: chance(0.4), returned: chance(0.25), year: int(0, 6) }));
  const base = [int(5, 8), int(9, 13), int(15, 21)], per = int(2, 4), ex = int(9, 16), fr = int(5, 9), off = int(3, 6), cap = int(48, 66), loyal = int(2, 4);
  const text = `A courier bills parcels by these rules, applied in this order.
1. The base price is ${base[0]} in zone 1, ${base[1]} in zone 2 and ${base[2]} in zone 3.
2. Every full kilogram above 5 adds ${per}. In zone 3 this starts above 10 instead, unless the parcel is express.
3. Express adds ${ex}. Members do not pay this, except for parcels over 20 kg, where members pay it as well unless they have been a member for at least ${loyal} years.
4. Fragile adds ${fr}, but not if the express amount under rule 3 was actually charged.
5. Members get ${off} off, unless the parcel is in zone 1.
6. No bill exceeds ${cap}. This limit does not apply to fragile parcels, unless the customer is a member.
7. A returned parcel is billed at half the amount after rule 6, rounded down. Returned express parcels are billed in full, except in zone 1, where they are billed at half like the others.
Parcels:
${rows.map((r, i) => `${i + 1}: ${r.kg} kg, zone ${r.zone}, ${r.express ? "express" : "standard"}, ${r.member ? `member for ${r.year} years` : "not a member"}, ${r.fragile ? "fragile" : "not fragile"}, ${r.returned ? "returned" : "not returned"}`).join("\n")}
What is the total of all ${rows.length} bills?`;
  const bill = (r) => {
    let p = base[r.zone - 1] + per * Math.max(0, r.kg - (r.zone === 3 && !r.express ? 10 : 5));
    const pays = r.express && (!r.member || (r.kg > 20 && r.year < loyal));
    if (pays) p += ex;
    if (r.fragile && !pays) p += fr;
    if (r.member && r.zone !== 1) p -= off;
    if (!r.fragile || r.member) p = Math.min(p, cap);
    if (r.returned && (!r.express || r.zone === 1)) p = Math.floor(p / 2);
    return p;
  };
  return { text, key: sum(rows.map(bill)) };
}

function truth({ int, shuffle, chance }, big) {
  const N = shuffle(["Ada", "Ben", "Cleo", "Dan", "Eva", "Finn", "Gia", "Hugo", "Ines", "Jon", "Kim", ...(big ? ["Leo", "Mia", "Nils", "Ora", "Pia"] : [])]), n = N.length;
  const S = N.map((_, i) => {
    const [a, b, c] = shuffle([...N.keys()].filter((x) => x !== i)), k = big ? int(6, 10) : int(4, 7), v = chance(0.5);
    return [
      { t: `Exactly one of ${N[a]} and ${N[b]} is a liar.`, f: (x) => x[a] !== x[b] },
      { t: `If ${N[a]} is truthful, then ${N[b]} is ${v ? "truthful" : "a liar"}.`, f: (x) => !x[a] || x[b] === +v },
      { t: `At least ${k} of the ${n} people are truthful.`, f: (x) => sum(x) >= k },
      { t: `Among ${N[a]}, ${N[b]} and ${N[c]}, exactly two are truthful.`, f: (x) => x[a] + x[b] + x[c] === 2 },
      { t: `${N[a]} is a liar or ${N[b]} is truthful, possibly both.`, f: (x) => !x[a] || !!x[b] },
      { t: `The number of liars among all ${n} people is ${v ? "even" : "odd"}.`, f: (x) => (n - sum(x)) % 2 === (v ? 0 : 1) },
    ][int(0, 5)];
  });
  let key = 0;
  for (let m = 0; m < 2 ** n; m++) { const x = N.map((_, i) => (m >> i) & 1); if (S.every((s, i) => s.f(x) === !!x[i])) key++; }
  const text = `Each of ${n} people is either truthful (every statement true) or a liar (every statement false). Each makes one statement.
${S.map((s, i) => `${N[i]}: "${s.t}"`).join("\n")}
How many different assignments of truthful and liar to the ${n} people are consistent with all statements?`;
  return key >= 2 && key <= 60 ? { text, key } : null;
}

function portfolio({ int, shuffle }, big) {
  const n = big ? 18 : 13, P = "ABCDEFGHIJKLMNOPQR".slice(0, n).split(""), v = P.map(() => int(12, 60)), c = P.map(() => int(6, 28)), s = P.map(() => int(1, 6));
  const B = Math.floor(sum(c) * 0.45), Q = Math.floor(sum(s) * 0.45), o = shuffle([...P.keys()]), bon = int(9, 18), pen = int(8, 16), extra = int(6, 12);
  const N = (i) => P[o[i]];
  const text = `Choose any set of these projects.
${P.map((p, i) => `${p}: value ${v[i]}, cost ${c[i]}, staff ${s[i]}`).join("\n")}
The budget is ${B} and there are ${Q} staff. If project ${N(0)} is chosen, the budget rises by ${extra}, unless ${N(1)} is also chosen. ${N(2)} requires ${N(3)} or ${N(4)}. ${N(5)} and ${N(6)} exclude each other, unless ${N(7)} is chosen. Choosing both ${N(8)} and ${N(9)} adds ${bon} to the value. Choosing two or more of ${N(10)}, ${N(11)} and ${N(12)} takes ${pen} off the value once. If neither ${N(3)} nor ${N(7)} is chosen, at most ${big ? "six" : "five"} projects may be chosen.
What is the highest possible total value?`;
  let best = 0;
  for (let m = 0; m < 2 ** n; m++) {
    const x = P.map((_, i) => (m >> i) & 1), y = (i) => x[o[i]];
    if (sum(x.map((k, i) => k * c[i])) > B + (y(0) && !y(1) ? extra : 0) || sum(x.map((k, i) => k * s[i])) > Q) continue;
    if ((y(2) && !y(3) && !y(4)) || (y(5) && y(6) && !y(7)) || (!y(3) && !y(7) && sum(x) > (big ? 6 : 5))) continue;
    best = Math.max(best, sum(x.map((k, i) => k * v[i])) + (y(8) && y(9) ? bon : 0) - (y(10) + y(11) + y(12) >= 2 ? pen : 0));
  }
  return { text, key: best };
}

export const families = { staffing, sequence, billing, truth, portfolio };
export function makeTasks(seed, perFamily, level = 1) {
  const out = [];
  Object.entries(families).forEach(([family, make], f) => {
    for (let i = 0, k = 0; i < perFamily; k++) { const t = make(kit(seed * 100003 + f * 1009 + k * 7919), level > 1); if (t) { out.push({ id: `${family}-L${level}-${seed}-${i + 1}`, family, ...t }); i++; } }
  });
  return out;
}
