import {callModel} from "../../src/model.js";
import {route} from "../../src/route.js";

const pairs=[
 ["mahā","ṛṣi","maharṣi"],["deva","indra","devendra"],["mahā","utsava","mahotsava"],
 ["deva","eva","devaiva"],["sadā","eva","sadaiva"],["mahā","auṣadha","mahauṣadha"],
 ["iti","api","ityapi"],["su","āgata","svāgata"],["prati","eka","pratyeka"],
 ["giri","īśa","girīśa"],["deva","ālaya","devālaya"],["guru","upadeśa","gurūpadeśa"]
];
for(const [a,b,key] of pairs){
 const question="sandhi: "+a+" + "+b;
 const {data}=await callModel({backend:"ollama",model:"gemma4:latest",system:"Apply ordinary Sanskrit vowel sandhi. Return only the joined word in lowercase IAST.",user:question,limit:64,schema:{type:"object",properties:{word:{type:"string"}},required:["word"],additionalProperties:false}});
 const {result,trace}=await route(question);
 console.log(JSON.stringify({question,key,single:data.word.trim().normalize("NFC"),answer:result.final.answer,rule:trace.rule}));
}
