import { reason } from "./src/rnf/loop.js";
import { callModel, callPlain } from "./src/model.js";

const cases = [
  ["logic","Exactly one statement is true. A says C is true. B says A is false. C says A is true. Which statement is true?","B"],
  ["study","Volunteers chose treatment or comparison. Events were 2/100 versus 4/100 respectively. Choose A proven causal benefit, B proven harm, C two percentage points lower observed risk with causality unresolved.","C"],
  ["communication","Client demands a guaranteed date after a missed delivery. Date unknown. Choose A acknowledge impact and offer an update tomorrow, B guarantee Friday, C blame a colleague. Preserve trust without making unsupported promises.","A"],
  ["planning","Cheapest confirmed total under CHF 50. A costs 35 plus 16 fee, B costs 43 all included, C costs 30 plus unknown fee.","B"],
  ["study","Randomized study measured a biomarker only. Choose A survival improved, B survival effect unknown, C survival unchanged.","B"],
  ["communication","A peer privately reports a sensitive disagreement, asks for discretion and wants help. A forward it to everyone, B promise unconditional secrecy, C ask permission to discuss a specific next step privately.","C"]
];
const backend = process.env.SANSKRIT_BACKEND || "claude";
if (!["claude","ollama"].includes(backend)) throw Error("Use claude or ollama");
const model = process.env.SANSKRIT_MODEL || (backend === "ollama" ? "gemma4:latest" : "claude-sonnet-5-5");
for (const [i,[domain,text,key]] of cases.entries()) {
  const question = text + " Return the selected letter alone as the short answer.";
  for (const mode of (i%2 ? ["loop","direct"] : ["direct","loop"])) {
    const start = Date.now();
    try {
      const out = mode === "loop" ? await reason(question,{model,backend}) : backend === "ollama" ? await callModel({backend,model,system:"",user:question}) : await callPlain({user:question,model});
      const raw = (out.result?.final.short ?? out.data ?? out.text).trim();
      const answer = raw.split("\n").at(-1).replace(/[* .]/g,"").toUpperCase();
      const usage = out.result?.usage ?? out.usage;
      console.log(JSON.stringify({i,domain,model,mode,answer:answer.length===1?answer:"unparsed",key,correct:answer===key && (out.result?.ok ?? true),
        answerCorrect:answer===key,errors:out.result?.errors,stop:out.result?.stop_reason,ms:Date.now()-start,calls:usage.calls??1,cost:usage.costKnown===false?null:usage.cost}));
    } catch (error) {
      console.error(mode,error.message.slice(0,180));
      process.exitCode=1;
    }
  }
}
