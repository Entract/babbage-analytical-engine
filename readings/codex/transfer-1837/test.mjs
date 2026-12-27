// The oracle and all arithmetic are outside the contact engine.
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {model,framed,save,run,read,input,random} from './common.mjs';
import {build,prepare} from '../../../machines/transfer-1837/machine.mjs';
const frame=process.argv.includes('framed'),m=frame?framed():model;
const seed=183704,pick=random(seed);
const trial=(start,opts)=>build(m,{start,record:false,...opts});
function check(start,f,b,up,stats,opts){
  const t=trial(start,opts);
  const old=read(t),expected=old.slice();
  expected[f]=0;
  if(b!=null)expected[b]=Math.trunc(old[f]*(up===0?1:up===1?10:1/10))%100000;
  try{
    run(b==null?t.clear(f+1):t.move(f+1,b+1,{up}));
    const got=read(t);
    assert.deepEqual(got,expected);
    const p=t.pose();
    for(let i=0;i<4;i++)if(i!==f&&i!==b)assert(p.storeys.every((s,k)=>Math.abs(s.A[i]+18*start[i][k])<1e-7));
    stats.takeup=Math.max(stats.takeup,t.diagnostics.maxTakeUp);
    stats.pass++;
  }catch(e){if(!stats.first)stats.first={old,f,b,up,message:e.message};}
  stats.total++;
}
function endurance(settings) {
  // Bound the walk without changing an input. An empty set becomes
  // available again because its own arms give the old number off.
  const choice=random(seed),pos=[1,1,null,null],steps=[];
  for(let i=0;i<1000;i++){
    const from=[0,1,2,3].filter(k=>pos[k]!=null)[choice(2)],to=[0,1,2,3].filter(k=>pos[k]==null)[choice(2)];
    const q=[0,-1,1].filter(x=>pos[from]+x<=2&&pos[from]+x>=0);
    const up=i===0?0:q[choice(q.length)];
    steps.push([from,to,up]);pos[to]=pos[from]+up;pos[from]=null;
  }
  const t=trial(input(7830,1290),settings),expected=read(t);
  let pass=0,maxError=0,counts=[0,0,0],first;
  for(const [a,b,up] of steps){
    try{
      run(t.move(a+1,b+1,{up}));
      expected[b]=expected[a]*(up===0?1:up===1?10:.1);
      expected[a]=0;
      assert.deepEqual(read(t),expected);
      for(const s of t.pose().storeys)for(const v of s.A)maxError=Math.max(maxError,Math.abs(v-18*Math.round(v/18)));
      pass++;counts[up+1]++;
    }catch(e){first={from:a+1,to:b+1,up,error:e.message};break;}
  }
  return {settings,pass,counts,maxError,first,motions:t.diagnostics.motions};
}
const stats=()=>({pass:0,total:0,takeup:0});
const args=process.argv.slice(2);
if(!args.length||args.includes('batch')){
  const pairs={},clears=[],up=stats(),down=stats();
  for(let f=0;f<4;f++){
    clears.push(stats());
    for(let j=0;j<100;j++)check(input(...Array.from({length:4},()=>pick(1e5))),f,null,0,clears[f]);
    for(let b=0;b<4;b++)if(b!==f){
      const o=pairs[(f+1)+' to '+(b+1)]=stats();
      for(let j=0;j<100;j++)check(input(...Array.from({length:4},(_,k)=>k===b?0:pick(1e5))),f,b,0,o);
    }
  }
  for(const dir of [-1,1])for(let i=0;i<500;i++){
    const f=pick(4),b=(f+1+pick(3))%4;
    check(input(...Array.from({length:4},(_,k)=>k===b?0:pick(1e5))),f,b,dir,dir===1?up:down);
  }
  const tests=[...Object.values(pairs),...clears,up,down];
  console.log('passed',tests.map(x=>x.pass),'of',tests.map(x=>x.total));
  save(frame?'cage-batch.json':'batch.json',{seed,pairs,up,down,clears});
  const bad=tests.find(x=>x.first); if(bad){console.log(bad);process.exitCode=1;}
}
if(!args.length||args.includes('chain')){
  const chain=[{hold:'none'},{hold:'none',pegging:true},{hold:'ours',pegging:false},{hold:'ours'}].map(endurance);
  save(frame?'cage-chain.json':'chain.json',{seed,chain});console.log(chain);
  assert.equal(chain.at(-1).pass,1000);
}
if(args.includes('time')){
  const t0=performance.now();prepare(m);
  const compile=performance.now()-t0,ms=[],short=[],cases=[];
  for(let i=0;i<124;i++){
    const t=build(m,{start:input(29037,0,54321)}),t1=performance.now();
    let n=0;for(const p of t.move(1,4,{up:i%2}))n++;
    if(i>3){(i%2?ms:short).push(performance.now()-t1);cases[i%2]=n;}
  }
  function report(a){a.sort((x,y)=>x-y);return {median:a[30],p95:a[56]};}
  console.log(process.version,'compile ms',compile,'yielded poses',cases,'same / shift ms',report(short),report(ms));
}
if(!args.length||args.includes('page')){
  const {pieces,section,place}=await import('../../../machines/transfer-1837/pieces.mjs');
  const t=build(m,{start:input(29037,0,54321),hold:'ours',damage:null}),s=pieces(m);
  for(const q of s)for(const z of q.z){
    const p=section(m,q,z);
    assert([p.outline,...p.holes].every(loop=>loop.every(pt=>pt.every(Number.isFinite))));
  }
  let n=0;
  for(const motion of [t.clear(2),t.move(1,4),t.move(1,4,{up:1})]){
    for(const p of motion){
      for(const q of s){
        const tr=place(m,q,p);
        assert([...tr.centre,tr.angle,...tr.z].every(Number.isFinite),q.name);
      }
      n++;
    }
  }
  assert.deepEqual(t.read(4),[7,3,0,9,2]);
  console.log('Page example',n,'poses, each with',s.length,'transforms');
}
