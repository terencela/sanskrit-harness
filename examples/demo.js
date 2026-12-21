import {reason} from "../src/rnf/loop.js";
import {readFileSync} from "node:fs";
const fixture = JSON.parse(readFileSync(new URL("./review.json",import.meta.url)));
const {result} = await reason("Choose a confirmed fare under 50. A costs 40 + 3. B costs 30 plus unknown fees.", {
  call: async ({kind}) => {
    const data = structuredClone(kind === "critic" ? fixture.review : fixture.record);
    if (kind === "draft") data.derivation[0].value = "48";
    return {data};
  }
});
console.log("Offline simulation. The first calculation incorrectly reports 40 + 3 = 48.");
console.log(JSON.stringify({history:result.history,answer:result.final.answer,excluded:result.eliminated,stop:result.stop_reason},null,2));
if (!result.ok || result.rounds !== 1 || result.chosen?.id !== "A") process.exitCode=1;
