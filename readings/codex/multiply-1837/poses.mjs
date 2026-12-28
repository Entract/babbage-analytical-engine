import {model as t} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/multiply-1837/machine.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=framed();
function save(file,r){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n');
}
// Emit actual angles for an independent overlay. Keep the unrounded
// doubles, including all intervening movements of the locks and pins.
const unique=new Map(),tests=[],moved={},neutral={},travel={},towerTravel={};
const limits={pin0:[0,1],pin1:[0,1],W:[0,1],M:[0,1],G:[-.6,0],E:[0,.65],
  N:[-.29,.29],P:[0,.57],D:[-.4,.4],K:[0,0],S:[0,0]};
function height(k,z){
  const [lo,hi]=limits[k];
  if(!(z>=lo-1e-10&&z<=hi+1e-10))throw Error(k+' outside height bound '+z);
  const a=towerTravel[k]??=[0,0];
  a[0]=Math.min(a[0],z);a[1]=Math.max(a[1],z);
}
for(const [a,b,count] of [[473,23,0],[23,101,0],[99999,9,0],[10000,1,1],[0,1,1],[760,135,2],[0,0,0]]){
  const c=build(t,w,{levels:8});
  const run={a,b,count,poses:0,passes:[],stages:{}};
  tests.push(run);
  let prev,first;
  for(const f of count?c.takeAway(a,b,count):c.multiply(a,b)){
    const {wheels:x,tower:y,stage,order}=f;
    run.poses++;
    if(!first)first=x;
    for(const [k,v] of Object.entries(y.shafts))height(k,v[1]);
    for(const level of y.storeys)for(const [k,v] of Object.entries(level))height(k,v[1]);
    if(f.summary){
      for(const [i,v] of x.storeys.entries()){
        const total=v.L-first.storeys[i].L;
        assert(Math.abs(total-f.summary.L[i]-f.summary.back[i])<1e-7);
      }
      first=null;
    }
    if(f.summary)run.passes.push(f.summary);
    run.stages[stage]=(run.stages[stage]||0)+1;
    for(const [key,v] of Object.entries({G:x.shafts.G,J:x.shafts.J,S:x.shafts.S,
         pegs:x.shafts.pegs,inner:x.shafts.inner[1],hold:x.shafts.hold})){
      const range=travel[key]??=[0,0];
      range[0]=Math.min(range[0],v);range[1]=Math.max(range[1],v);
    }
    for(const [i,q] of x.storeys.entries()){
      const s=y.storeys[i].S[0],l=q.L;
      unique.set([s,l].join(),[s,l]);
      if(!prev)continue;
      const ds=s-prev.tower.storeys[i].S[0],dl=l-prev.wheels.storeys[i].L;
      if(a===473&&f.pass===1&&i===1){
        const row=(run.example??={})[stage]??={L:0,S:0,D:0};
        row.L+=dl;row.S+=ds;row.D+=y.storeys[i].D[0]-prev.tower.storeys[i].D[0];
      }
      if(!ds)continue;
      const label=order.op+' / '+stage;
      const z=moved[label]??={S:0,L:0,maxS:0,maxL:0};
      z.S++;z.L+=Number(!!dl);
      z.maxS=Math.max(z.maxS,Math.abs(ds));z.maxL=Math.max(z.maxL,Math.abs(dl));
      if(['P rises','E rises','E at top','K closes','G turns','u turns'].includes(stage)){
        const {pegs,J,G,S}=x.shafts;
        assert(!pegs&&!G&&!J&&!S);
        const old=prev.wheels.storeys[i];
        assert.deepEqual(old.A,q.A);
        if(dl){
          const n=neutral[stage]??={L:0,J:0,S:0,G:0};
          for(const k of Object.keys(n))n[k]+=Number(old[k]!==q[k]);
        }
      }
      if(order.op==='idle'){
        assert.equal(y.storeys[i].P[1],0);
        assert.equal(y.storeys[i].D[0],prev.tower.storeys[i].D[0]);
      }
    }
    prev=f;
  }
}
process.stdout.write(JSON.stringify({tests,moved,neutral,travel,towerTravel,angles:[...unique.values()]}));
