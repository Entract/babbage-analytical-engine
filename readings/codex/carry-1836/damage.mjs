// Deliberate faults. Each trial starts with the same six storeys.
import assert from 'node:assert/strict';
import {build} from '../../../machines/carry-1836/machine.mjs';
import {model,round,save} from './common.mjs';
const cases=[
  ['control',null],
  ...[0,1].flatMap(k=>Array.from({length:6},(_,level)=>
    ['wire '+k+' at '+level,{remove:'wire',k,level}])),
  ['m',{remove:'m',level:0}],
  ['finger',{remove:'finger',level:0}],
  ['pad',{remove:'pad',level:1}],
  ['r1',{remove:'r',k:1,level:0}],
  ['r0',{remove:'r',k:0,level:0}],
  ['r0 opposite',{remove:'r',k:0,level:0},[9,1,1]],
  ['opposite control',null,[9,1,1]],
  ['short pin',{shorten:.15,level:0}],
  ['pin right',{pinX:.15,level:0}],
  ['finger left',{fingerX:-.2,level:0}],
  ['pin clear',{pinX:.55,level:0}],
  ['finger clear',{fingerX:-.36,level:0}],
  ['open lock',{lock:false}],
  ['free sectors',{counterweight:false}],
  ['loose springs',{springs:false}]
];
const tests={},table=[];
for(const [id,damage,turns=[1]] of cases){
  const row=tests[id]={damage,turns};
  for(const [key,opts] of Object.entries({working:{},square:{bevels:false},rigid:{strict:true}})){
    const m=build(model,{first:[9,9,9,9,9,0],damage,...opts});
    let pose,peak,held,warning=0;
    try{
      for(const d of turns){
        peak=held=null;warning=0;
        for(pose of m.add([d,0,0,0,0,0])){
          warning=Math.min(warning,pose.storeys[0].E[0]);
          if(pose.stage==='E rises')peak=pose.storeys;
          if(pose.stage==='G turns')held=pose.storeys;
        }
      }
      row[key]={read:m.read(),peak:peak.map(s=>round(s.W[1])),held:held.map(s=>round(s.M[1])),
        warning:round(warning),returnE:round(pose.storeys[0].E[0]),
        maxOffset:round(Math.max(...pose.storeys.map(s=>Math.abs(s.D[0]-18*Math.round(s.D[0]/18)))))};
    }catch(error){row[key]={stop:error.message}}
  }
  const r=row.working;
  table.push({id,read:r.read||r.stop,W:r.peak?.join(' '),M:r.held?.join(' '),E:r.returnE,miss:r.maxOffset});
}
console.table(table);
if(process.argv.includes('--save'))save('damage.json',tests);
// Regression checks test propagation rather than merely the visible answer.
for(const [id,row] of Object.entries(tests)){
  const r=row.working;
  assert(r.read,id);
  if(id.startsWith('wire 0')){
    const i=+id.at(-1);
    for(let j=1;j<=5;j++) assert.equal(r.held[j]>0,!i||j<=i,id);
  }
  if(id.startsWith('wire 1'))assert.equal(r.read,'100000');
}
assert.equal(tests['free sectors'].working.read,'099990');
assert(tests['open lock'].working.maxOffset>tests.control.working.maxOffset);
for(const [id,answer] of Object.entries({
  control:'100000',m:'099990',finger:'100090',pad:'099900',r1:'099990',r0:'100000',
  'r0 opposite':'100000','opposite control':'100010','short pin':'099900',
  'pin right':'100000','finger left':'100000','pin clear':'099900','finger clear':'100090',
  'open lock':'100000','free sectors':'099990','loose springs':'100000'
})) assert.equal(tests[id].working.read,answer,id);
for(const [id,{working,square,rigid}] of Object.entries(tests)){
  if(id==='opposite control')assert.match(square.stop,/C_teeth.*S_big/);
  else assert.deepEqual(square,working,id);
  if(id==='r1')assert.deepEqual(rigid,working);
  else assert.match(rigid.stop,/lever2.*E_fork/,id);
}
assert.equal(tests['short pin'].working.peak[1],.414);
assert(Math.abs(tests['loose springs'].working.returnE)>.1);
