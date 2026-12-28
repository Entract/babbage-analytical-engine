// Compare the readings after the run. The two-digit selector never sees this file.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
export const paper=JSON.parse(readFileSync(new URL('./paper.json',import.meta.url),'utf8'));

const openings=JSON.parse(readFileSync(new URL('../../verticals-1838/marks.json',import.meta.url),'utf8')).sections;

export function images(folder){
  for(const [name,digest] of Object.entries(paper.sha256)){
    const pic=readFileSync(resolve(folder,name+'.jpg'));
    assert.equal(createHash('sha256').update(pic).digest('hex'),digest,name);
  }
  return Object.keys(paper.sha256).length;
}

function fixed(x,width){
  let a=x.toString().padStart(width+1,'0');
  return width?a.slice(0,-width)+'.'+a.slice(-width):a;
}
const digits=s=>BigInt(s.replace('.',''));
export function check(problem,trial){
  // Independent decimal check. Nothing is rounded. Include any unconsumed
  // tail. For the shorter divisor on sheet 2, put back the omitted places.
  const {R,P,tail,omit}=problem;
  const d=R.split('.')[1]?.length??0;
  const a=digits(R),b=digits(P),s=10n**BigInt(d);
  const quotient=BigInt(trial.quotient);
  const last=BigInt(trial.head+trial.tail),factor=10n**BigInt(tail-omit);
  assert.equal(quotient,a*s/b);
  assert.equal(last,(a*s%b)*factor);
  // P and R*10^d are both multiples of 10^min(omit,d). If we shorten
  // P past its fractional part, real remainder digits can occupy the tail.
  // The identity above checks their values. Only the unused end must clear.
  assert.equal(trial.tail.length,tail);
  const padded=tail-omit+Math.min(omit,d);
  assert.equal(BigInt(trial.tail)%10n**BigInt(padded),0n);
  assert.equal(BigInt(trial.foot||'0'),0n);
  assert.equal(quotient*b*factor+last,a*s*factor);
  return {quotient:fixed(quotient,d),remainder:fixed(last/factor,2*d)};
}

function evaluate(twenty,fifteen){
  return {twenty,fifteen,total:20*twenty+15*fifteen};
}
export function allowance(q,b,n){
  return paper.formulas.map(f=>evaluate(f.twenty+q+n,f.fifteen+q+b));
}

export function timing(sheet){
  const groups=[sheet.setup,sheet.cycles,sheet.close];
  const all=groups.flatMap(({twenty,fifteen})=>[
    ...twenty.map(turn=>[turn,20]),...fifteen.map(turn=>[turn,15])]).sort((a,b)=>a[0]-b[0]);
  assert.equal(all.length,new Set(all.map(x=>x[0])).size);
  const totals=groups.map(g=>evaluate(g.twenty.length,g.fifteen.length));
  const short=all.filter(x=>x[1]===15).length;
  return {all,totals,...evaluate(all.length-short,short)};
}

// The same head can be reached by two different orders of motion. The
// intended test is the sequence of powers read beside the wheel groups.
export function checkOpening(sheet,t){
  const key=sheet.ref.slice(4).replaceAll('/','-')+'_2';
  const mark=openings.find(m=>m.view===key);
  const a=digits(sheet.problem.R);
  const {head,tail,omit}=sheet.problem;
  const {guard,foot}=t.plan;
  const powers=[0,...Object.values(mark.powers)];
  assert.equal(t.entry.length,powers.length);
  for(const [i,n] of powers.entries()){
    const s=t.entry[i],value=BigInt(s.guard+s.head+s.tail+s.foot);
    assert.deepEqual([s.guard.length,s.head.length,s.tail.length,s.foot.length],[guard,head,tail,foot]);
    const e=tail-omit+foot+n;
    assert.equal(value*10n**BigInt(Math.max(-e,0)),a*10n**BigInt(Math.max(0,e)),
      'Written movement at turn '+(17+i));
  }
  assert.equal(t.entry.at(-1).head,t.stages[0].head);
  assert.equal(t.entry.at(-1).tail,t.stages[0].tail);
  return powers;
}

export function audit(sheet,t){
  const {plan,stages}=t;
  assert.equal(plan.step,sheet.step);
  assert.equal(-plan.q,sheet.signed);
  assert.equal(plan.q,100-sheet.counter);
  assert.equal(plan.q,sheet.rows.length);
  assert.equal(stages.length,sheet.rows.length);
  checkOpening(sheet,t);
  const times=timing(sheet);
  const uncertain=[];
  const rowTimes=[];
  let n=0;
  const P=BigInt(plan.divisor),prefix=10n**BigInt(plan.divisor.length-1);
  assert.deepEqual(t.table,Array.from({length:9},(_,j)=>
    (P*BigInt(j+1)).toString().padStart(sheet.problem.head,'0')));
  for(const [i,s] of stages.entries()){
    const v=Object.fromEntries(paper.columns.map((y,j)=>[y,sheet.rows[i][j]]));
    const label='turn '+v.subtract;
    assert.equal(s.attempt,v.subtract,label);
    assert.equal(s.head,v.head,label);
    if(v.tail!==null)assert.equal(s.tail,v.tail,label);
    if(s.pair!==v.dial)
      uncertain.push({turn:s.attempt-1,field:'dial',visible:v.dial,alternate:s.pair});
    assert.equal(s.station,v.multiple,label);
    assert.equal(s.after,v.after,label);
    assert.equal(s.correct,v.extra,label);
    assert.equal(s.restored,v.repair??v.after,label);
    assert.equal(s.receipt,v.register,label);
    assert.equal(s.quotient,v.quotient,label);
    assert.equal(s.running,v.counter,label);
    assert.equal(s.advance,i<stages.length-1);
    assert.equal(s.shifted,((i?BigInt(stages[i-1].quotient):0n)*10n).toString().padStart(s.quotient.length,'0'));
    assert.equal(+s.quotient.at(-1),s.pending);
    assert.equal(s.pair,(BigInt(s.head)/prefix).toString().padStart(2,'0'),label);
    assert.deepEqual(s.lifted,Array.from({length:s.station},(_,k)=>k+1));
    assert.equal(BigInt(s.head)/P,BigInt(s.pending));
    assert.equal(BigInt(s.head)%P,BigInt(s.restored));
    assert.equal(BigInt(s.head)-BigInt(s.station)*P,
      BigInt(s.after)-(s.top>0?10n**BigInt(s.after.length):0n));
    assert.equal(s.top>0,!!s.correct);
    assert.equal(s.returned>0,!!s.correct);
    rowTimes.push([s.attempt,20]);
    if(s.correct){
      assert.ok(Math.abs(s.top-.564)<1e-8&&Math.abs(s.returned-.564)<1e-8);
      rowTimes.push([s.correct,20]);n++;
    }
    rowTimes.push([s.receipt,15]);
    const combined=s.restored+s.tail;
    assert.equal(s.next+s.rest,s.advance?combined.slice(1)+'0':combined);
    if(i+1<stages.length){
      assert.equal(s.next,stages[i+1].head);assert.equal(s.rest,stages[i+1].tail);
    }
  }
  assert.deepEqual(uncertain,sheet.uncertain.map(({turn,field,visible,alternate})=>({turn,field,visible,alternate})));
  assert.deepEqual(rowTimes,times.all.filter(([turn])=>turn>=23&&turn<=stages.at(-1).receipt));
  const estimates=allowance(plan.q,plan.b,n);
  return {...check(sheet.problem,t),n,uncertain,times,estimates};
}
