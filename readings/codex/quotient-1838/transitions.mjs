import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {counter} from '../../../machines/quotient-1838/counter.mjs';
import {verify} from './check.mjs';

// 0 and 1..9 without a reversal. Codes 10..18 use stations 1..9 with one.
// Walk the complete directed graph, including every repeated request. There
// is no reset of the table or receiver between adjacent trials.
export function orders(seed=0){
  const n=19,edges=Array(n).fill(0),trail=[],path=[seed%n];
  while(path.length){
    const u=path.at(-1);
    if(edges[u]===n)trail.push(path.pop());
    else path.push((u+seed+edges[u]++)%n);
  }
  const route=trail.reverse();
  const keys=new Set(route.slice(1).map((u,i)=>n*route[i]+u));
  assert.equal(keys.size,n*n);
  assert.equal(route.length,n*n+1);
  return route.map(i=>[i>=10?i-9:i,i>=10 ? .564 : 0]);
}

const good='123456789';
function exact(value,expected,body){
  if(value!==expected)throw Error('Mismatch on '+body+': '+value+' vs '+expected);
}

export function through(cfg,route){
  const q=counter(cfg),p=q.setup();
  exact(p.table.join(''),good,'preparation');
  exact(p.receiver,0,'starting A');
  exact(p.output,0,'starting Q');
  let error=0,trip=0,largest=0,check=0,initial=0,maxBefore=0;
  let sent=0,steps=0;
  for(const [k,h] of route){
    const record=q.place(k,h);
    // Compare the reads only after receiving the motion.
    const expected=k-Number(h>0);
    trip+=Number(h>0);
    const {before,given,reversed,held,returned,after,table,angle,quotient}=record;
    exact(before.table.join(''),good,'prior names');
    exact(before.receiver,0,'previous A');
    exact(before.output,0,'previous Q');
    exact(given.receiver,k,'trial');
    if(k)exact(given.table[k-1],0,'emptied wheel');
    exact(Boolean(reversed),h>0,'reverse action');
    if(reversed){
      exact(reversed.table[k-1],1,'one back on table');
      exact(reversed.receiver,expected,'counter before locking');
    }
    exact(held.receiver,expected,'receiver');
    exact(held.output,0,'premature entry');
    exact(returned.output,expected,'outlet before locking');
    exact(quotient,expected,'outlet');
    exact(after.receiver,0,'return of A');
    exact(table.join(''),good,'restore');
    exact(after.table.join(''),good,'next use');
    exact(returned.table.join(''),good,'table before locking');
    if(expected===0)exact(angle,0,'no outward travel');
    sent+=angle;
    steps+=expected;
    error=Math.max(error,Math.abs(angle+22.5*expected));
    maxBefore=Math.max(maxBefore,Math.abs(returned.Q+18*expected));
    largest=Math.max(largest,Math.abs(sent+22.5*steps));
    check=Math.max(check,Math.abs(after.C));
    initial=Math.max(initial,Math.abs(held.R-before.R));
  }
  assert.ok(error<.08&&largest<.08&&initial<1e-6&&check<.04);
  const maxLock={};
  for(const [k,a] of Object.entries(q.report.takeUp)){
    const kind=k.replace(/[1-9]$/,'');
    maxLock[kind]=Math.max(a,maxLock[kind]??0);
  }
  return {cfg,material:q.rig.body.C.rim.n-q.rig.body.C.removed.size,
    used:q.report.central.size,freeEntry:q.report.entryRoom,requests:route.length,reversals:trip,stepSum:steps,largestSingleErrorS:error,
    worstDriftS:largest,maxBeforeLockQ:maxBefore,homeErrorC:check,earlyOutputR:initial,maxLock};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const full=process.argv.includes('--full');
  const base={samples:1024};
  const specs=full?[{}, {step:.01,dz:.005,anchor:1,sector:'both'},{sector:'patches'}]:[
    base,{...base,anchor:1,sector:'both'},{...base,sector:'both'},
    {...base,teeth:259},{...base,teeth:261},{...base,teeth:255},
    {...base,paddle:{spacing:180}},{...base,style:'recut'},
    {...base,order:[4,6,2,7,9,3,5,8,1]},{...base,phaseC:.545},
    {...base,sector:'patches'},{...base,sector:'patches',anchor:1},
    {...base,sector:'drop'},{...base,sector:'drop',anchor:1},
  ];
  const out=[];
  for(const [i,opt] of specs.entries()){
    const data=through(opt,orders(i));
    out.push(data);
    console.log(JSON.stringify(opt),data.requests,'registrations,',data.reversals,'reversals, drift',
      data.worstDriftS.toFixed(7),'degrees');
  }
  verify(full?'exact.json':'variants.json',out,6);
}
