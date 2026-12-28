// Inspect both walls independently at each working pose. Every active new
// register pair is tested against vertex-on-flank events on its section.
import {model} from '../carriage-1836/common.mjs';
import {framed} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/mill-1837/machine.mjs';
import {contacts,depth,shape,overlap} from '../../../machines/carriage-1836/contact.mjs';
import {lead,prepare,pegTrial} from '../../../machines/mill-1837/registers.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const r=build(model,framed(),{levels:8}),{w,t}=r.models,c=contacts(t);
const {links}=prepare(w), margins={},stages={},runs=[];
let tested=0,poses=0,errors=0;
const unique=new Set();
function gap(name,x,limit=1e-5){
  if(x < -limit){
    if(errors++<6)console.error(poses,name,x);
  }
  if(isFinite(x))margins[name]=Math.min(margins[name]??Infinity,x);
}
const common=(a,b,h)=>Math.min(a[1],b[1]+h)-Math.max(a[0],b[0]+h);
function walls(k,a,b,extra=0){
  if(!isFinite(extra))return;
  tested++;
  const g=links[k],u=(g.xa+a)/g.pa,v=(g.xb+b)/g.pb;
  const x=u+v-.5-Math.round(u+v-.5);
  const key=k+' '+(u%1).toFixed(8)+' '+x.toFixed(8)+' '+extra.toFixed(8);
  if(unique.has(key))return;
  unique.add(key);
  const [l,h]=g.exact(u,v);
  gap(k+' left',(x-l+extra)*g.pb,.00016);
  gap(k+' right',(h+extra-x)*g.pb,.00016);
}
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const drum=t.bodies.M.solids.filter(q=>q.part==='C_drum'&&q.k>=2&&q.k<=4)
  .map(q=>shape(q,t.axes.G));
const height=t.storey;
for(const [a,b,n] of [[473,23,0],[23,101,0],[99999,9,0],[10000,1,1],[0,1,1],[760,135,2],[0,0,0],[11,10,0]]){
  let frames=0,final;
  for(const f of n?r.takeAway(a,b,n):r.multiply(a,b)){
    const {wheels:x,tower:y}=f,s=x.shafts;
    const g=y.shafts.G[0];
    poses++;frames++;
    stages[f.stage]=(stages[f.stage]||0)+1;
    if(f.summary)final=f.summary.read;
    for(const [i,p] of x.storeys.entries()){
      const q=y.storeys[i];
      assert.deepEqual(q.S,[p.S,s.S]);
      for(const k of ['G','J']){
        const sel=w.selectors[k];
        for(let l=0;l<4;l++)walls('A'+k,p.A[l],p[k],lead(w.A[l],sel,s[k],w.lead));
        const other=k==='J'?'L':'S';
        gap('engagement '+k,common(w[other].fine,sel.z,s[k]-(other==='L'?0:s.S)));
        walls(k+other,p[k],p[other]);
      }
      if(common(w.L.head,w.S.head,s.S)>1e-9)walls('SL',p.S,p.L);
      if(common(w.L.foot,w.S.head,s.S-height)>1e-9)walls('SL',p.S,x.storeys[i+1]?.L??x.cap);
      for(const angle of [p.L,...(i===4?[x.cap]:[])])
        gap('peg',-Math.abs(pegTrial(w.L.pegs,angle,s.pegs)-angle));
    }
    for(const [i,q] of y.storeys.entries()){
      const [a,z]=q.S,[p,u]=q.P;
      assert.equal(z,s.S);
      gap('SP vertical',depth(c.SP,z,u)-.301);
      gap('P lower margin',c.SP.t.z[0]+u-c.SP.s.z[0]-z);
      gap('P upper margin',c.SP.s.z[1]+z-c.SP.t.z[1]-u);
      const key=[a,p,q.M[1],g,z,y.storeys[i+1]?.M[1]??0].join('/');
      if(unique.has(key))continue;
      unique.add(key);
      gap('S P',c.SP.hit(a,p)?-1:0);
      const h=depth(c.MS,q.M[1],z);
      if(h>=.107-1e-8)gap('sector',c.MS.hit(g,a)?-1:0);
      for(const item of drum)if(item.z[0]+height+(y.storeys[i+1]?.M[1]??0)<c.MS.t.z[1]+z)
        gap('upper flange',overlap(item,g,c.MS.t,a)?-1:0);
    }
  }
  runs.push({a,b,n,frames,final});console.log(a,b,frames,final,errors);
}
const result={runs,poses,stages,tested,unique:unique.size,margins,errors};
console.log(result.margins);
writeFileSync(new URL('motion.json',import.meta.url),JSON.stringify(result,null,2)+'\n');
assert.equal(errors,0);
