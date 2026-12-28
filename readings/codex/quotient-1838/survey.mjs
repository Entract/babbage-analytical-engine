// Export the measurements needed at the bench. No photographs, answers or poses.
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import assert from "node:assert/strict";
import {model} from "../carriage-1836/common.mjs";
import {framed} from "../transfer-1837/common.mjs";
import {layout} from "../../../machines/mill-1837/layout.mjs";
const fit = JSON.parse(readFileSync(new URL("./fit.json",import.meta.url)));
const {m} = layout(model, framed());
const {plan16,plan51,drawing51} = fit;
const data = {
  heights:drawing51.z,
  spans:drawing51.spans,
  outer:drawing51.outer,
  sites:plan16.pairs.map(row=>row.angle),
  receiver:plan51.alphaFromJ,
  indexer:plan51.smallFromJ,
  driver:plan51.bearings["M-L"]-plan51.bearings["C-b"],
  mean:(plan51.bearings["A-G"]+plan51.bearings["A-R"])/2-plan51.bearings["C-b"],
  measured:Object.fromEntries([["G",20],["S-fine",32],["A",40]].map(([name,n])=>{
    assert.equal(m.rows[name].count,n);
    return [n,m.rows[name].profile];
  }))
};
const path=new URL("../../../machines/quotient-1838/",import.meta.url);
const file=new URL("survey.mjs",path);
const content="// From the study of Drawing 51 and the earlier mill. Regenerate with survey.mjs in the reading.\n"+
  "export const survey = "+JSON.stringify(data,null,2)+";\n";
if(process.argv.includes("--write")){
  mkdirSync(path,{recursive:true});
  writeFileSync(file,content);
}else assert.equal(readFileSync(file,"utf8").replaceAll("\r\n","\n"),content);
console.log("Section, bearings and measured profiles checked.");
