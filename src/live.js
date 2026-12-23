// Shows the argument while it happens, on stderr, so the answer on stdout stays clean for pipes.
export function live(out = process.stderr) {
  const t0 = Date.now(), tty = out.isTTY && !process.env.NO_COLOR, width = Math.min(out.columns ?? 100, 110);
  const paint = (code, t) => (tty ? `\x1b[${code}m${t}\x1b[0m` : t);
  const secs = () => `${Math.round((Date.now() - t0) / 1000)}s`.padStart(4);
  const wrap = (t, indent) => {
    const lines = [""];
    for (const w of t.replace(/\s+/g, " ").trim().split(" ")) (lines.at(-1) + w).length + 1 > width - indent ? lines.push(w) : (lines[lines.length - 1] += (lines.at(-1) ? " " : "") + w);
    return lines.join(`\n${" ".repeat(indent)}`);
  };
  let doing = "Hearing all sides";
  const clear = () => tty && out.write("\r\x1b[2K");
  const tick = () => tty && out.write(`\r\x1b[2K${paint(90, `${secs()}  ${doing} ...`)}`);
  const timer = tty ? setInterval(tick, 1000) : null;
  timer?.unref();
  const next = { "All sides heard": "Thinking it through", "Checked by code": "Writing the first draft", "First draft": "A strict reviewer reads it", "Reviewer objects": "Rewriting the answer" };
  tick();
  return {
    step({ step, text }) {
      clear();
      out.write(`${paint(90, secs())}  ${paint(step === "The catch" || step.startsWith("Reviewer") ? "1;38;5;208" : "1", step)}\n      ${wrap(text, 6)}\n`);
      doing = next[step] ?? doing;
      tick();
    },
    end(ok = true) { clearInterval(timer); clear(); if (ok) out.write(`${paint(90, secs())}  ${paint(1, "Done")}\n\n`); },
  };
}
