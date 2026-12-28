import assert from 'node:assert/strict';
import fs from 'node:fs';
import {model} from '../carriage-1836/common.mjs';
import {framed} from '../transfer-1837/common.mjs';
import {makeTable} from '../../../machines/table-1837/table.mjs';
import {divisionSelector,multiplicationSelector,register,only} from '../../../machines/selector/selector.mjs';
import {setupTrial,divideSelected} from '../../../machines/selector/trial.mjs';

const original=framed(), report={};
const seq=n=>Array.from({length:n},(_,i)=>i);
const wheel=seq(9).map(i=>i+1);
const saved=new URL('results.json',import.meta.url);
const pairs=values=>values.map(v=>String(v).padStart(2,'0'));
function checkLogic(){
  // Check all four-stroke sequences, including leading and internal zeros.
  for(const n of seq(10000)){
    let previous=0;
    const select=multiplicationSelector();
    for(const d of [...String(n).padStart(4,'0')].reverse().map(Number)){
      const diff=(d+10-previous)%10, {lifted,wheels}=select(diff);
      assert.equal(only(lifted),d);
      assert(wheels.every((w,i)=>w===(i+11-d)%10));
      previous=d;
    }
  }
  let choices=0, over=0;
  // A separate oracle uses integer division and every possible one-place
  // dividend for every divisor from 1 through 999.
  for(let b=1;b<=999;b++){
    const scale=10**(String(b).length-1);
    const labels=pairs(wheel.map(k=>Math.floor(b*k/scale)));
    for(let hi=0;hi*scale<10*b;hi++){
      const choice=divisionSelector(labels,pairs([hi])[0]);
      const k=only(choice.lifted);
      assert.deepEqual(choice.first,wheel.filter(i=>Math.floor(b*i/scale)<=hi));
      for(let a=hi*scale;a<Math.min((hi+1)*scale,10*b);a++){
        const expected=Math.floor(a/b), tooHigh=k*b>a;
        assert.equal(k-Number(tooHigh),expected);
        choices++; if(tooHigh)over++;
      }
    }
  }
  for(const k of [0,...wheel]){
    for(const runUp of k?[true,false]:[false]){
      const r=register(k,runUp);
      assert.equal(r.quotient,k-Number(runUp));
      assert.deepEqual(r.table,wheel);
      assert.equal(r.trace.at(-1).receiver,0);
    }
  }
  const sample=pairs([1,2,3,5,6,7,9,10,11]);
  assert.deepEqual(divisionSelector(sample,'05',{brokenWire:3}).lifted,[3,4]);
  assert.throws(()=>only([3,4]),/More than one/);
  assert.throws(()=>divisionSelector(sample,'8'),RangeError);
  assert.throws(()=>register(0,true));
  assert.equal(only(divisionSelector(sample,'10',{noLoop:true}).lifted),8);
  assert.equal(only(divisionSelector(sample,'12',{noLoop:true}).lifted),9);
  // A gap at the decade. 9 x 109 = 981, all tags start with zero.
  const gap=pairs(wheel.map(i=>Math.floor(i*109/100)));
  assert.equal(only(divisionSelector(gap,'10').lifted),9);
  assert.equal(only(divisionSelector(gap,'10',{noLoop:true}).lifted),0);
  report.logic={fourDigitSequences:10000,choices,over,withoutHighOverride:{dividend:1000,divisor:109,selected:0,expected:9}};
}
checkLogic();
console.log('Logic',report.logic);
if(process.argv.includes('--logic'))process.exit(0);
const sequences=[[10879,23],[100,33],[0,13],[9999,100],[90090,10],[1234,129],[515516,129],
  [90909,999],[997,1],[9,99],[982071,987],[999999,111],[101001,99],[1199,12],[700700,777],[901053,113]];
report.sequences=[];
for(const [a,b] of sequences){
  const u=divideSelected(model,original,a,b);
  assert.equal(+u.quotient,Math.floor(a/b));
  assert.equal(+u.remainder,a%b);
  let balance=a;
  const strokes=[];
  for(const p of u.passes){
    const shift=b*10**p.place;
    assert.equal(p.count.quotient,Math.floor(balance/shift));
    balance-=p.count.quotient*shift;
    assert.equal(+p.remainder,balance);
    assert.deepEqual(p.count.table,wheel);
    strokes.push([p.place,p.station,p.runUp,p.count.quotient,balance]);
  }
  report.sequences.push({a,b,q:u.quotient,r:u.remainder,strokes});
}
assert.throws(()=>divideSelected(model,original,515,0),RangeError);
console.log('Complete divisions',sequences.length);
const trials=[];
let restored=0;
for(const [b,values] of [[12,[0,11,12,47,48,50,119]],[129,[0,99,100,128,129,130,515,516,517,600,1100,1289,
  ...wheel.flatMap(i=>[i*129-1,i*129,i*129+1])]], [109,[999,1000,1089]],[999,[8990,8991,8992,9989]]]){
  const trial=setupTrial(model,original,b);
  for(const a of new Set(values)){
    const t=trial(a);
    assert.equal(t.count.quotient,Math.floor(a/b));
    assert.equal(Number(t.remainder),a%b);
    assert.deepEqual(t.count.table,wheel);
    assert.equal(t.runUp,t.returned>0);
    if(t.runUp)restored++;
    trials.push([a,b,t.station,t.runUp,t.count.quotient,Number(t.remainder)]);
    if(b===129 && [515,516].includes(a))report['case'+a]=t;
  }
  if(b===12){
    report.forced=[47,50].map(a=>trial(a,{force:4}));
    assert.deepEqual(report.forced.map(t=>[t.count.quotient,+t.remainder]),[[3,11],[4,2]]);
  }
  if(b===129){
    assert.throws(()=>trial(515,{fault:{brokenWire:3}}),/3, 4/);
    const uncoupled=trial(515,{fault:{uncoupled:true}});
    const late=trial(515,{fault:{noCorrection:true}});
    assert.equal(uncoupled.count.table[3],3);
    assert.equal(late.count.quotient,4);
    assert.equal(+late.remainder,128);
    report.faults={uncoupled:uncoupled.count,noCorrection:late.count,brokenWire:[3,4]};
    assert.throws(()=>trial(1290),RangeError);
  }
  console.log('Checked divisor',b);
}
// The coarser .02 lift hit the existing D-step guard at 1089 / 109.
// Keep the guard and repeat the full sequence with a second, finer lift.
const fine=setupTrial(model,original,109,{dz:.0025});
for(const a of [999,1000,1089]){
  const t=fine(a);
  assert.equal(t.count.quotient,Math.floor(a/109));
  assert.equal(Number(t.remainder),a%109);
}
assert.throws(()=>setupTrial(model,original,0),RangeError);
assert.equal(new Set(trials.map(t=>t[2])).size,10);
report.contact={columns:['dividend','divisor','station','runUp','quotient','remainder'],trials,restored};
const store=makeTable(model,original,473,{levels:7}), baseline=store.snapshot();
report.products=[0,23,222,903,3003,9090].map(by=>{
  const result=store.multiply(by,{trace:true});
  assert.equal(+result.result,473*by);
  assert.deepEqual(store.snapshot(),baseline);
  return {by,...result};
});
report.faults.dropped=store.multiply(222,{fault:{dropResting:true}});
assert.equal(+report.faults.dropped.result,946);
assert.throws(()=>store.multiply(3,{fault:{enableMovable:true}}),/More than one/);
console.log('Contact checks',trials.length,'of which restored',restored,'and',report.products.length,'products');
if(process.argv.includes('--save'))fs.writeFileSync(saved,JSON.stringify(report,null,2)+'\n');
else assert.deepEqual(JSON.parse(fs.readFileSync(saved,'utf8')),report);
