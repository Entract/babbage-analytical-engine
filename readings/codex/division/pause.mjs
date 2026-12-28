// Follow a whole change of scale, with all ten possible readings side
// by side. Test the engaged flanks independently against the recorded poses.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {model} from '../carriage-1836/common.mjs';
import {framed} from '../transfer-1837/common.mjs';
import {contacts,depth} from '../../../machines/carriage-1836/contact.mjs';
import {layout} from '../../../machines/mill-1837/layout.mjs';
import {build} from '../../../machines/mill-1837/carriage.mjs';
import {prepare,lead} from '../../../machines/mill-1837/registers.mjs';
import {train,read} from '../../../machines/table-1837/bench.mjs';
const {m,t}=layout(model,framed()),c=contacts(t),{links}=prepare(m);
const spare=train(m,10,[],.15,.005),start=Array.from({length:10},(_,i)=>i);
const result={poses:0,tests:{},runs:[]},cache=new Map();
let send,offset;
const coupling={
  lead:i=>spare.port.angle(i)+offset[i],
  back(i,s,last){
    if(send)send(i,s-last);
    else spare.port.receive(i,s-offset[i]);
  }
};
const tower=build(t,{start,coupling,record:true});
function count(k){result.tests[k]=(result.tests[k]??0)+1}
function mesh(k,a,b,extra=0){
  if(!Number.isFinite(extra))return;
  const g=links[k],x=(g.xa+a)/g.pa,y=(g.xb+b)/g.pb;
  const z=x+y-.5-Math.round(x+y-.5);
  const tag=[k,x,y].join('/');
  if(!cache.has(tag))cache.set(tag,g.exact(x,y));
  const [l,h]=cache.get(tag);
  assert((z-l+extra)*g.pb>=-.00016&&(h+extra-z)*g.pb>=-.00016,k+' outside a flank');
  count(k);
}
function inspect(pose){
  result.poses++;
  const {shafts,storeys}=spare.pose();
  for(const [i,s] of storeys.entries()){
    if(pose){
      const {S:[a,z],P:[p,u],D:[d]}=pose.storeys[i];
      if(depth(c.SP,z,u)>0){assert(!c.SP.hit(a,p));count('SP')}
      if(depth(c.PD,u,0)>0){assert(!c.PD.hit(p,d));count('PD')}
    }
    mesh('SL',s.S,s.L);
    mesh('JL',s.J,s.L);
    mesh('GS',s.G,s.S);
    for(const k of ['G','J'])for(let j=0;j<4;j++)
      mesh('A'+k,s.A[j],s[k],lead(m.A[j],m.selectors[k],shafts[k],m.lead));
  }
}
function follow(g){for(const pose of g)inspect(pose)}
for(const row of ['-','+','-','+']){
  const before=tower.read(row),next=row==='-'?'+':'-';
  const open=spare.port.accept(1,'J');
  for(const stage of open){
    if(typeof stage==='function'){
      send=stage;
      follow(tower.giveOff(row));
      send=null;
    }else inspect();
  }
  assert.equal(Number(tower.read(row)),0);
  const stored=read(spare,1);
  assert.equal(stored,before);
  follow(tower.clear(next));
  assert.equal(Number(tower.read(next)),0);
  offset=tower.pose().storeys.map(({S},i)=>S[0]-spare.port.angle(i));
  follow(tower.receive(spare.port.give(1),'enter'));
  const after=tower.read(next);
  assert.equal(after,before);
  assert.equal(Number(read(spare,1)),0);
  result.runs.push({row,before,stored,next,after});
}
console.log(result);
if(process.argv.includes('--save'))writeFileSync(new URL('pause.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
