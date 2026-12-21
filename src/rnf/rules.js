// Meta-rules: the control layer over inference. Code enforces them; the trace records which fired.
export const META_RULES = [
  { id: "M1", name: "constraints-first", text: "Hard constraints are applied before any scoring. An option that fails one is pruned, not scored." },
  { id: "M2", name: "evidence-or-assumption", text: "A claim without evidence is an assumption. Unknowns never become facts silently." },
  { id: "M3", name: "answer-must-compile", text: "The decision must trace through derivation steps back to at least one evidenced fact. Dangling references and wrong arithmetic reject the record." },
  { id: "M4", name: "ties-and-exceptions", text: "A thin margin, an unknown constraint check or a weight flip lowers confidence; it never changes the winner by hand." },
  { id: "M5", name: "jump-back", text: "A blocking test sends the loop to the step it names; later steps are redone." },
  { id: "M6", name: "stop", text: "Stop when verified, when the effort budget is spent, or when an iteration brought no progress. Remaining uncertainty is always disclosed." },
  { id: "M7", name: "confidence-not-percent", text: "Utility (ordinal, from stated weights) and confidence (High/Medium/Low with reasons) are separate. No invented percentages." },
];

// Effort scales with difficulty and stakes: number of revision rounds allowed after the first critique.
export const budgetFor = ({ difficulty, stakes }) => {
  const i = { low: 0, medium: 1, high: 2 };
  return (i[difficulty] ?? 1) + (i[stakes] ?? 1);
};
