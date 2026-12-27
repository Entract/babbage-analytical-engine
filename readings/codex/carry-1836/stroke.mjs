// Compare the single-stroke lift, save every step for sweep.py on stdout
// (--stream), or write the smaller page copy (--save).
import {contacts,depth,overlap,shape,part,springTips,warningSolids} from '../../../machines/carry-1836/contact.mjs';
import {build} from '../../../machines/carry-1836/machine.mjs';
import {model, folder, round, save} from './common.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const path=folder+'run-99999-plus-1.json',first=[9,9,9,9,9,0],second=[1,0,0,0,0,0];
const machine=build(model,{first,damage:null});
const steps=[...machine.add(second)];
if(process.argv.includes('--stream')){
  for(const p of steps) console.log(JSON.stringify(p));
} else if(process.argv.includes('--sweep')) {
  const traces=c=>c.filter((_,i)=>!(i%10)).map((pose,i)=>({step:i*10,pose,
    leaves:pose.storeys.map(s=>springTips(model,s.E[0]))}));
  const stopped=[];
  try{for(const p of build(model,{first,strict:true}).add(second)) stopped.push(p)}
  catch(e){assert.match(e.message,/lever2\[2\]/)}
  console.log(JSON.stringify({working:traces(steps),rigid:traces(stopped)}));
} else {
  let strictStop;
  try { [...build(model,{first,strict:true}).add(second)]; }
  catch(e){ strictStop=e.message; }
  assert.match(strictStop,/lever2\[2\].*E_fork\[1\]/);
  assert.equal(machine.read(),'100000');
  const top=steps.findLast(p=>p.stage==='E at top');
  const peak=top.storeys.map(q=>[q.W[1],q.pin0[1],q.pin1[1],q.M[1]].map(round));
  const trace=top.storeys.map((_,i)=>{
    const start=key=>steps.findIndex(p=>p.storeys[i][key][1]>.0001);
    const turning=steps.flatMap((p,j)=>j && p.stage==='G turns' &&
      Math.abs(p.storeys[i].D[0]-steps[j-1].storeys[i].D[0])>1e-6?[j]:[]);
    return {W:start('W'),pin0:start('pin0'),pin1:start('pin1'),M:start('M'),
      firstTurn:turning[0]??-1,lastTurn:turning.at(-1)??-1};
  });
  assert.equal(new Set(trace.slice(0,5).map(q=>q.W)).size,1);
  assert.equal(steps[trace[0].W].stage,'E rises');
  assert(trace.slice(1,5).every(r=>r.pin0===trace[0].W));
  assert(trace.slice(1).every(r=>r.M===trace[0].W && r.firstTurn>0));
  assert.equal(trace[0].firstTurn,-1);
  assert.equal(trace[5].pin0,-1);
  assert.equal(new Set(trace.slice(1).map(r=>r.firstTurn)).size,1);
  let largestZ=0,largestD=0;
  for(let i=1;i<steps.length;i++){
    const a=steps[i-1],b=steps[i];
    for(let k=0;k<=b.storeys.length;k++){
      const after=b.storeys[k]??b.shafts, before=a.storeys[k]??a.shafts;
      for(const key of Object.keys(after)){
        largestZ=Math.max(largestZ,Math.abs(after[key][1]-before[key][1]));
        if(key==='D') largestD=Math.max(largestD,Math.abs(after[key][0]-before[key][0]));
      }
    }
  }
  assert(largestZ<=.0100001 && largestD<=.25);
  // Thin only the page copy, keeping the endpoints of every stroke.
  const keep=new Set([0,steps.length-1]);
  steps.forEach((s,j)=>{if(j && steps[j-1].stage!==s.stage){keep.add(j-1);keep.add(j)}});
  trace.forEach(t=>Object.values(t).forEach(i=>{if(i>0){keep.add(i-1);keep.add(i)}}));
  const rest=steps.map((_,i)=>i).filter(i=>!keep.has(i));
  const want=1180-keep.size;
  for(let i=0;i<want;i++) keep.add(rest[Math.floor((i+.5)*rest.length/want)]);
  const slim=steps.filter((_,i)=>keep.has(i));
  const data=JSON.stringify(slim,(k,v)=>typeof v==='number'?+v.toFixed(3):v)+'\n';
  const bytes=Buffer.byteLength(data);
  assert(bytes<1e6,'replay bytes '+bytes);
  const result={audit:audit(),strictStop,reading:machine.read(),poses:steps.length,trace,peak,
    largestZ:round(largestZ),largestD:round(largestD),replay:slim.length,bytes,
    stops:steps.at(-1).storeys.map(q=>round(q.D[0]))};
  if(process.argv.includes('--save')) {fs.writeFileSync(path,data);save('stroke.json',result)}
  else assert.equal(fs.readFileSync(path,'utf8').trim(),data.trim());
  console.log(result);
}

// Separate from the JS solver's caches. Test each full-precision pose
// of the unthinned recorded stroke, at the exact working edges.
function audit() {
  const c=contacts(model),atE=new Map();
  let active=0,leafChecks=0;
  const ring=shape(part(model,'E_detent'),model.axes.E);
  const original=JSON.stringify(model.bodies.E);
  for(const [j,p] of steps.entries()) for(const s of p.storeys) {
    const e=s.E[0];
    if(!atE.has(e)){
      const solids=warningSolids(model,e);
      const local=(name,k)=>shape(solids.find(a=>a.part===name && a.k===k),model.axes.E);
      atE.set(e,local('E_fork',1));
      for(const k of [4,5]){
        assert(!overlap(local('E_springs',k),e,ring,0),'spring '+k+' at '+j);
        leafChecks++;
      }
    }
    for(const [name,a,b] of [
      ['MS',s.M,s.S],['SP',s.S,s.P],['PD',s.P,s.D],['KD',p.shafts.K,s.D],
      ['NE',s.N,s.E],['DN',s.D,s.N]
    ]) for(const pair of [].concat(c[name])) {
      if(depth(pair,a[1],b[1])<=1e-8)continue;
      active++;
      const follower=name==='NE'?atE.get(e):pair.t;
      assert(!overlap(pair.s,a[0],follower,b[0]),name+' interference at '+j);
    }
  }
  assert.equal(JSON.stringify(model.bodies.E),original);
  return {active,leafChecks};
}
