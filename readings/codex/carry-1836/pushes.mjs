// Compare geometric limits, before coupling the storeys. Run from any directory.
import assert from 'node:assert/strict';
import {model as m, round, range, source, save} from './common.mjs';
import fs from 'node:fs';
import {contacts, boundary, springs, slot, blocked, shape, part, inset} from '../../../machines/carry-1836/contact.mjs';
const c=contacts(m), F=slot(c.NE), spring=springs(m);
const testArm=amount=>slot({...c.NE,t:shape(inset(part(m,'E_fork',1),amount),m.axes.E)});
const relieved=testArm(.5/152), thinner=testArm(.003);
const reference=JSON.parse(fs.readFileSync(source+'pushes-model.json'));
const gears=JSON.parse(fs.readFileSync(source+'mesh.json'));
const comparisons=[];
function compare(key,v,w,tol=.5) {
  comparisons.push({key,measured:round(v),reference:w,difference:round(v-w)});
  assert(Math.abs(v-w)<=tol,JSON.stringify(comparisons.at(-1)));
}
function block(i) {
  const offset=i===1 ? 0 : -180, pair=c.DN[i];
  const touch=boundary(d=>pair.hit(offset-d,0),0,18);
  let n=0, push=0;
  const path=[];
  for(let j=0;j<=1800;j++) {
    const d=j/100, a=offset-d;
    if(pair.hit(a,n)) {
      n=boundary(v=>pair.hit(a,v),n,n+1);
      if(n===null) blocked(pair,a,NaN);
    }
    const {lo,hi}=relieved(n,true);
    push=Math.max(lo,Math.min(hi,push));
    path.push({d,n});
  }
  return {index:i,touch:round(touch),end:path.find(q=>q.n>n-.02).d,
    lastContact:path.find(q=>q.n===n).d,lever:round(n),rawLimit:round(F(n).hi),push:round(push),rest:round(spring.pull(push))};
}
const blocks=[block(1),block(0)], b=blocks[0], ref=reference.adding;
compare('r touches',b.touch,ref.touches_after);
compare('r within .02 of full push',b.end,ref.done_after);
compare('N',b.lever,ref.lever);
compare('e at last jaw, raw',b.rawLimit,ref.warning_pushed);
compare('e pushed, relieved',b.push,ref.warning_pushed);
compare('e free',b.rest,ref.next_notch);
const slots=Array.from({length:Math.ceil(b.lever*100)},(_,i)=>({n:i/100,...F(i/100)}));
const tight=slots.filter(q=>q.pinch>0);
const pinch={binds:range(tight.map(q=>q.n)), worst:tight.reduce((a,b)=>a.pinch>b.pinch?a:b)};
const fit=[F,thinner,relieved].map(fn=>range(slots.map(({n})=>{
  const {lo,hi}=fn(n);
  return hi-lo;
})));
assert(fit[0][0]<0 && fit[1][0]<0 && fit[2][0]>0);
if(process.argv.includes('--profiles')){
  console.log(JSON.stringify(slots.map(({n})=>[n,...[F,relieved].map(fn=>fn(n).hi-fn(n).lo)])));
  process.exit(0);
}
assert(c.EW.hit(b.rest,0) && !c.EW.hit(0,0));
const w=m.lifts.E+c.EW.s.z[1]-c.EW.t.z[0];
compare('loose pin clears',boundary(d=>c.WP[0].hit(0,-d),0,18),reference.nine.clear);
compare('fixed pin rises',w,.564,.02);
const lifts=c.WP.map((p,i)=>{
  const d=-180*i, pad=c.PW[i];
  assert(p.hit(0,d) && pad.hit(d,0));
  const pin=w+p.s.z[1]-m.storey-p.t.z[0],next=pin+pad.s.z[1]-pad.t.z[0];
  const finger=c.WM.find(g=>g.hit(0,0));
  const sector=next+finger.s.z[1]-m.storey-finger.t.z[0];
  compare('flange via wire '+i,sector,.564,.02);
  return [pin,next,sector].map(round);
});
const stop=m.storey+c.GM.s.z[0]-c.GM.t.z[1];
assert(c.GM.hit(0,0));compare('upper collar',stop,.601,.02);
const meshes={};
for(const [id,key,u,v] of [['MS','C_teeth-S_big',20,32],['SP','S_long-G',32,28],['PD','G-F',28,40]]) {
  // Search around nominal pitch only to find BOTH flanks in this bench test.
  const p=c[id], widths=[],traces=[];
  for(let j=0;j<=40;j++) {
    const a=720/u*j/40, f=t=>p.hit(a,t-a*u/v);
    const lo=boundary(f,-1,1,.005), hi=boundary(f,1,-1,.005);
    assert(lo!=null && hi>lo);
    widths.push(hi-lo); traces.push([a,lo,hi].map(round));
  }
  const span=range(widths); meshes[id]={span,traces};
  const reference=gears[key].inset['1.0'].play;
  span.forEach((v,i)=>compare(id+' play '+(i?'max':'min'),v,reference[i]));
}
const jaws=Array.from({length:20},(_,i)=>[-1,1].map(s=>boundary(v=>c.KD.hit(0,v+i*18),0,s*2)));
const lock=[0,1].map(i=>range(jaws.map(q=>q[i])));
const seating=boundary(v=>c.SP.hit(0,v),0,-1);
const result={comparisons,blocks,lifts,pinch,fit,notches:spring.notches,lock,seating,meshes};
if(process.argv.includes('--save')) save('pushes.json',result);
console.table(comparisons);
console.log({blocks,lifts,pinch,lock,seating});
