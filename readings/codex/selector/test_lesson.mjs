// Compare every position in the visitor's short replay with the results
// archived by test.mjs and an independent arithmetic check.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
const root=process.argv[2]?resolve(process.argv[2]):fileURLToPath(
  new URL('../../../site/',import.meta.url));
const mod=file=>import(pathToFileURL(resolve(root,'js',file+'.js')));
const {pose,explain}=await mod('selector-steps');
const {readings}=await mod('selector-readings');
const data=JSON.parse(readFileSync(new URL('results.json',import.meta.url),'utf8'));
assert.deepEqual(readings.cases,[data.case515,data.case516]);
assert.deepEqual(readings.broken,data.faults.brokenWire);
assert.deepEqual(readings.uncoupled,data.faults.uncoupled);
assert.deepEqual(readings.late,data.faults.noCorrection);
let n=0;
for(const fault of ['sound','late','uncoupled','broken'])for(const sample of [0,1]){
  const excessive=fault==='late'||fault==='uncoupled'||!sample;
  const input=excessive?515:516;
  for(let k=0;k<5;k++){
    const p=pose(sample,k,fault), step=fault==='broken'?Math.min(k,1):k;
    assert.equal(p.step,step);
    assert.equal(+p.run.a,input);
    assert.equal(p.stopped,fault==='broken'&&k>0);
    assert.deepEqual(p.up,!k?[1,2,3,4]:p.stopped?[3,4]:[4]);
    const raw=(input-516+10000)%10000;
    assert.equal(+p.wheels,step<2?input:step===2?raw:input%129);
    const q=excessive&&fault!=='late'?3:4;
    assert.equal(p.state.receiver,step<2||step===4?0:step===2?4:q);
    assert.equal(p.state.quotient,step===4?q:0);
    assert.equal(p.state.stationWheel,step<2?4:step===2?0:step===4?
      fault==='uncoupled'?3:4:Number(excessive&&fault==='sound'));
    assert.equal(+p.run.top.toFixed(5),excessive?.564:0);
    if(step===4)assert.deepEqual(p.check,{arithmetic:fault!=='late',restored:fault!=='uncoupled'});
    else assert.equal(p.check,null);
    assert.equal(explain(p).length,3);
    for(const text of explain(p))assert.ok(text.length>3&&!/undefined|NaN/.test(text));
    ++n;
  }
}
assert.throws(()=>pose(0,5),RangeError);
assert.throws(()=>pose(2,1),RangeError);
assert.throws(()=>pose(1,1,'bad'),RangeError);
assert.deepEqual(explain(pose(0,1,'broken')),explain(pose(1,1,'broken')));
console.log(n+' step and fault selections, including blocked actions, agree with the recorded trials.');
