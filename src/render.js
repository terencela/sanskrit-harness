const list = (a) => (a.length ? a.map((x) => `- ${x}`).join("\n") : "- none");
export function render(rec, res) {
  const L = [];
  L.push(`# ${rec.goal}\n`);
  L.push(`**Answer:** ${rec.final_answer.answer}`);
  L.push(`**Why:** ${rec.final_answer.why}`);
  L.push(`**Chosen:** ${res.chosen.id} ${res.chosen.name} · **Confidence:** ${res.confidence.value} (${res.confidence.label})\n`);
  if (!res.ok) L.push(`> Rejected by checks:\n${res.errors.map((e) => `> - ${e}`).join("\n")}\n`);
  if (res.warnings.length) L.push(`> Warnings:\n${res.warnings.map((e) => `> - ${e}`).join("\n")}\n`);
  L.push(`## 2. Facts and assumptions\n**Facts**\n${list(rec.facts)}\n\n**Assumptions**\n${list(rec.assumptions)}\n`);
  const s = rec.structure;
  L.push(`## 3. Structure\n- Actors: ${s.actors.join("; ") || "—"}\n- Objects: ${s.objects.join("; ") || "—"}\n- Constraints: ${s.constraints.join("; ") || "—"}\n- Causes: ${s.causes.join("; ") || "—"}\n- Dependencies: ${s.dependencies.join("; ") || "—"}\n`);
  if (rec.roles) L.push(`**The six roles (kāraka)** around "${rec.roles.action}"\n- Who does it: ${rec.roles.doer}\n- What it is done to: ${rec.roles.object}\n- By what means: ${rec.roles.means}\n- For whom: ${rec.roles.for_whom}\n- Away from what: ${rec.roles.away_from}\n- Where and when: ${rec.roles.setting}\n`);
  L.push(`## 4. Unknowns\n${list(rec.unknowns.map((u) => `${u.question} (${u.impact})`))}\n`);
  L.push(`## 5. Options`);
  for (const o of rec.options) L.push(`**${o.id} ${o.name}** — ${o.summary}\n  Pros: ${o.pros.join("; ") || "—"} · Cons: ${o.cons.join("; ") || "—"}`);
  if (res.rules?.length) L.push(`\n**Usual rules and exceptions (utsarga, apavāda)**\n${res.rules.map((r) => `- ${r.id} ${r.exception_to ? `exception to ${r.exception_to}` : "usual rule"}: ${r.says}${r.exception_to ? ` Because: ${rec.facts[r.because_fact - 1] ?? "?"}` : ""} → ${r.stands ? "stands" : "beaten"}`).join("\n")}`);
  if (rec.conditions?.length) L.push(`\n**Conditions for every option (anuvṛtti)**\n${rec.conditions.map((c) => `- ${c.condition}${c.broken_by.length ? ` Rules out: ${c.broken_by.join(", ")}` : ""}`).join("\n")}`);
  L.push(`\n## 6. Decision rule\nChoose the option with the highest weighted utility. Weights: ${res.criteria.map((c) => `${c.name} ${c.weight}`).join(", ")} (sum 1.00).\n`);
  L.push(`## 7. Tests\n**Contradictions**\n${list(rec.tests.contradictions)}\n**Exceptions**\n${list(rec.tests.exceptions)}\n**Failure cases**\n${list(rec.tests.failure_cases)}\n`);
  if (rec.objection) L.push(`**The other side's best case (pūrvapakṣa)** for ${rec.objection.for_option}\n${rec.objection.strongest_case}\n\n**Reply:** ${rec.objection.reply}\n`);
  L.push(`## 8. Choice\n| Option | Utility | Why |\n|---|---|---|`);
  for (const u of res.ranked) {
    const top = [...u.parts].sort((a, b) => b.contribution - a.contribution)[0];
    L.push(`| ${u.id} ${u.name} | ${u.utility} | strongest on ${top.criterion} |`);
  }
  L.push(`\nConfidence ${res.confidence.value}: best margin ${res.confidence.margin}; penalties margin ${res.confidence.penalties.margin}, unknowns ${res.confidence.penalties.unknowns}, weight sensitivity ${res.confidence.penalties.weight_sensitivity}.\n`);
  L.push(`## 9. What would change the conclusion`);
  rec.flip_conditions.forEach((f, i) => L.push(`${i + 1}. ${f.information} → favors ${f.would_favor}`));
  if (res.weight_sensitivity.length) L.push(`\nWeights that flip the winner: ${res.weight_sensitivity.map((f) => `${f.criterion} ${f.change} → ${f.new_winner}`).join("; ")}`);
  else L.push(`\nWinner holds when any single weight moves ±50%.`);
  L.push(`\n## 10. Final answer\n${rec.final_answer.answer}`);
  return L.join("\n");
}
