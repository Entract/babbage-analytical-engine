import {model} from '../../carriage-1836/common.mjs';
import {framed} from '../../transfer-1837/common.mjs';
import {work,settings} from './head.mjs';
import assert from 'node:assert/strict';
import {paper,check,timing,audit,checkOpening} from './audit.mjs';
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
assert.deepEqual(f.entry.map(s=>s.guard+s.head+s.tail+s.foot),
  ['8730934300000000','0873093430000000','0087309343000000','0008730934300000','0000873093430000','0008730934300000']);
assert.equal(f.plan.guard,0);
const early=solve(A,'upFirst');
assert.deepEqual(check(A,early),check(A,f));
assert.deepEqual(early.stages,f.stages);
assert.equal(early.plan.guard,1);
assert.deepEqual(early.entry.map(s=>s.guard+s.head+s.tail),
  ['08730934300000000','87309343000000000','08730934300000000','00873093430000000','00087309343000000','00008730934300000']);
assert.throws(()=>checkOpening(a,early),/Written movement at turn 18/);
assert.throws(()=>audit(a,early),/Written movement at turn 18/);
console.log('Both orders of the opening give identical subtraction traces. Only one survives the test at 18.');
assert.deepEqual(f.stages.map(s=>+s.tail[0]),[3,4,3,0,0,0,0]);
checkEarlier(f,[87309343,46]);
const g=solve(B);
audit(b,g);
assert.deepEqual(checkOpening(b,g),[0,1,2,3,4,5]);
assert.deepEqual(g.entry.map(s=>s.head),['0000009','0000098','0000985','0009852','0098526','0985260']);
checkEarlier(g,[985260000,120000]);
assert.equal(g.stages.at(-1).shifted,g.stages.at(-1).quotient);
assert.equal(g.stages.at(-1).advance,false);
assert.equal(g.stages.at(-1).station,0);

for(const edit of [
  h=>h.entry[3].tail='34000000',
  h=>h.entry[4].head='00008731',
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

// The deepest step of a wider calculation really needs a lower position.
// Dropping the last five silently leaves the same integer quotient.
const tight={R:'515',P:'29',head:4,tail:1,omit:0,places:3};
const intact=solve(tight),lost=solve(tight,'shortRow');
assert.equal(intact.plan.foot,1);
assert.deepEqual(intact.entry.map(s=>s.foot),['0','0','5','0']);
assert.deepEqual(check(tight,intact),{quotient:'17',remainder:'22'});
assert.equal(lost.quotient,intact.quotient);assert.equal(+lost.head,17);
assert.throws(()=>check(tight,lost),assert.AssertionError);
assert.equal(settings({...tight,R:'510'}).foot,0);
assert.throws(()=>settings({...tight,head:10,tail:18,places:12,R:'1234567890123456789012'}),RangeError);
console.log('515 divided by 29. Omitting the low spare changes 22 to 17 with the same quotient.');

// Compare three capacities. Neither the dividend nor the unit of the
// answer has changed. Only the zeros omitted from the table differ.
for(const [omit,head,tail] of [[0,'0029','00'],[1,'0002','90'],[2,'0000','29']]){
  const p={R:'129',P:'100',head:4,tail:2,places:2,omit};
  const trial=solve(p);
  assert.deepEqual(check(p,trial),{quotient:'1',remainder:'29'});
  assert.deepEqual([trial.head,trial.tail],[head,tail]);
  if(omit){
    const blank={...trial,tail:'00'};
    assert.throws(()=>check(p,blank),assert.AssertionError);
  }
}
console.log('129 divided by 100. All three placements of the 29 agree. Clearing a significant tail fails.');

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
console.log('The literal 06, a missed carry, a missing upward step, an uncoupled reversal and both extra final steps were caught.');
