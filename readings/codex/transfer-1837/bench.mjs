// Static engagement, tooth passages and controlled breaks. No position
// from this test harness is fed back to the working machine.
import assert from 'node:assert/strict';
import {model as m,save,read,input,run} from './common.mjs';
import {build,prepare,lead,pegTrial,pegLimit} from '../../../machines/transfer-1837/machine.mjs';
import {connection} from '../../../machines/transfer-1837/mesh.mjs';
const {links}=prepare(m);
const {abs,min,max}=Math;
const OK=1e-7;
function bracket(works,high){
  let l=0,h=high;
  assert(works(0));
  for(let i=0;i<30;i++){
    const z=(l+h)/2;
    if(works(z))l=z;else h=z;
  }
  return l;
}
function cases(start,a,b,opts={},up=0){
  const t=build(m,{start,...opts}), poses=[];
  let error;
  try {for(const p of t.move(a,b,{up}))poses.push(p);}
  catch(e){error=e.message;}
  return {poses,t,result:read(t),error};
}
const last=(trial,stage)=>trial.poses.findLast(p=>p.stage===stage);
function passages(g,x,y,side=0) {
  function count(a,b,v,P,r){
    // Read a specified flank at the pitch circle, or the centre of
    // a tooth. Count actual passages through the fixed line of centres.
    if(side){
      const j=r.profile.findIndex(q=>q[0]>r.pitch);
      const q=r.profile[j-1],s=r.profile[j];
      v+=q[side]+(s[side]-q[side])*(r.pitch-q[0])/(s[0]-q[0]);
    }
    return Math.floor((v+b)/P)-Math.floor((v+a)/P);
  }
  return [count(x[0],x[1],g.xa,g.pa,g.A),count(y[0],y[1],g.xb,g.pb,g.B)];
}
const travel=[];
for(const up of [0,1,-1])for(let n=0;n<10;n++){
  const q=cases(input(n*100),1,4,{},up);
  assert(!q.error);
  const a=last(q,'select arms'),b=last(q,'sweep'),c=last(q,'close wedges');
  function path(p){
    const src=p.storeys[2],dst=p.storeys[2+up];
    return up<0?[src.A[0],src.J,src.L,dst.S,dst.G,dst.A[3]]:[src.A[0],src.G,src.S,dst.L,dst.J,dst.A[3]];
  }
  const route=up<0?['AJ','JL','LS','SG','GA']:['AG','GS','SL','LJ','JA'];
  const angles=path(b).map((v,i)=>v-path(a)[i]);
  const ticks=(end,side=0)=>route.map((id,i)=>passages(links[id],[path(a)[i],path(end)[i]],[path(a)[i+1],path(end)[i+1]],side));
  const count=ticks(b),closed=ticks(c);
  const two=z=>z.filter(([x,y])=>abs(x)===2*n&&x===-y).length;
  const left=ticks(b,1),right=ticks(b,2);
  const steps=route.map((id,i)=>[angles[i]/links[id].pa,angles[i+1]/links[id].pb]);
  for(const [x,y] of steps)assert(abs(abs(x)-2*n)<.1&&abs(abs(y)-2*n)<.1&&abs(x+y)<.1);
  assert.equal(two(right),5);
  travel.push({up,n,angles,left,right,steps,count,closed,during:two(count),after:two(closed),settled:path(c),registered:path(c)[5]});
}
const wide=links.SL,half=wide.pb/2,p=m.L.pegs;
function flat(x){
  const {l,h}=connection(wide,0,x);
  return l<=OK&&h>=-OK;
}
// Drive the upper L in its own train before pegging. This is a fixture,
// not a rotation imposed on an already meshed loose wheel.
function enabled(x,pegging,model=m,info=null){
  const initial={L1:0,S1:0,G1:0,J1:0};
  const steps=Math.ceil(abs(x)/.2);
  for(let j=1;j<=steps;j++){
    initial.L1=j*x/steps;
    for(const k of ['LJ','LS','SG']){
      const a=k[0]+'1',b=k[1]+'1';
      const {l,h}=connection(links[k],initial[a],initial[b]);
      initial[b]+=l>0?l:h<0?h:0;
    }
  }
  const t=build(model,{start:[[0,0],[0,0],[0,0],[0,0]],pegging,initial});
  try {for(const q of t.move(1,4,{up:1}))if(q.stage==='raise S'&&q.shafts.S===m.lifts.S)return true;}
  catch(e){if(!/Square ends|Peg against floor|Peg on bisector/.test(e.message))throw e;
    if(info){info.error=e.message;info.pose=t.pose().storeys.map(({L,S})=>({L,S}));}
    return false;}
  throw Error('Did not reach shift');
}
const samples=[];
for(let i=0;i<=1280;i++){
  const x=i/100;
  let aligned;
  try{aligned=pegTrial(p,x,m.lifts.pegs);}catch{aligned=null;}
  const direct=flat(x),assisted=aligned!=null&&flat(aligned);
  assert.equal(enabled(x,false),direct);
  assert.equal(enabled(x,true),assisted);
  samples.push([x,+direct,+assisted]);
}
const signed=(fn,end=half)=>[-1,1].map(s=>s*bracket(x=>fn(x*s),end));
const coarse={fixed:signed(flat),actual:signed(x=>enabled(x,false)),assisted:signed(x=>enabled(x,true),180/p.count),
  overlapMouth:2*(p.mouth-p.orbit*Math.sin(Math.PI/p.count)),tip:pegLimit(p,p.entry-p.z[1]+1e-9),seated:pegLimit(p,m.lifts.pegs),pitch:wide.pb,
  fixedCount:samples.filter(x=>x[1]).length,assistedCount:samples.filter(x=>x[2]).length,
  overlap:m.S.head[1]-m.S.head[0]-(m.storey+m.L.foot[0]-m.L.head[1])};
// The throat and shank are both 48 pixels wide in section. Test the
// consequences of interpreting the plan openings as straight holes.
const sensitivity=[];
const firstMiss=bracket(clearance=> {
  const bore={...p,throat:p.shaft+clearance};
  return flat(pegTrial(bore,5,m.lifts.pegs))&&flat(pegTrial(bore,-5,m.lifts.pegs));
},.01);
for(const c of [0,.000001,.000002,.00001,.0001,.0004,.0005,.001,31/m.pxPerIn-p.shaft]){
  const trialModel=structuredClone(m);
  const peg=trialModel.L.pegs;
  peg.throat=peg.shaft+c;
  const left=pegTrial(peg,5,m.lifts.pegs);
  const info={};
  const whole=build(trialModel,{start:input(29037,0,54321),record:false});
  try{run(whole.move(1,4,{up:1}));info.whole=read(whole);}catch(e){info.whole=e.message;}
  sensitivity.push({clearance:c,residual:left,success:enabled(5,true,trialModel,info),...info});
}
coarse.radialLimit=firstMiss;coarse.sensitivity=sensitivity;
// A fixed intermediate wheel, a second fixed wheel on the outside.
// J or G is either restrained or free to roll, with its downstream
// train loose. Follow the actual simultaneous axial engagement window.
function admission(k,s,angle,free,dz=.002) {
  let a=0;
  const g=links['A'+k],pin=m.selectors[k];
  const inner=s>0?2:1,outer=s>0?3:0;
  const stops=Array.from({length:Math.ceil(1.1/dz)+1},(_,i)=>min(i*dz,1.1));
  for(const v of stops.concat(stops.slice().reverse())){
    let lo=-Infinity,hi=Infinity;
    for(const i of [outer,inner]){
      const x=lead(m.A[i],pin,s*v,m.lead);
      if(!isFinite(x))continue;
      const {l,h}=connection(g,i===inner?angle:0,a,null,null,x);
      lo=max(lo,l);hi=min(hi,h);
    }
    if(lo>hi+OK||(!free&&(lo>OK||hi< -OK)))return false;
    const da=max(lo,min(hi,0));
    // A flat end striking the face instead of entering the lead.
    if(abs(da)>.16)return false;
    a+=da;
  }
  return true;
}
const entry=[];
for(const k of ['G','J'])for(const sign of [-1,1]){
  const limits=free=>[-1,1].map(s=>s*bracket(x=>admission(k,sign,x*s,free),4.5));
  entry.push({k,sign,fixed:limits(false),free:limits(true),
    oneDegree:admission(k,sign,1,true),half:admission(k,sign,4.5,true)});
}
const noCarry=cases(input(38,47),1,2);
assert.deepEqual(noCarry.result,[0,75,0,0]);
const setup=input(56789,90481,11627);
const trial=(damage,up=0,opts={})=>cases(setup,1,4,{damage,...opts},up);
const base=trial(null);
for(const q of [base,noCarry]) assert(!q.error);
assert(!enabled(180/p.count,true));
assert.equal(samples.filter(row=>row[2]).length,1281);
const sweep=o=>o.poses.filter(p=>p.stage==='sweep').map(p=>p.storeys[0]);
const data=sweep(base);
const damage=[];
for(const fault of [...Array.from({length:20},(_,tooth)=>({tooth})),{lug:0},{lug:1},{half:true},{noFree:true}]){
  const q=trial(fault,fault.half?1:0),s=sweep(q),item={fault,result:q.result,error:q.error};
  if(s.length===data.length){
    item.maxJ=max(...s.map((w,i)=>abs(w.J-data[i].J)));
    item.maxOut=max(...s.map((w,i)=>abs(w.A[3]-data[i].A[3])));
    item.preLock=s.at(-1).A;
  }
  if(fault.noFree&&!q.error){
    try{run(q.t.clear(2));item.next=read(q.t);}catch(e){item.next=e.message;}
  }
  damage.push(item);
}
const uncapped=trial(null,1,{cap:false});
assert.match(uncapped.error,/Square ends/);
for(const q of damage.slice(0,22))assert.deepEqual(q.result,base.result);
assert.deepEqual(damage[22].result,[67890,90481,11627,99999]);
assert.equal(damage[23].next[1],11111);
const raw=structuredClone(m);
for(const [a,d] of [[raw.inner.arms,5],...raw.inner.lugs.map(a=>[a,3.8])])for(const q of a)q[1]-=d/raw.plate1Scale;
const arms={original:prepare(raw).spans,registered:prepare(m).spans};
const close=cases(setup,1,4,{step:.225,dz:.01},1);
assert(!close.error);assert.deepEqual(close.result,trial(null,1).result);
save('bench.json',{travel,coarse,entry,noCarry:noCarry.result,damage,uncapped:uncapped.error,arms,
    halfStep:{result:close.result,error:close.error}});
console.log('Passages',travel.length*5,'meshes. Sample',travel[1],coarse,entry);
console.log('38 into 47',noCarry.result,'damage',damage.slice(-5),'open end',uncapped.error);
