// Which login and which small model to use. Inside Codex it uses Codex, inside Claude Code it uses Claude.
import { existsSync } from "node:fs";
import { delimiter, join } from "node:path";
import { CODEX } from "./frontier.js";

export const SMALL = { claude: "claude-haiku-5-5", api: "claude-haiku-5-5", codex: "gpt-6-luna", ollama: "gemma4:latest" };
const EXT = process.platform === "win32" ? [".exe", ".cmd", ""] : [""];
const onPath = (name) => (name.includes("/") ? existsSync(name) : (process.env.PATH ?? "").split(delimiter).some((d) => EXT.some((x) => existsSync(join(d, name + x)))));

export function pick({ backend, model, env = process.env, has = onPath } = {}) {
  const wanted = model ?? env.SANSKRIT_MODEL;
  backend ??= wanted?.startsWith("gpt") ? "codex"
    : wanted?.startsWith("claude") ? (env.ANTHROPIC_API_KEY ? "api" : "claude")
    : Object.keys(env).some((k) => /^CODEX_(THREAD_ID|SANDBOX|CI)/.test(k)) ? "codex"
    : env.ANTHROPIC_API_KEY ? "api"
    : !has("claude") && has(CODEX) ? "codex"
    : "claude";
  return { backend, model: wanted ?? SMALL[backend] };
}
