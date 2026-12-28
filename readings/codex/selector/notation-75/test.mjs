import {model} from '../../carriage-1836/common.mjs';
import {framed} from '../../transfer-1837/common.mjs';
import {work,settings} from './head.mjs';
import assert from 'node:assert/strict';
import {paper,check,timing,audit} from './audit.mjs';
import {divideSelected} from '../../../../machines/selector/trial.mjs';

const [a,b]=paper.sheets;
const A=a.problem,B=b.problem;
const solve=(problem,fault)=>work(model,framed(),problem,{fault});
for(const f of [{head:5},{places:6},{omit:2,tail:1},{omit:4},{R:'0.000'},{R:'0.00'},
  {R:'x'},{P:'0.000'},{P:'46'},{R:'0.001',P:'123456789.000'}])
    assert.throws(()=>settings({...A,...f}),RangeError);

assert.deepEqual(timing(a).totals.map(x=>x.total),[385,285,35]);
assert.deepEqual(timing(b).totals.map(x=>x.total),[390,140,35]);
const collapsed=s=>s.map(p=>[p.choice?.dividendPair??p.pair,p.station,
  p.runUp??p.correct!=null,p.count?.quotient??p.pending]);
function checkEarlier(x,pair){
  const shiftedTable=divideSelected(model,framed(),...pair);
  assert.equal(shiftedTable.quotient,String(+x.quotient));
  assert.deepEqual(collapsed(shiftedTable.passes),collapsed(x.stages));
}
const f=solve(A);
const verified=audit(a,f);
assert.equal(verified.n,2);
assert.deepEqual(f.entry.map(s=>s.guard+s.head+s.tail),
  ['08730934300000000','87309343000000000','08730934300000000','00873093430000000','00087309343000000','00008730934300000']);
assert.deepEqual(f.stages.map(s=>+s.tail[0]),[3,4,3,0,0,0,0]);
checkEarlier(f,[87309343,46]);
const g=solve(B);
audit(b,g);
checkEarlier(g,[985260000,120000]);
assert.equal(g.stages.at(-1).shifted,g.stages.at(-1).quotient);
assert.equal(g.stages.at(-1).advance,false);
assert.equal(g.stages.at(-1).station,0);

for(const edit of [
  h=>h.stages[3].pair='06',
  h=>h.stages[1].top=0,
  h=>h.stages[2].tail='0',
  h=>h.stages[0].head='00087509',
  h=>h.stages[1].returned=0,
  h=>h.stages[4].running=97,
  h=>h.stages[3].quotient='0',
  h=>h.head='00090000',
  h=>h.stages.at(-1).advance=true
]){
  const h=structuredClone(f);
  edit(h);assert.throws(()=>audit(a,h),assert.AssertionError);
}
console.log('Paper readings, top wire, independent division with moving table and altered records checked.');

// Restore three more of the low zeros. They enter the actual table and carriage.
const wide={...B,head:10,omit:5};
const w=solve(wide);
assert.deepEqual(check(wide,w),check(B,g));
assert.deepEqual(collapsed(w.stages),collapsed(g.stages));
assert.equal(w.head,g.head+'000');
const smallP={...B,...b.alternate};
const short=solve(smallP);
assert.equal(short.stages.length,5);
assert.equal(short.plan.step,3);
assert.equal(check(smallP,short).quotient,'0.00082105');
assert.equal(short.stages[1].station,2);
assert.throws(()=>audit(b,short),assert.AssertionError);
console.log('Sheet 2 agrees at two widths. One fewer zero in P predicts an extra place.');

assert.throws(()=>solve(A,'read06'),/Head out of range at turn 31: 03233430/);
assert.throws(()=>solve(A,'dropCarry'),/receiver lost the carriage movement, 00009093 for 99999093/);
for(const [fault,q,h] of [
  ['omitTen','00189802','00042300'],
  ['noReverse','01998039','00009000'],
  ['stepLast','01898029','00090000']
]){
  const broken=solve(A,fault);
  assert.equal(broken.quotient,q);assert.equal(broken.head,h);
  assert.throws(()=>check(A,broken),assert.AssertionError);
}
const last=solve(B,'stepLast');
assert.equal(last.quotient,g.quotient);assert.equal(+last.head,+g.head*10);
assert.throws(()=>check(B,last),assert.AssertionError);
console.log('The literal 06, a missed carry, a missing initial step, an uncoupled reversal and both extra final steps were caught.');
