import {model as t} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/multiply-1837/machine.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=framed();
function save(file,r){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n');
}
const out={};
function run(label,a,b,damage={},distance=3.81,count=0){
  const row=out[label]={a,b,count,damage,distance,passes:[]};
  try{
    const c=build(t,w,{levels:8,record:false,damage,distance});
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
assert(run('borrow',10000,1,{},3.81,1).ok);
run('G gives',3,1,{wrongWay:true});
run('P up',23,101,{countZero:true});
run('never withdraw pegs',9,2,{stay:true});
for(const [a,b] of [[9,2],[473,23],[23,101],[12,3456],[11,9999],[999,99]])
  run('no pegs '+a+' x '+b,a,b,{noPegs:true});
for(const cutL of [7,8,21])run('L head '+cutL,9,1,{cutL});
for(const cutS of [0,1,16])run('S broad '+cutS,9,1,{cutS});
for(const k of [0,1]){
  run('wire '+k,10000,1,{carriage:{remove:'wire',level:1,k}},3.81,1);
  run('block '+k,9,2,{carriage:{remove:'r',level:0,k}});
}
for(const d of [3.75,3.79,3.81,3.88,3.9,4]){
  for(const [a,b] of [[473,23],[23,101],[9,101],[7,203],[49,109]])run(d+' '+a+' x '+b,a,b,{},d);
}
// A digit can still look right after a flank has been lost. Compare all
// three angles at the same clock tick with the intact travel on that pass.
function sweep(a,damage){
  const points=[];
  try{
    for(const f of build(t,w,{levels:8,damage}).multiply(a,1)){
      if(f.stage!=='sweep')continue;
      const {S,D}=f.tower.storeys[0];
      points.push([f.wheels.storeys[0].L,S[0],D[0]]);
    }
  }catch(e){if(!damage.wrongWay)throw e;}
  return points;
}
const intact=sweep(9,{});
function loss(trace){
  const peak=[0,0,0],at=[0,0,0];
  for(const [i,p] of trace.entries())for(let j=0;j<3;j++){
    const diff=Math.abs(p[j]-intact[i][j]);
    if(diff>peak[j]){peak[j]=diff;at[j]=i;}
  }
  return {peakLSD:peak,at};
}
for(const [k,v] of Object.entries(out)){
  if(v.damage.cutL==null&&v.damage.cutS==null)continue;
  const trace=sweep(9,v.damage);
  assert.equal(trace.length,intact.length);
  v.loss=loss(trace);
  console.log(k,v.loss.peakLSD);
}
for(const d of [{cutS:16},{cutL:21}]){
  const row=run('short control '+JSON.stringify(d),3,1,d);
  assert(row.ok);
  const a=sweep(3,{}),b=sweep(3,d);
  row.maxDelta=Math.max(...a.flatMap((p,i)=>p.map((x,j)=>Math.abs(x-b[i][j]))));
}
const wrong=sweep(3,{wrongWay:true});
out['G gives'].travelLSD=wrong.at(-1).map((x,i)=>x-wrong[0][i]);
assert(out['G gives'].travelLSD[2]>0);
assert.equal(Number(out['P up'].read),2553);
assert.match(out['never withdraw pegs'].stop,/peg/);
assert(out['no pegs 9 x 2'].ok);
assert.match(out['no pegs 473 x 23'].stop,/Square ends/);
assert.equal(Number(out['wire 1'].read),10099);
assert.equal(Number(out['block 1'].read),8);
assert.match(out['3.75 473 x 23'].stop,/bottom/);
assert.match(out['3.9 23 x 101'].stop,/P rises/);
assert.equal(out['4 473 x 23'].read,'00000000');
assert.equal(out['4 473 x 23'].passes.at(-1).sets[1],'00473');
save('damage.json',out);
