import { spawn } from "node:child_process";
const DEFAULT_MODEL = process.env.SANSKRIT_MODEL || "claude-sonnet-5-5";

function sh(cmd, args, input) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { timeout: 180000, stdio: ["pipe", "pipe", "pipe"] });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (c) => (c === 0 ? resolve(out) : reject(new Error(`${cmd} exited ${c}: ${(err || out.match(/hit your [^"]{1,90}limit[^"]{0,60}/i)?.[0] || "check CLI login and usage").slice(0, 400)}`))));
    p.stdin.end(input);
  });
}

// One structured call. Returns { data, usage: { cost, ms } }. cost is null when the backend does not report it.
export async function callModel({ backend = "claude", system, user, schema, model = DEFAULT_MODEL, timeout = 180000, limit = 5000, research = false }) {
  if (backend === "ollama") {
    const start = Date.now();
    const res = await fetch("http://127.0.0.1:11434/api/chat", {
      method:"POST", signal:AbortSignal.timeout(timeout),
      headers:{"content-type":"application/json"},
      body: JSON.stringify({model,stream:false,think:false,format:schema,
        options:{temperature:0,num_ctx:16384,num_predict:limit},
        messages:[{role:"system",content:system},{role:"user",content:user}]})
    });
    if (!res.ok) throw Error(await res.text());
    const response = await res.json();
    const text = response.message.content;
    return {data:schema ? JSON.parse(text) : text,usage:{cost:null,tokens:response.eval_count,ms:Date.now()-start}};
  }
  if (backend === "openai") {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw Error("OPENAI_API_KEY not set");
    const start = Date.now();
    const res = await fetch("https://api.openai.com/v1/responses", {
      method:"POST",signal:AbortSignal.timeout(timeout),
      headers:{"Authorization":"Bearer "+key,"Content-Type":"application/json"},
      body:JSON.stringify({model,instructions:system,input:user,store:false,
        max_output_tokens:4096,text:{format:{type:"json_schema",name:"decision",strict:true,schema}}})
    });
    if(!res.ok)throw Error("Responses API status "+res.status);
    const body=await res.json();
    const text=body.output?.flatMap(item=>item.content??[]).find(c=>c.type==="output_text")?.text;
    if(body.status!=="completed"||!text)throw Error("Incomplete structured response");
    return {data:JSON.parse(text),usage:{ms:Date.now()-start,tokens:body.usage?.total_tokens,cost:null}};
  }
  if (backend === "api") {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("ANTHROPIC_API_KEY not set");
    const t = Date.now();
    const res = await fetch("https://api.anthropic.com/v1/messages", { signal: AbortSignal.timeout(timeout), method: "POST", headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model, max_tokens: 10000, system, messages: [{ role: "user", content: user }], tools: [{ name: "record", description: "Submit the record", input_schema: schema }], tool_choice: { type: "tool", name: "record" } }) });
    if (!res.ok) throw new Error(`API ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const j = await res.json();
    const b = j.content.find((x) => x.type === "tool_use");
    if (!b) throw new Error("API returned no tool call");
    return { data: b.input, usage: { cost: null, ms: Date.now() - t, tokens: (j.usage?.input_tokens ?? 0) + (j.usage?.output_tokens ?? 0) } };
  }
  const args = ["-p", "--output-format", "json", "--json-schema", JSON.stringify(schema), "--system-prompt", system, "--no-session-persistence", "--model", model];
  if (research) args.push("--tools", "WebSearch,WebFetch", "--allowedTools", "WebSearch", "WebFetch"); else args.push("--tools", "");
  const j = JSON.parse(await sh("claude", args, user));
  if (j.is_error) throw new Error(`claude error: ${j.result}`);
  const data = j.structured_output ?? (typeof j.result === "string" ? JSON.parse(j.result) : j.result);
  if (!data) throw new Error("claude returned no structured output");
  return { data, usage: { cost: j.total_cost_usd ?? null, ms: j.duration_ms ?? 0 } };
}

// Plain one-shot call, used as the simple baseline agent in the benchmark.
export async function callPlain({ system = "", user, model = DEFAULT_MODEL }) {
  const args = ["-p", "--output-format", "json", "--no-session-persistence", "--tools", "", "--model", model];
  if (system) args.push("--system-prompt", system);
  const j = JSON.parse(await sh("claude", args, user));
  if (j.is_error) throw new Error(`claude error: ${j.result}`);
  return { text: j.result, usage: { cost: j.total_cost_usd ?? null, ms: j.duration_ms ?? 0 } };
}
