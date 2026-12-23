// Isolated structured calls to Claude Code and Codex: empty folder, no personal settings, skills or MCP servers.
import { spawn } from "node:child_process";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const APP = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex";
export const CODEX = process.env.CODEX_BIN || (existsSync(APP) ? APP : "codex");

function run(cmd, args, input, cwd, timeout) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd, timeout, stdio: ["pipe", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code, sig) => (code === 0 ? resolve(out) : reject(new Error(`${sig ? "timeout" : `exit ${code}`}: ${(/"message":"[^"]+"/.exec(out)?.[0] ?? (err || out)).slice(-400)}`))));
    p.stdin.on("error", () => {}); p.stdin.end(input);
  });
}

// tools: false = pure model, true = the product as an agent that may run code.
export async function frontier({ model, system = "", user, schema, tools = false, effort = process.env.HARNESS_EFFORT || "high", files = {}, timeout = 900000 }) {
  const dir = await mkdtemp(join(tmpdir(), "harness-")), t0 = Date.now();
  try {
    for (const [name, text] of Object.entries(files)) await writeFile(join(dir, name), text);
    if (model.startsWith("gpt")) {
      const s = join(dir, "schema.json"), o = join(dir, "out.json");
      await writeFile(s, JSON.stringify(schema));
      const out = await run(CODEX, ["exec", "--json", "--ephemeral", "--ignore-user-config", "--skip-git-repo-check", "-c", "approval_policy=\"never\"", "-c", `model_reasoning_effort="${effort}"`, "-s", tools ? "workspace-write" : "read-only", "-C", dir, "-m", model, "--output-schema", s, "-o", o, "-"], `${system}\n\n${tools ? "" : "Do not run any commands or tools.\n\n"}${user}`, dir, timeout);
      const ev = out.split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l));
      const u = ev.findLast((e) => e.usage)?.usage ?? {};
      const commands = ev.filter((e) => e.type === "item.completed" && e.item?.type === "command_execution").length;
      return { data: JSON.parse(await readFile(o, "utf8")), usage: { cost: null, tokens: u.output_tokens ?? 0, ms: Date.now() - t0, commands } };
    }
    const args = ["-p", "--output-format", "json", "--json-schema", JSON.stringify(schema), "--setting-sources", "", "--strict-mcp-config", "--disable-slash-commands", "--no-session-persistence", "--effort", effort, "--model", model];
    if (tools) args.push("--tools", "Bash,Write,Read", "--allowedTools", "Write", "Read", "--settings", JSON.stringify({ sandbox: { enabled: true, autoAllowBashIfSandboxed: true, allowUnsandboxedCommands: false } }), "--append-system-prompt", system || "Work only inside the current folder.");
    else args.push("--tools", "", "--system-prompt", system || "Solve the problem.");
    const j = JSON.parse(await run("claude", args, user, dir, timeout));
    if (j.is_error || !j.structured_output) throw new Error(`claude: ${String(j.result).slice(0, 300)}`);
    return { data: j.structured_output, usage: { cost: j.total_cost_usd ?? 0, tokens: j.usage?.output_tokens ?? 0, ms: Date.now() - t0, turns: j.num_turns, denied: j.permission_denials?.length ?? 0 } };
  } finally { await rm(dir, { recursive: true, force: true }); }
}
