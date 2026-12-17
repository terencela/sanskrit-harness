import { spawn } from "node:child_process";
import { schema } from "./schema.js";
import { SYSTEM, userPrompt } from "./prompt.js";

const DEFAULT_MODEL = process.env.SANSKRIT_MODEL || "claude-sonnet-5-5";

function sh(cmd, args, input) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { stdio: ["pipe", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(`${cmd} exited ${code}: ${err.slice(0, 500)}`))));
    p.stdin.end(input);
  });
}

// Uses the logged-in Claude Code CLI, no API key needed.
export async function claudeCli(question, { model = DEFAULT_MODEL } = {}) {
  const out = await sh("claude", ["-p", "--output-format", "json", "--json-schema", JSON.stringify(schema), "--system-prompt", SYSTEM, "--tools", "", "--no-session-persistence", "--model", model], userPrompt(question));
  const j = JSON.parse(out);
  if (j.is_error) throw new Error(`claude error: ${j.result}`);
  const rec = j.structured_output ?? (typeof j.result === "string" ? JSON.parse(j.result) : j.result);
  if (!rec) throw new Error("claude returned no structured output");
  return rec;
}

// Direct API, needs ANTHROPIC_API_KEY. Forces one tool call whose input is the record.
export async function api(question, { model = DEFAULT_MODEL } = {}) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("ANTHROPIC_API_KEY not set");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 8000, system: SYSTEM, messages: [{ role: "user", content: userPrompt(question) }],
      tools: [{ name: "record", description: "Submit the 10-step reasoning record", input_schema: schema }], tool_choice: { type: "tool", name: "record" } }),
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = await res.json();
  const block = j.content.find((b) => b.type === "tool_use");
  if (!block) throw new Error("API returned no tool call");
  return block.input;
}

export const backends = { claude: claudeCli, api };
