// Explicit blocking relations within one scope. No global ordering by rule number.
export function resolve(input, rules) {
  const applicable = rules.filter((rule) => rule.when(input));
  const blocked = new Set(applicable.flatMap((rule) => rule.blocks ?? []));
  const remaining = applicable.filter((rule) => !blocked.has(rule.id));
  const trace = {
    matched: applicable.map((r) => r.id),
    blocked: applicable.filter((r) => blocked.has(r.id)).map((r) => r.id),
  };
  if (remaining.length !== 1)
    return { ...trace, status: remaining.length ? "conflict" : "unsupported" };
  const rule = remaining[0];
  return {
    ...trace,
    status: "applied",
    rule: rule.id,
    value: rule.apply(input),
  };
}

// Restricted regular external vowel junctions in continuous IAST spelling.
export function sandhi(first, second) {
  const left = first.normalize("NFC"),
    right = second.normalize("NFC");
  const family = { a:"a", ā:"a", i:"i", ī:"i", u:"u", ū:"u", ṛ:"ṛ", ṝ:"ṛ" };
  const x=family[left.at(-1)];
  // Longest token first: ai and au are single vowels.
  const vowel=right.match(/^(ai|au|[aāiīuūṛṝeo])/)?.[0];
  if(!x || !vowel || /a[iu]$/.test(left)) return {status:"unsupported"};
  const y=family[vowel]??vowel;
  const suffix=right.slice(vowel.length);
  const join=sound=>left.slice(0,-1)+sound+suffix;
  const afterA = x==="a";
  return resolve({x,y},[
    {id:"6.1.77",when:()=>!afterA,apply:()=>join(({i:"y",u:"v",ṛ:"r"})[x]+vowel)},
    {id:"6.1.87",when:()=>afterA,apply:()=>join(({i:"e",u:"o",ṛ:"ar"})[y])},
    {id:"6.1.88",when:()=>afterA && ["e","o","ai","au"].includes(y),
      blocks:["6.1.87"],apply:()=>join(["e","ai"].includes(y)?"ai":"au")},
    {id:"6.1.101",when:()=>x===y,blocks:["6.1.77","6.1.87"],
      apply:()=>join(({a:"ā",i:"ī",u:"ū",ṛ:"ṝ"})[x])}
  ]);
}

export function checkOffer(
  { base, fee = 0, available = true },
  limit = Infinity,
) {
  if (
    ![base, fee].every((v) => v === null || (Number.isSafeInteger(v) && v >= 0))
  )
    throw Error("Use nonnegative integer minor units");
  const total = base === null || fee === null ? null : base + fee;
  if (total !== null && !Number.isSafeInteger(total))
    throw Error("Total too large");
  const decision = resolve({ total, available }, [
    { id: "rank", when: () => true, apply: () => total },
    {
      id: "unconfirmed",
      when: () => total === null || available !== true,
      blocks: ["rank"],
      apply: () => null,
    },
    {
      id: "excluded",
      when: () => available === false || (total !== null && total >= limit),
      blocks: ["rank", "unconfirmed"],
      apply: () => null,
    },
  ]);
  return { ...decision, total };
}

// Only accept a fully recognized request. Preserve all other questions for the model.
export function cheapest(question, labels) {
  const text = question
    .replace(/ Return the selected letter alone as the short answer\.$/, "")
    .trim();
  const match =
    /^(?:pick )?cheapest (?:available|confirmed total|total)(?: under (?:CHF )?(\d{1,8}))?[.:] (.+?)\.?$/i.exec(
      text,
    );
  if (!match) return null;
  const offers = new Map();
  for (const part of match[2].split(/[,;]\s*/)) {
    const row =
      /^([A-Z]) (?:costs )?(\d{1,8})(?: (?:plus |\+ )(?:mandatory )?(\d{1,8}|unknown)(?: fee)?)?(?: (sold out|all included))?$/.exec(
        part,
      );
    if (!row || !labels.includes(row[1]) || offers.has(row[1])) return null;
    const [, label, price, extra, status] = row;
    offers.set(
      label,
      checkOffer(
        {
          base: Number(price),
          fee: extra === "unknown" ? null : Number(extra ?? 0),
          available: status !== "sold out",
        },
        Number(match[1] ?? Infinity),
      ),
    );
  }
  if (offers.size !== labels.length) return null;
  const eligible = [...offers]
    .filter(([, o]) => o.rule === "rank")
    .sort((a, b) => a[1].total - b[1].total);
  const unique =
    eligible.length > 0 && eligible[0][1].total !== eligible[1]?.[1].total;
  const winner = unique ? eligible[0][0] : "";
  return {
    offers: Object.fromEntries(offers),
    votes: [],
    result: {
      ok: unique,
      final: { answer: winner || "Unresolved", short: winner },
      errors: unique ? [] : ["No unique confirmed minimum"],
      stop_reason: "price_rules",
      usage: { calls: 0, cost: 0, ms: 0 },
    },
  };
}
