// Run the actual module in a second JS isolate. Only the transport and
// file fetch differ from a browser. The independent solver runs here.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {readFileSync} from 'node:fs';
import {once} from 'node:events';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {build} from '../machine.mjs';
import {pieces,place} from '../pieces.mjs';

const path=f=>new URL(f,import.meta.url);
const json=f=>JSON.parse(readFileSync(path(f)));
const model={...json('../model.json'),cage:json('../cage.json')};
const input=start=>start.map(r=>Array.from(r).reverse().map(Number));
const names=['','pegs','wedges','both','lug','frame'];
const fresh=['29037','81495','50926','00000'];
const up={from:1,to:4,up:1};
const clock=performance.now();
let worker,id=0;

if(!isMainThread){
  globalThis.self=globalThis;
  globalThis.fetch=async url=>({ok:true,json:()=>json(url)});
  globalThis.postMessage=(msg,transfer)=>parentPort.postMessage(msg,transfer);
  await import('./wheels-worker.js');
  parentPort.on('message',data=>data?self.onmessage({data}):parentPort.close());
}else{
  worker=new Worker(new URL(import.meta.url));
  try{
    if(process.argv.includes('stream'))await stream();
    else await checks();
  }finally{worker.postMessage(null);worker.unref();}
}
async function request(start,orders,change){
  const job=++id;
  worker.postMessage({id:job,start,do:orders,change});
  let previous=-1;
  for(;;){
    const [r]=await once(worker,'message');
    assert.equal(r.id,job);
    if(r.part!=null){
      assert.ok(r.part>=previous&&r.part<1);
      previous=r.part;continue;
    }
    assert.ok(previous>=0);
    assert.ok(!r.failed,r.failed);assert.ok(r.data instanceof Float32Array);
    assert.equal(r.wide,94);assert.equal(r.data.length,r.wide*r.n);
    assert.ok(r.data.every(Number.isFinite));
    assert.equal(r.n,Math.round(60*r.seconds)+1);
    let at=0;
    for(const [,name,a,b] of r.stages){
      assert.equal(a,at);assert.ok(a<b&&name);at=b;
    }
    assert.equal(at,r.seconds);
    return r;
  }
}
function unpack(v){
  let j=0;
  const pair=()=>[v[j++],v[j++]];
  const storeys=Array.from({length:5},()=>({
    A:[pair()[0],pair()[0],pair()[0],pair()[0]],G:pair()[0],J:pair()[0],S:pair()[0],L:pair()[0]
  }));
  const inner=pair(),S=pair()[1],pegs=pair()[1];
  const hold=1-pair()[1]/(model.wedge.outside-model.wedge.root);
  const G=pair()[1],J=pair()[1],cap=pair()[0];
  for(let i=0;i<5;i++){
    assert.equal(v[16*i+9],G);assert.equal(v[16*i+11],J);assert.equal(v[16*i+13],S);
  }
  return {storeys,shafts:{inner,G,J,S,pegs,hold},cap};
}
function at(r,k){return r.data.subarray(k*r.wide,(k+1)*r.wide);}
// The page rotates the skin about run.axis, relative to rest.json.
// Verify its reading of the packet against every piece, including the
// two off-axis posts, the sliding wedges and the upper boundary.
function registration(){
  const raw=gunzipSync(readFileSync(path('wheels.pack')));
  const {run:r}=JSON.parse(raw.subarray(4,4+raw.readUInt32LE(0)));
  const rest=json('rest.json'),parts=pieces(model,5);
  const ref=build(model,{start:input(['00000','00000','00000','00000'])}).pose();
  const checks=parts.map(q=>{
    const level=Math.min(r.storeys-1,q.i);
    const b=q.i===r.storeys&&q.body==='L'?'cap':q.body;
    const slot=r.each.includes(b)?r.each.length*level+r.each.indexOf(b):
      r.all.includes(b)?r.each.length*r.storeys+r.all.indexOf(b):-1;
    const origin=place(model,q,ref), [x,y]=r.axis[b],k=2*slot;
    return (v,p)=>{
      const got=place(model,q,p), a=k<0?0:v[k]-rest[k], d=k<0?0:v[k+1]-rest[k+1];
      const theta=a*Math.PI/180,u=origin.centre[0]-x,w=origin.centre[1]-y;
      const [dx,dy]=r.slide[b]??[0,0];
      const delta=Math.max(Math.abs(x+u*Math.cos(theta)-w*Math.sin(theta)+dx*d-got.centre[0]),
        Math.abs(y+w*Math.cos(theta)+u*Math.sin(theta)+dy*d-got.centre[1]),
        Math.abs(origin.angle+a-got.angle),Math.abs(origin.z[0]+(r.slide[b]?0:d)-got.z[0]));
      assert.ok(delta<1e-6,q.name+' '+delta);
    };
  });
  return v=>{const p=unpack(v);for(const check of checks)check(v,p);};
}
async function stream(){
  const parts=pieces(model,5);
  console.log(JSON.stringify({parts,model}));
  function emit(p,kind,stage){
    const tr={};
    for(const q of parts){
      const key=q.body+':'+q.i;
      if(tr[key])continue;
      const {centre,angle,z}=place(model,q,p);
      tr[key]=[angle,z[0]-q.z[0],...centre];
    }
    console.log(JSON.stringify({kind,stage,tr}));
  }
  const r=await request(fresh,[up],'');
  assert.equal(r.stop,null);
  if(!process.argv.includes('challenge')){
    for(const p of build(model,{start:input(fresh)}).move(1,4,{up:1}))emit(p,'full',p.stage);
  }
  for(let i=0;i<r.n;i++){
    const p=unpack(at(r,i));
    const stage=r.stages.find(q=>q[3]>=i/60)?.[1];
    if(process.argv.includes('challenge')&&i===5)p.storeys[0].L+=1;
    emit(p,'worker',stage);
  }
}
async function checks(){
  const cold=await request(fresh,[up],'');
  const ms=performance.now()-clock;
  console.log('Cold worker with a full move',ms.toFixed(1),'ms,',cold.n,'frames');
  assert.ok(ms<2000);assert.equal(cold.stop,null);
  const match=registration();
  for(let i=0;i<cold.n;i++)match(at(cold,i));
  const rest=await request(['00000','00000','00000','00000'],[],'');
  assert.deepEqual([...rest.data],json('rest.json'));
  let seed=1837;
  const rand=n=>{seed=1664525*seed+1013904223>>>0;return Math.floor(seed*n/4294967296);};
  const counts={}, times=[];
  for(let k=0;k<40;k++){
    const rows=Array.from({length:4},()=>String(rand(100000)).padStart(5,'0'));
    let empty=k%4+1;
    rows[empty-1]='00000';
    const mill=build(model,{start:input(rows)});
    let last;
    for(let j=0;j<5;j++){
      const from=(empty+rand(3))%4+1,to=empty,up=[0,1,-1][(k+j)%3];
      const o=j===4&&k%2?{clear:from}:{from,to,up};
      const film=await request(j?null:rows,[o],'');
      const key=o.clear?'clear':String(up);
      counts[key]=(counts[key]||0)+1;
      assert.equal(film.stop,null,JSON.stringify({rows,j,o,error:film.stop}));
      if(last)assert.deepEqual(at(film,0),last);
      last=at(film,film.n-1);
      const gen=o.clear?mill.clear(from):mill.move(from,to,{up});
      for(const p of gen){} // the reference machine is never sampled for the film
      assert.deepEqual(film.read,[1,2,3,4].map(n=>mill.read(n).reverse().join('')));
      const q=unpack(last),p=mill.pose();
      for(const k of ['storeys','shafts','cap'])assert.deepEqual(q[k],JSON.parse(JSON.stringify(p[k],
        (_,v)=>typeof v==='number'?Math.fround(v):v)));
      times.push(film.seconds);
      const lengths=film.stages.map(([,name,a,b])=>[b-a,name]).sort((a,b)=>b[0]-a[0]);
      assert.equal(lengths[0][1],'sweep');
      empty=from;
    }
  }
  console.log('200 moves',counts,Math.min(...times),Math.max(...times),'seconds');
  assert.ok(Math.min(...times)>=6&&Math.max(...times)<=9);
  const sequence=[{from:1,to:4,up:0},{from:2,to:3,up:1},{from:3,to:2,up:-1},
    {from:4,to:1,up:0},{from:1,to:3,up:1}];
  for(const [a,b] of [['07830','01290'],['12345','00917'],['99999','00001']]){
    let control;
    for(const mode of names){
      const r=await request([a,b,'00000','00000'],sequence,mode);
      if(!mode)control=r;
      if(mode==='frame')assert.deepEqual(r.data,control.data);
      if(mode==='lug'){
        assert.equal(r.n,control.n);
        let diff=0;
        for(let i=0;i<r.n;i++)diff=Math.max(diff,Math.abs(at(r,i)[0]-at(control,i)[0]));
        console.log('  peak units change with one lug',diff.toFixed(5),'degrees');
      }
      const angles=unpack(at(r,r.n-1)).storeys.flatMap(s=>s.A);
      const err=Math.max(...angles.map(a=>Math.abs(a-18*Math.round(a/18))));
      console.log(a,b,mode||'intact',r.stop?'move '+(1+r.stages.at(-1)[0])+' '+r.stop:r.read.join(' '),
        'off centre',err.toFixed(5));
      if(mode==='both'||mode==='pegs'){
        assert.match(r.stop,/Square ends/);assert.equal(r.stages.at(-1)[0],1);
        const retry=await request(null,[up],mode);
        assert.equal(retry.stop,r.stop);
        assert.deepEqual(at(retry,0),at(r,r.n-1));
      }else{
        assert.equal(r.stop,null);
        assert.deepEqual(r.read,['00000',b,a.slice(1)+'0','00000']);
        assert.deepEqual(r.read,control.read);
        assert.ok(mode==='wedges'?err>.1:err<.0001);
      }
    }
  }
}
