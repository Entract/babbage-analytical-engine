// Pass the assembled website as an optional path. With --all run a
// new subtraction for every possible input. The table stays on the bench.
// --fine halves the setting increment for the nine multiple trains only.
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const args=process.argv.slice(2);
const full=args.includes('--all'),fine=args.includes('--fine');
const folder=args.find(x=>!x.startsWith('--'));
const root=folder?resolve(folder):fileURLToPath(new URL('../../../site/',import.meta.url));
const shared=root;
const source=(p,name)=>pathToFileURL(resolve(p,name)).href;
const {setupTrial}=await import(source(root,'machine/selector-trial.js'));
const {dividend,verify,intervals}=await import(source(root,'js/selector-check.js'));
const {readings}=await import(source(root,'js/selector-readings.js'));
const read=name=>JSON.parse(readFileSync(resolve(shared,'data',name+'.json'),'utf8'));
const model=read('model'), wheels={...read('wheels-model'),cage:read('wheels-cage')};
assert.equal(model.units,'inch');
for(const v of ['0000',0,1,' 003 ',515,516,1289])assert.equal(dividend(v),Number(v));
for(const v of ['','1e2',-1,'0.5',1290,'1+2','00001','NaN'])assert.throws(()=>dividend(v),RangeError);
for(const c of readings.cases)assert.equal(verify(c,+c.a),c);
for(const change of [r=>r.a='516',r=>r.station=3,r=>r.forced=true,r=>r.choice.stations[0].text='00',
 r=>r.count.quotient=4,r=>r.returned=0,r=>r.count.table[3]=3,r=>r.top=0,r=>r.remainder='0000',
 r=>r.count.trace.at(-1).receiver=1,r=>r.choice.lifted.push(3)]){
  const copy=structuredClone(readings.cases[0]);change(copy);
  assert.throws(()=>verify(copy,515),/check failed/);
}
const groups=intervals(), expected=groups.map(s=>s.tooMany);
assert.deepEqual(expected,[29,58,87,16,45,74,3,32,61]);
assert.equal(expected.reduce((a,b)=>a+b),405);
assert.deepEqual(groups[3],{multiple:4,full:516,from:500,until:515,tooMany:16});
// Sum the tails once for every divisor in each length group. Multiplication
// by k permutes the residues on a lattice with step gcd(k,H).
const gcd=(a,b)=>b?gcd(b,a%b):a;
let excess=0;
for(const H of [1,10,100]){
  let count=0;
  for(let d=H;d<10*H;d++)for(let k=1;k<=9;k++)count+=k*d%H;
  let formula=0;
  for(let k=1;k<=9;k++)formula+=9*H*(H-gcd(k,H))/2;
  assert.equal(count,formula);
  excess+=count;
}
assert.equal(excess,398835);
const trial=setupTrial(model,wheels,129,{dz:fine?.0025:.005});
const chosen=Array(10).fill(0),reversed=Array(10).fill(0),seen=new Set();
const cases=full ? Array.from({length:1290},(_,i)=>(i*(fine?107:83)+515)%1290):
  [...new Set([515,516,0,1,1289,600,517,...groups.flatMap(t=>[t.from-1,t.from,t.until,t.full])])];
let low=Infinity,high=0;
for(const a of cases){
  const result=verify(trial(a),a);
  seen.add(a);
  const {runUp,count,station,top}=result;
  const interval=groups.find(q=>q.from<=a&&a<=q.until);
  assert.equal(runUp,!!interval,'excessive at '+a);
  assert.equal(count.quotient,Math.floor(a/129));
  assert.equal(+result.remainder,a%129);
  assert.equal(station,Math.floor(a/129)+Number(!!interval));
  assert.equal(station,result.choice.first.length);
  assert.equal(result.choice.first.every((n,i)=>n===i+1),true);
  assert.equal(result.choice.first.length,result.choice.lifted[0]??0);
  if(runUp){
    ++reversed[station];low=Math.min(top,low);high=Math.max(top,high);
  }
  ++chosen[station];
  if(a===515||a===516){
    const recorded=readings.cases[a-515];
    for(const key of ['count','remainder','choice','station','after','runUp'])assert.deepEqual(result[key],recorded[key]);
    assert.ok(Math.abs(result.top-recorded.top)<1e-8);
  }
  if(seen.size%200===0)console.log(seen.size+' inputs checked');
}
if(full){
  assert.equal(seen.size,1290);
  assert.deepEqual(reversed,[0,...expected]);
  assert.deepEqual(chosen,[100,100,100,200,100,100,200,100,100,190]);
}
console.log(JSON.stringify({inputs:seen.size,fine,chosen,reversed,wirePeak:[low,high]}));
