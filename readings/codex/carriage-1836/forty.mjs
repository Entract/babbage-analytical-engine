// Forty actual storeys. Search in TOTAL loss per loose pin. Each end
// is shortened by half of that quantity, on both diametrically opposed wires.
import assert from 'node:assert/strict';
import {model,save,round} from './common.mjs';
import {build} from '../../../machines/carriage-1836/machine.mjs';
const n=40, nines=Array(n).fill(9), one=Array(n).fill(0);one[0]=1;
function trial(weightFrom,loss,full=false){
  const m=build(model,{start:full?Array(n).fill(0):nines,weightFrom,
    damage:{endLoss:loss/2},record:full});
  if(full){
    for(const p of m.clear('+')){}
    for(const p of m.enter(nines)){}
    assert.equal(m.read(),'9'.repeat(n));
  }
  let pins,held;
  for(const p of m.add(one)){
    if(p.stage==='E rises')pins=p.storeys.map(s=>round(s.W[1]));
    if(p.stage==='G turns'&&!held)held=p.storeys.filter(s=>s.M[1]>.5).length;
  }
  return {loss,reading:m.read(),top:round(m.diagnostics.top),pins,held};
}
const results=[];
for(const weightFrom of [.5,.3,.1]){
  const example=trial(weightFrom,.006,true);
  let lo=0,hi=.02;
  const clears=r=>r.reading==='0'.repeat(n);
  assert(clears(trial(weightFrom,lo)) && !clears(trial(weightFrom,hi)));
  for(let i=0;i<20;i++){
    const mid=(lo+hi)/2;
    if(clears(trial(weightFrom,mid)))lo=mid;
    else hi=mid;
  }
  const last=trial(weightFrom,lo),firstFailure=trial(weightFrom,hi);
  const check=(.564-weightFrom)/(n-2);
  assert(lo<=check+1e-10 && hi>=check-1e-10);
  results.push({weightFrom,example,last,firstFailure});
  console.log({weightFrom,held:example.held,top:example.top,lo,hi,check});
}
assert.equal(results[1].example.held,39);
assert.equal(results[1].example.top,.33);
if(process.argv.includes('--save'))save('forty.json',results);
