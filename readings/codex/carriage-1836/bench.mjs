// Compare the two real arms, distinguish a set spring from a working lift,
// and interrupt each route by which force is transmitted.
import {model,round,save} from './common.mjs';
import {build,warningSolids} from '../../../machines/carriage-1836/machine.mjs';
import {contacts,part,shape,inset,slot,boundary,springs} from '../../../machines/carriage-1836/contact.mjs';
import assert from 'node:assert/strict';
const c=contacts(model),ring=springs(model), f=slot({...c.NE,
  t:shape(inset(part(model,'E_fork',1),.5/152),model.axes.E)});
const drain=g=>{for(const p of g){}};
const digits=(v,n)=>[...String(v).padStart(n,'0')].reverse().map(Number);
function measure(i){
  const pair=c.TN[i], start=180*i;
  const touch=boundary(d=>pair.hit(start+d,0),0,18);
  let n=0,e=0;
  const history=[];
  for(let j=0;j<=1800;j++){
    const d=j/100;
    if(pair.hit(start+d,n))n=boundary(t=>pair.hit(start+d,t),n,n-1);
    assert(n!==null);
    const gap=f(n,true);
    e=Math.max(gap.lo,Math.min(e,gap.hi));
    history.push([d,n]);
  }
  const done=history.find(([d,a])=>a<=n+.02)[0];
  const tip=leaf=>{
    const [x,y]=model.axes.E;
    return leaf.outline.map(([u,v])=>({r:Math.hypot(u-x,v-y),a:Math.atan2(v-y,u-x)*180/Math.PI}))
      .sort((a,b)=>a.r-b.r)[0].a;
  };
  const margins=ring.notches.map((row,j)=>{
    const bare=tip(part(model,'E_springs',4+j));
    const flex=tip(warningSolids(model,e).find(s=>s.part==='E_springs'&&s.k===4+j));
    return {entry:round(row[2].lo),margin:round(e-row[2].lo),flexed:round(e+flex-bare-row[2].lo)};
  });
  return {i,touch:round(touch),done,lever:round(n),push:round(e),margins,
    target:round(ring.targets[2]),prong:c.EW.hit(e,0)};
}
const arms=[0,1].map(measure);
const cycles=[];
function difference(seed,damage){
  const start=Array(7).fill(seed),m=build(model,{start,damage});
  drain(m.clear('-'));
  drain(m.enter(digits(1000000,7)));
  let prev=m.pose(),peak=null,hold=null;
  const lift=Array(7).fill(-1),turn=Array(7).fill(-1);
  let index=0;
  for(const p of m.takeAway(digits(1,7))){
    p.storeys.forEach((s,i)=>{
      if(s.W[1]>1e-6 && lift[i]<0)lift[i]=index;
      if(p.stage==='G turns' && Math.abs(s.D[0]-prev.storeys[i].D[0])>1e-6 && turn[i]<0)turn[i]=index;
    });
    if(p.stage==='E rises')peak=p.storeys;
    if(p.stage==='G turns'&&!hold)hold=p.storeys;
    prev=p;index++;
  }
  const row={seed,damage,read:m.read(),angle:round(peak[0].E[0]),lift,turn,
    held:hold.map(q=>round(q.M[1])),wires:peak.map(q=>q.pin0[1]>.3?0:q.pin1[1]>.3?1:null)};
  cycles.push(row);
  return row;
}
for(const seed of [9,0]){
  const ref=difference(seed,null);
  assert.equal(ref.read,'0999999');
  assert(ref.lift[0]>=0 && ref.lift[6]===-1 && ref.lift.slice(0,6).every(t=>t===ref.lift[0]));
  assert(ref.turn[0]===-1 && ref.turn.slice(1).every(t=>t>0));
  assert(ref.held.slice(1).every(h=>h===.599));
  assert.equal(difference(seed,{springs:false}).read,'0999999');
  for(const k of [0,1]) {
    for(let i=0;i<7;i++){
      const cut=difference(seed,{level:i,remove:'wire',k});
      const want=i>=1 && i<=5 && ref.wires[i]===k ? '1'+'0'.repeat(5-i)+'9'.repeat(i+1) : ref.read;
      assert.equal(cut.read,want);
    }
    const cut=difference(seed,{level:0,remove:'t',k});
    assert.equal(cut.read,(seed===9?0:1)===k?'1000009':ref.read);
  }
  assert.equal(difference(seed,{level:0,remove:'k'}).read,'1000009');
}
const top=[];
for(const [a,op,b] of [[3,'-',5],[5,'-',3],[999999,'+',1],[999998,'+',1],[12345,'+',67890],[82724,'-',82724]]){
  const m=build(model,{start:[7,3,0,9,2,5]});
  drain(m.clear(op));drain(m.enter(digits(a,6)));
  drain((op==='+'?m.add:m.takeAway)(digits(b,6)));
  top.push({a,op,b,read:m.read(),height:round(m.diagnostics.top)});
  assert.equal(top.at(-1).height,(op==='+'?a+b>=1e6:b>a)?.564:0);
}
const mixed=build(model,{start:[7,3,0,9,2,5]});
drain(mixed.clear('+'));drain(mixed.enter(digits(27,6)));drain(mixed.add(digits(3,6)));
const rows=()=>[mixed.read(),mixed.read('-')];
const before=rows();drain(mixed.takeAway(digits(1,6)));const after=rows();
const giveOff=[],clearance=[];
for(const sign of ['+','-']){
  const start=sign==='+'?[0,1,2,3,4,5,6,7,8,9]:[9,0,1,2,3,4,5,6,7,8];
  const m=build(model,{start});
  const old=m.pose();
  let end;
  for(const p of m.giveOff(sign))if(p.stage==='u turns')end=p;
  const changes=m.pose().storeys.map((s,i)=>({
    digit:i,beforeLock:round(end.storeys[i].D[0]-old.storeys[i].D[0]-18*i),
    afterLock:round(s.D[0]-old.storeys[i].D[0]-18*i),S:round(s.S[0]),short:round(22.5*i-s.S[0])}));
  assert.equal(m.read(),'0000000000');
  assert(changes.every(q=>Math.round(q.S/22.5)===q.digit));
  giveOff.push({sign,changes});
  for(const config of [{park:0},{lowerBevel:false},{}]){
    const ctrl=build(model,{start,...config});
    try{
      drain(ctrl.clear(sign));drain(ctrl.enter(Array(10).fill(1)));
      clearance.push({sign,config,read:ctrl.read()});
    }catch(error){clearance.push({sign,config,stop:error.message})}
  }
}
// Check the zeroing lugs in isolation with u at the print's phase. Both
// opposed orientations matter: a half turn is not an exact symmetry of
// the traced silhouettes. Test the actual lock, beginning at its open end.
function zeroContact(row,turn) {
  const sink=row==='+'?-.225:-.4;
  const u=c.UD.filter(p=>Math.min(p.s.z[1]+sink,p.t.z[1])>Math.max(p.s.z[0]+sink,p.t.z[0]));
  const results=[];
  for(let d=0;d<=9;d++){
    const zero=turn+(row==='+'?162:0),start=zero-18*d;
    let angle=start;
    for(let i=0;i<=864;i++){
      const a=i*.1875;
      for(const p of u)if(p.hit(a,angle)){
        angle=boundary(t=>p.hit(a,t),angle,angle+.5);
        assert(angle!==null);
      }
    }
    const before=angle;
    for(let j=140;j>=0;j--){
      const k=j*.05;
      if(c.KD.hit(k,angle)){
        angle=boundary(t=>c.KD.hit(k,t),angle,angle+.5);
        assert(angle!==null);
      }
    }
    assert(Math.abs(angle-zero)<.5);
    results.push([d,round(before-zero),round(angle-zero)]);
  }
  return {row,turn,results};
}
const lugs=['+','-'].flatMap(row=>[0,180].map(turn=>zeroContact(row,turn)));
// At the drawn stop D may have come to rest against either face of K.
// Find the free interval for the idling shaft at every lock position.
const parking=[];
for(let j=0;j<20;j++){
  const mark=18*j;
  for(const direction of [-1,1]){
    const d=boundary(t=>c.KD.hit(0,t),mark,mark+direction*2);
    const clashes=t=>c.UD.some(p=>p.hit(t,d));
    assert(!clashes(-.5));
    parking.push([boundary(clashes,-.5,-4),boundary(clashes,-.5,4)]);
  }
}
const common=[round(Math.max(...parking.map(q=>q[0]??-Infinity))),round(Math.min(...parking.map(q=>q[1]??Infinity)))];
assert(common[0]<-.5 && common[1]>-.5);
assert.deepEqual(before,['000030','111141']);
assert.deepEqual(after,['000039','111140']);
assert(arms[0].margins[0].margin<0 && arms[1].margins[0].margin>0);
console.log('u at rest',common,'lug limits at digit 9',lugs.map(q=>q.results.at(-1)));
const result={lugs,common,arms,cycles,top,before,after,giveOff,clearance};
console.log(JSON.stringify({arms,top,before,after,giveOff:giveOff.map(r=>r.changes.at(-1)),clearance}));
console.log(cycles.filter(r=>!r.damage));
if(process.argv.includes('--save'))save('bench.json',result);
