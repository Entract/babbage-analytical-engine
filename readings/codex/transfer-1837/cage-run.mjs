// Stream the actual page geometry and shaft commands. Check every
// returned placement against the poses, including the two cut ends.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {model,input} from './common.mjs';
import {build} from '../../../machines/transfer-1837/machine.mjs';
import {pieces,place,section} from '../../../machines/transfer-1837/pieces.mjs';
const cage=JSON.parse(fs.readFileSync(new URL('../../../machines/transfer-1837/cage.json',import.meta.url)));
const m={...model,cage}, a=pieces(m,5);
const base=pieces(model,5);
for(const q of a)for(const z of [...q.z,...(q.shoulder||[])]){
  const shape=section(m,q,z);
  for(const loop of [shape.outline,...shape.holes])
    assert(loop.length>2 && loop.every(pt=>pt.every(Number.isFinite)));
}
console.log(JSON.stringify({model,parts:a,original:base}));
for(const [kind,f,b,up,expect] of [['clear',2,null,0,0],['level',1,4,0,29037],
                                   ['up',3,2,1,9260],['down',4,1,-1,6731]]){
  const start=input(29037,81495,50926,67318);
  if(b)start[b-1].fill(0);
  const t=build(m,{start}),old=build(model,{start});
  const run=x=>b?x.move(f,b,{up}):x.clear(f);
  for(const p of run(t)){
    for(const q of a){
      const {centre,angle,z}=place(m,q,p);
      assert([...centre,angle,...z].every(Number.isFinite),q.name);
      const h=q.body==='inner'?p.shafts.inner[1]:
        q.body==='c'||q.body==='S'?p.shafts.S:q.body==='pegs'?p.shafts.pegs:
        ['J','G'].includes(q.axis)?p.shafts[q.axis]:0;
      assert(z.every((v,k)=>Math.abs(v-q.z[k]-q.i*m.storey-h)<1e-8),q.name);
    }
    console.log(JSON.stringify({kind,...p}));
  }
  for(const p of run(old)){}
  for(let i=1;i<=4;i++)assert.deepEqual(old.read(i),t.read(i));
  assert.deepEqual(t.read(f),[0,0,0,0,0]);
  if(b)assert.equal(Number(t.read(b).reverse().join('')),expect);
}
