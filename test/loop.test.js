import test from "node:test";
import assert from "node:assert/strict";
import {reason} from "../src/rnf/loop.js";
import {analyse} from "../src/rnf/engine.js";

import fixture from "../examples/review.json" with {type:"json"};
const draft = () => structuredClone(fixture.record);
const review = fixture.review;
function simulate(...records) {
  return reason("Fare?",{call:async()=>({data:structuredClone(records.shift())})});
}
test("cheaper unconfirmed fare excluded",()=>assert.equal(analyse(draft()).chosen.id,"A"));
test("arithmetic repair goes through another review",async()=>{
  const bad=draft();
  bad.derivation[0].value="48";
  const {result}=await simulate(bad,review,draft(),review);
  assert.equal(result.ok,true);
  assert.equal(result.usage.calls,4);
});
test("empty review cannot pass",async()=>{
  const empty={findings:[],verification:[]};
  const {result}=await simulate(draft(),empty,draft());
  assert.equal(result.ok,false);
  assert.equal(result.stop_reason,"no_progress");
});
test("conflicting answer ID and circular evidence rejected",()=>{
  const bad=draft();
  bad.decision.option_id="B";
  bad.derivation[0].from.push("D1");
  assert.ok(analyse(bad).errors.length>=2);
});
test("inconclusive review cannot certify a decision",async()=>{
 const inconclusive=structuredClone(review);
 inconclusive.findings[0].outcome="inconclusive";
 assert.equal((await simulate(draft(),inconclusive,draft())).result.ok,false);
});
test("unknown constraint is distinct from definite impossibility",()=>{
 const record=draft();
 record.options[0].constraint_checks[0].result="fail";
 record.decision.option_id="none";
 assert.ok(analyse(record).errors.some(e=>e.includes("unresolved")));
});
