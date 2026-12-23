import test from "node:test";
import assert from "node:assert/strict";
import { pick } from "../src/pick.js";

const both = () => true, none = () => false;
test("inside Codex it uses the small Codex model", () => assert.deepEqual(pick({ env: { CODEX_THREAD_ID: "x" }, has: both }), { backend: "codex", model: "gpt-6-luna" }));
test("otherwise Claude stays the default", () => {
  assert.deepEqual(pick({ env: {}, has: both }), { backend: "claude", model: "claude-haiku-5-5" });
  assert.deepEqual(pick({ env: {}, has: none }), { backend: "claude", model: "claude-haiku-5-5" });
  assert.equal(pick({ env: { ANTHROPIC_API_KEY: "x" }, has: both }).backend, "api");
});
test("with only Codex installed it uses Codex", () => assert.equal(pick({ env: {}, has: (n) => /codex/.test(n) }).backend, "codex"));
test("a named model or backend decides", () => {
  assert.deepEqual(pick({ model: "gpt-6.2-sol", env: {}, has: both }), { backend: "codex", model: "gpt-6.2-sol" });
  assert.equal(pick({ model: "claude-sonnet-5-5", env: { CODEX_THREAD_ID: "x" }, has: both }).backend, "claude");
  assert.equal(pick({ backend: "ollama", env: { CODEX_THREAD_ID: "x" }, has: both }).model, "gemma4:latest");
});
