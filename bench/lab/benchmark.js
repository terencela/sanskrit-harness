import { council } from "../../src/council.js";
import { choose, choiceSchema } from "../../src/mini.js";
import { reason } from "../../src/rnf/loop.js";
import { callModel, callPlain } from "../../src/model.js";

import {cases} from "./cases.js";
const backend = process.env.SANSKRIT_BACKEND || "claude";
if (!["claude", "ollama"].includes(backend))
  throw Error("Use claude or ollama");
const model =
  process.env.SANSKRIT_MODEL ||
  (backend === "ollama" ? "gemma4:latest" : "claude-sonnet-5-5");
const compact = backend === "ollama" && model === "qwen3:1.7b";
for (const [i, [domain, text, key]] of cases.entries()) {
  const question =
    text + " Return the selected letter alone as the short answer.";
  for (const mode of process.argv.includes("--council")
    ? ["council"]
    : i % 2
      ? ["loop", "direct"]
      : ["direct", "loop"]) {
    const start = Date.now();
    try {
      const out =
        mode === "council"
          ? await council(question, "ABC", { model })
          : mode === "loop"
            ? compact
              ? await choose(question, "ABC", { model })
              : await reason(question, { model, backend })
            : backend === "ollama"
              ? await callModel({
                  backend,
                  model,
                  system: "",
                  user: question,
                  schema: compact ? choiceSchema("ABC") : undefined,
                })
              : await callPlain({ user: question, model });
      const raw = (
        out.result?.final.short ??
        out.data?.short ??
        out.data ??
        out.text
      ).trim();
      const answer = raw.split("\n").at(-1).replace(/[* .]/g, "").toUpperCase();
      const usage = out.result?.usage ?? out.usage;
      console.log(
        JSON.stringify({
          i,
          domain,
          model,
          mode,
          votes: out.votes,
          answer: answer.length === 1 ? answer : "unparsed",
          key,
          correct: answer === key && (out.result?.ok ?? true),
          answerCorrect: answer === key,
          errors: out.result?.errors,
          stop: out.result?.stop_reason,
          ms: Date.now() - start,
          calls: usage.calls ?? 1,
          cost: usage.costKnown === false ? null : usage.cost,
        }),
      );
    } catch (error) {
      console.error(mode, error.message.slice(0, 180));
      process.exitCode = 1;
    }
  }
}
