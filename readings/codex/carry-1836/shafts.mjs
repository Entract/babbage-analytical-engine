// Suppress an outside motion, keeping the very same solids.
import assert from 'node:assert/strict';
import {model,save,round} from './common.mjs';
import {build} from '../../../machines/carry-1836/machine.mjs';
const cases=[
  ['P',0,'099999'], ['P',.25,'099999'], ['P',.45,'100000'],
  ['N',0,'099990'], ['E',0,'099990'], ['G',0,'099990']
];
const results={};
for(const [shaft,motion,want] of cases){
  const source=shaft==='G'?'digit':'lifts';
  const driven={...model,[source]:{...model[source],[shaft]:motion}};
  const row=results[shaft+' '+motion]={};
  for(const [key,options] of Object.entries({working:{},square:{bevels:false},rigid:{strict:true}})){
    const m=build(driven,{first:[9,9,9,9,9,0],...options});
    const p0=m.pose().storeys[0].P[0];
    let E=0,W=0,raised=0,last;
    try{
      for(const pose of m.add([1,0,0,0,0,0])){
        last=pose.storeys[0];
        E=Math.min(E,last.E[0]);
        W=Math.max(W,last.W[1]);
        raised=Math.max(raised,pose.storeys.filter(s=>s.M[1]>.5).length);
      }
      row[key]={read:m.read(),turnP:round(last.P[0]-p0),turnD:round(last.D[0]),
        warning:round(E),pin:round(W),raised};
    }catch(error){row[key]={stop:error.message}}
  }
  assert.equal(row.working.read,want);
  assert(row.working.turnP>0);
  assert.deepEqual(row.working,row.square);
  console.log(shaft,motion,row.working);
}
assert.equal(results['N 0'].working.warning,0);
assert(results['E 0'].working.warning<0);
assert.equal(results['E 0'].working.pin,0);
assert.equal(results['G 0'].working.raised,5);
if(process.argv.includes('--save'))save('shafts.json',results);
