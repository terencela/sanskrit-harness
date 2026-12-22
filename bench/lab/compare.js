import { challenge } from "./challenge.js";
import { cases } from "./cases.js";
import { route } from "../../src/route.js";
import { callModel } from "../../src/model.js";
import { choiceSchema } from "../../src/mini.js";
for (const [i, [domain, text, key]] of (process.argv.includes("--challenge")
  ? challenge
  : cases
).entries()) {
  const question =
    text + " Return the selected letter alone as the short answer.";
  const direct = async () =>
    (
      await callModel({
        backend: "ollama",
        model: "gemma4:latest",
        system: "",
        user: question,
        schema: choiceSchema("ABC"),
      })
    ).data.short;
  const start = Date.now();
  let single;
  if (i % 2 === 0) single = await direct();
  const report = await route(question, { labels: "ABC" });
  if (i % 2) single = await direct();
  console.log(
    JSON.stringify({
      i,
      domain,
      key,
      single,
      path: report.path,
      small: report.packet?.proposal,
      answer: report.result.final.short,
      calls: report.calls?.length ?? 0,
      pairMs: Date.now() - start,
    }),
  );
}
