import {model as t} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/mill-1837/machine.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=framed();
function save(file,r){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n');
}
const out={};
function run(label,a,b,damage={},distance=4,count=0,options={}){
  const row=out[label]={a,b,count,damage,distance,...options,passes:[]};
  try{
    const c=build(t,w,{levels:8,record:false,damage,distance,...options});
    for(const {summary:s} of count?c.takeAway(a,b,count):c.multiply(a,b)){
      if(!s)continue;
      row.passes.push({read:s.read,sets:s.sets,L:s.L,back:s.back,carried:s.carried});
    }
  }catch(e){row.stop=e.message;}
  const last=row.passes.at(-1);
  row.read=last?.read;
  row.ok=!row.stop&&Number(row.read)===(100000000+(count?a-b*count:a*b))%100000000;
  console.log(label,row.stop??row.read,last?.sets.slice(0,2).join(' '));
  return row;
}
for(const [a,b] of [[473,23],[9,2],[23,101],[3,1],[9,1],[99999,9],[0,9],[23,0]]){
  assert(run('intact '+a+' x '+b,a,b).ok);
}
assert(run('borrow',10000,1,{},4,1).ok);
run('G gives',3,1,{wrongWay:true});
run('P up',23,101,{countZero:true});
run('never withdraw pegs',9,2,{stay:true});
for(const [a,b] of [[9,2],[473,23],[23,101],[12,3456],[11,9999],[999,99]])
  run('no pegs '+a+' x '+b,a,b,{noPegs:true});
for(const cutL of [0,16,17,21,24,31])run('L head '+cutL,9,1,{cutL});
for(const cutS of [0,1,2,7,10,16,24])run('S broad '+cutS,9,1,{cutS});
for(const k of [0,1]){
  run('wire '+k,10000,1,{carriage:{remove:'wire',level:1,k}},4,1);
  run('block '+k,9,2,{carriage:{remove:'r',level:0,k}});
}
for(const distance of [3.75,3.90,4,4.2])run('span '+distance,473,23,{},distance);
run('half increments',473,23,{},4,0,{step:.075,dz:.01});
run('offset retreat',9,2,{},4,0,{entryG:-18,retreat:0});
run('offset retreat borrow',10000,1,{},4,1,{entryG:-18,retreat:0});
run('old order',473,23,{old:true});
const trial=damage=>{
  const trace=[];
  try{for(const f of build(t,w,{levels:8,damage}).multiply(9,1))if(f.stage==='sweep')
    trace.push([f.wheels.storeys[0].L,f.tower.storeys[0].S[0],f.tower.storeys[0].D[0]]);
  }catch(e){if(!trace.length)throw e;}
  return trace;
};
const base=trial({});
for(const [k,v] of Object.entries(out))if(v.damage.cutS!=null||v.damage.cutL!=null){
  const trace=trial(v.damage);
  v.peak=[0,1,2].map(j=>Math.max(0,...trace.map((q,i)=>Math.abs(q[j]-base[i][j]))));
  console.log(k,v.peak.map(x=>+x.toFixed(5)));
}
save('damage.json',out);
assert.equal(Number(out['P up'].read),2553);
assert.equal(Number(out['old order'].read),6622);
assert.match(out['never withdraw pegs'].stop,/peg/);
assert.match(out['span 3.75'].stop,/root/);
assert.match(out['span 3.9'].stop,/root/);
assert(out['span 4'].ok);
assert(!out['span 4.2'].ok);
assert(out['half increments'].ok);
assert(out['wire 0'].ok && +out['wire 1'].read===10099);
assert(out['block 0'].ok && +out['block 1'].read===8);
assert(out['no pegs 9 x 2'].ok);
assert.match(out['no pegs 473 x 23'].stop,/Square ends/);
assert.match(out['G gives'].stop,/lever/);
for(const name of ['L head 0','S broad 7']){
  assert(out[name].ok && out[name].peak[1]>.1 && out[name].peak[2]>.09);
}
for(const name of ['L head 24','S broad 24'])assert(out[name].peak[1]<.00001);
