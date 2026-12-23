#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { reason, run, render } from "../src/index.js";
import { pick } from "../src/pick.js";
import { live } from "../src/live.js";
import { QUICK } from "../src/fast.js";

// Codex keeps commands in a sandbox, and in there a second Codex cannot start.
const explain = (e) => {
  if (process.env.CODEX_SANDBOX && /not permitted|sandbox|network|ENOTFOUND|exit 1/i.test(e?.message ?? "")) console.error("Codex blocked the harness, because it starts Codex again to hear the different voices.\nRun the same command once more outside the sandbox: ask the user to approve it.");
  else if (e?.code === "ENOENT") console.error("The harness needs Codex or Claude Code. Install one of them, sign in and try again.");
  else console.error(e?.message ?? e);
  process.exit(1);
};
process.on("uncaughtException", explain).on("unhandledRejection", explain);

const args = process.argv.slice(2);
const flag = (n) => {
  const i = args.indexOf(n);
  if (i < 0) return null;
  const [, v] = args.splice(i, 2);
  return v;
};
const bool = (n) => {
  const i = args.indexOf(n);
  if (i < 0) return false;
  args.splice(i, 1);
  return true;
};
const explicitModel = flag("--model");
const { backend, model } = pick({ backend: flag("--backend") ?? undefined, model: explicitModel ?? undefined }); // built for small models; --model takes a bigger one
const auto = bool("--auto");
const profile = flag("--profile") ?? "local";
const review = bool("--review");
const panel = bool("--council");
const choices = flag("--choices");
const compact = bool("--mini");
const loop = bool("--loop");
let legacy = bool("--legacy");
const exact = bool("--solve");
const full = bool("--full");
const deep = bool("--deep"); // the slow, thorough version
const quick = bool("--quick"); // no voices, about half a minute
const quiet = bool("--quiet");
const rounds = flag("--rounds");
const file = flag("--from-json"); // re-run the engine on a saved record, no model call
const json = bool("--json");
// Ten steps are the default for Claude. The review loop runs with --loop, --rounds or a local model.
if (!auto && !panel && !compact && !choices && !loop && rounds === null && backend !== "ollama") legacy = true;
if (bool("-h") || bool("--help")) {
  console.log(`sanskrit "question"            answer in under a minute, you watch it argue (Codex or Claude Code login, or API if ANTHROPIC_API_KEY)
  --deep                 takes about four minutes and thinks harder, for big decisions
  --quick                about half a minute, without the three voices
  --full                 show all ten steps with scores instead of the short answer
  --quiet                only the answer, without the live steps
  --loop                 draft, test and revise in rounds (default with --backend ollama)
  --solve                translate the problem into rules, then compute the exact answer (Codex or Claude Code login)
  --auto [--profile local|claude|openai] [--review] [--choices ABC]\n  --council or --mini [--choices ABC] (local Qwen3)   --rounds 0..4
  --backend claude|codex|api|ollama   --model <id> (default: claude-haiku-5-5, in Codex gpt-6-luna)   --json (full record + computed result)
  --from-json file.json  re-check and re-render a saved record, no model call
  echo "question" | sanskrit`);
  process.exit(0);
}
let out;
if (file) {
  const parsed = JSON.parse(readFileSync(file, "utf8"));
  const record = parsed.record ?? parsed;
  if (record.decision) {
    const { analyse } = await import("../src/rnf/engine.js");
    const review = analyse(record);
    console.log(
      JSON.stringify(
        {
          scope: "Offline scoring only",
          chosen: review.chosen,
          errors: review.errors,
          warnings: review.warnings,
        },
        null,
        2,
      ),
    );
    process.exit(review.errors.length ? 1 : 0);
  }
  const result = run(record);
  out = { record, result, markdown: render(record, result) };
} else {
  const q = args.join(" ").trim() || readFileSync(0, "utf8").trim();
  if (!q) {
    console.error("no question");
    process.exit(2);
  }
  if (exact) {
    const { solveProblem } = await import("../src/solve/index.js");
    const { frontier } = await import("../src/frontier.js");
    const r = await solveProblem(q, { call: (x) => frontier({ model: explicitModel ?? (backend === "codex" ? "gpt-6.2-sol" : "claude-sonnet-5-5"), ...x }) });
    if (json) console.log(JSON.stringify(r, null, 2));
    else if (r.answer === null) console.log("This problem could not be turned into exact rules.");
    else {
      const names = r.ir.variables.map((v) => `- ${v.meaning || v.name}: ${r.result.example?.[v.name]}`).join("\n");
      console.log(`Answer: ${r.answer}`);
      if (names) console.log(`One solution:\n${names}`);
      console.log(`Rules used:\n${r.ir.constraints.map((c) => `- ${c.text}`).join("\n") || "- none"}`);
      console.log(r.verdict === "unverified" ? "Check this one: the readings of the problem did not agree." : `Two independent readings gave the same answer${r.verdict === "reconciled" ? " after a repair" : ""}.`);
    }
    process.exit(["agreed", "reconciled"].includes(r.verdict) ? 0 : 1);
  }
  if (auto) {
    if (panel || compact || legacy) throw Error("Choose one mode");
    const { route } = await import("../src/route.js");
    const report = await route(q, { profile, labels: choices, review });
    console.log(
      json
        ? JSON.stringify(report, null, 2)
        : [
            report.result.final.answer,
            report.result.final.limitation,
            report.path,
          ]
            .filter(Boolean)
            .join("\n"),
    );
    if (report.result.ok === false) process.exitCode = 1;
  } else if (panel) {
    if (legacy || compact) throw Error("Choose one mode");
    const { council } = await import("../src/council.js");
    const report = await council(q, choices, {
      model: explicitModel ?? "qwen3:1.7b",
    });
    const { final } = report.result;
    console.log(
      json
        ? JSON.stringify(report, null, 2)
        : [
            ...report.panel.map(
              (v) => v.role + " — " + (v.short ?? v.position),
            ),
            final.answer,
            final.dissent,
            final.fallback,
          ]
            .filter(Boolean)
            .join("\n"),
    );
    process.exitCode = report.result.ok ? 0 : 1;
  } else if (choices) {
    if (!compact || legacy) throw Error("Use --mini --choices ABC");
    const { choose } = await import("../src/mini.js");
    const report = await choose(q, choices, {
      model: explicitModel ?? "qwen3:1.7b",
    });
    console.log(
      json
        ? JSON.stringify(report, null, 2)
        : report.result.final.answer + " (" + report.votes.join(", ") + ")",
    );
    process.exitCode = report.result.ok ? 0 : 1;
  } else if (compact) {
    if (legacy) throw Error("Choose one mode");
    const { mini } = await import("../src/mini.js");
    const report = await mini(q, {
      model: explicitModel ?? "qwen3:1.7b",
      maxRounds: rounds === null ? 1 : Number(rounds),
    });
    const { result, draft } = report;
    console.log(
      json
        ? JSON.stringify(report, null, 2)
        : [
            result.ok ? draft.answer : "Vorläufig: " + draft.answer,
            draft.reason,
            ...result.errors,
          ].join("\n"),
    );
    process.exitCode = result.ok ? 0 : 1;
  } else if (legacy) {
    const brief = !full && !json, screen = brief && !deep && !quiet ? live() : null;
    try { out = await reason(q, { backend, model, brief, deep, effort: quick ? QUICK : undefined, onStep: screen?.step }); screen?.end(); }
    catch (e) { screen?.end(false); throw e; }
  }
  else {
    const { reason: iterate } = await import("../src/rnf/loop.js");
    const report = await iterate(q, {
      backend,
      model,
      maxRounds: rounds === null ? undefined : Number(rounds),
    });
    const { result, record } = report;
    console.log(
      json
        ? JSON.stringify(report, null, 2)
        : [
            result.ok
              ? result.final.answer
              : "Review incomplete. Candidate only: " + result.final.answer,
            record.decision.why,
            "Review: " +
              result.stop_reason +
              " | Revisions: " +
              result.rounds +
              " | Confidence: " +
              result.confidence.label,
            ...result.confidence.reasons,
            ...result.remaining_uncertainty,
            ...record.flip_conditions.map(
              (f) => f.information + " → " + f.would_favor,
            ),
          ].join("\n"),
    );
    process.exitCode = result.ok ? 0 : 1;
  }
}
if (out)
  console.log(
    json
      ? JSON.stringify({ record: out.record, result: out.result }, null, 2)
      : out.markdown,
  );
if (out) process.exitCode = out.result.ok ? 0 : 1;
