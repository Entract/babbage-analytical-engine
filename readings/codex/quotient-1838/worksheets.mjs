import {work} from '../selector/notation-75/head.mjs';
import {model} from '../carriage-1836/common.mjs';
import {framed} from '../transfer-1837/common.mjs';
import {paper,audit,check} from '../selector/notation-75/audit.mjs';
import {counter} from '../../../machines/quotient-1838/counter.mjs';
import assert from 'node:assert/strict';
import {verify} from './check.mjs';

const fine=process.argv.includes('--fine');
const damage=process.argv.includes('--damage');
const cfg=fine?{step:.01,dz:.005}:{};
const earlier=fine?{step:.075,dz:.0025}:{};
const base=framed();
function run(problem,over={},change=null){
  const receiver=counter({...cfg,...over});
  if(change)change(receiver);
  const rec=work(model,base,problem,{receiver,...earlier});
  return {rec,receiver};
}

const record=[];
for(const sheet of paper.sheets){
  const {rec,receiver}=run(sheet.problem);
  const result=audit(sheet,rec);
  const old=work(model,base,sheet.problem,earlier);
  assert.deepEqual({...rec,stages:rec.stages.map(({counter,...v})=>v)},old);
  const entries=[];
  for(const s of rec.stages){
    const c=s.counter;
    assert.equal(c.trip,s.correct!=null);
    assert.equal(c.held.receiver,+s.quotient.at(-1));
    assert.equal(c.quotient,+s.quotient.at(-1));
    assert.equal(c.table.join(''),'123456789');
    assert.equal(c.returned.output,c.quotient);
    assert.ok(Math.abs(c.angle+22.5*c.quotient)<.03);
    entries.push({trial:s.attempt,correction:s.correct,receipt:s.receipt,pair:s.pair,
      station:s.station,wire:s.top,held:c.pending,output:c.quotient,quotient:s.quotient,
      receiverAfterGive:c.given.A,receiverBeforeLock:c.reversed?.A??c.given.A,
      returnedT:s.station?c.after.table[s.station-1]:null,
      indicatorBeforeLock:c.returned.Q,outletTravel:c.angle});
  }
  record.push({ref:sheet.ref,problem:sheet.problem,quotient:result.quotient,
    remainder:result.remainder,uncertain:result.uncertain,entries});
  console.log(sheet.ref,result.quotient,result.remainder,result.n,'reversals',
    receiver.report.pushes,'tooth pushes');
}

// A one-unit change decides whether the third and fourth multiples differ.
for(const [R,q,r,s] of [['515','3','128',4],['516','4','0',4],['100','0','100',1]]){
  const problem={R,P:'129',head:5,tail:3,places:5,omit:0};
  const {rec}=run(problem);
  const value=check(problem,rec),v=rec.stages[0];
  assert.deepEqual(value,{quotient:q,remainder:r});
  assert.equal(v.station,s);
  const point=({table,receiver,output,A,Q,M,C})=>({T:table[s-1],A,M,C,Q,receiver,output});
  const steps=Object.fromEntries(['before','given','reversed','held','returned','after']
    .filter(k=>v.counter[k]).map(k=>[k,point(v.counter[k])]));
  record.push({problem,...value,station:s,height:v.top,outlet:v.counter.angle,steps});
  console.log(R,'/',problem.P,value);
}
if(fine&&process.argv.includes('--write'))throw Error('Use nominal spacing for the record');
verify('worksheets.json',record,5);

if(damage){
  const sheet=paper.sheets[0];
  const high=run(sheet.problem,{threshold:.60}).rec;
  assert.equal(high.quotient,'01998039');
  assert.equal(high.head,'00009000');
  assert.throws(()=>audit(sheet,high),assert.AssertionError);
  // Disconnect the rotating stub from the external register, leaving
  // both the kinematic indicator and the arithmetic train intact.
  const lost=run(sheet.problem,{},v=>{
    const send=v.send;
    v.send=handle=>send(()=>{});
  }).rec;
  assert.equal(+lost.quotient,0);
  assert.equal(lost.stages.map(t=>t.counter.quotient).join(''),'1898029');
  assert.equal(lost.head,high.head);
  assert.throws(()=>audit(sheet,lost),assert.AssertionError);
  // Put the connector back but reverse the direction. Each wrong place
  // is the indication on the other side of the wheel.
  const wrong=run(sheet.problem,{},v=>{
    const send=v.send;
    v.send=handle=>send(delta=>handle(-delta));
  }).rec;
  assert.notEqual(wrong.quotient,lost.quotient);
  assert.equal(wrong.head,high.head);
  assert.throws(()=>audit(sheet,wrong),assert.AssertionError);
  console.log('High trip, absent coupling and crossed drive',high.quotient,lost.quotient,wrong.quotient);
  for(const t of paper.sheets){
    const p={...t.problem,...t.alternate};
    const alt=run(p).rec;
    assert.throws(()=>audit(t,alt),assert.AssertionError);
    console.log(t.ref,'rival reading',check(p,alt));
  }
}
