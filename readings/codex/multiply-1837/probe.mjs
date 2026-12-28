import {model as t} from '../carriage-1836/common.mjs';
import {framed,input,random} from '../transfer-1837/common.mjs';
import {build as tower} from '../../../machines/carriage-1836/machine.mjs';
import {build as transfer,prepare} from '../../../machines/transfer-1837/machine.mjs';
import {connection} from '../../../machines/transfer-1837/mesh.mjs';
import {pieces,place} from '../../../machines/transfer-1837/pieces.mjs';
import {placement,pair,solids} from '../../../machines/multiply-1837/contact.mjs';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const w=framed(),p=placement(t,w);
// A free train driven from the carriage. Use the original stand-alone
// strokes to ask which blades can return motion and at what height.
const mesh=pair(t,w,p), touch=solids(t,w,p),{links}=prepare(w);
const out={placement:p,play:[mesh.minPlay,mesh.maxPlay],reversals:mesh.reversals,
    tests:0,back:{},maxError:0,cases:[],registration:[],turns:{}};
let closest=Infinity;
for(let i=0;i<mesh.low.length-1;i++){
  const s=i*mesh.step;
  const a=mesh.low[i],b=mesh.high[i];
  for(const [x,side] of [[a,1],[b,-1]]){
    assert(!touch(s,x+side*1e-6)&&touch(s,x-side*1e-6));
    out.tests+=2;
  }
  const [l,h]=mesh.exact(s+mesh.step/2);
  out.maxError=Math.max(out.maxError,Math.abs((a+mesh.low[i+1])/2-l),Math.abs((b+mesh.high[i+1])/2-h));
}
for(const [distance,bearing] of [[3.75,101],[3.79,101],[3.79,101.06],[3.81,101],[3.88,101],[3.90,101],[4,101]]){
  try{
    const g=pair(t,w,placement(t,w,distance,-5.774,bearing));
    out.registration.push([distance,bearing,g.minPlay??'no reach',g.maxPlay??null,g.reversals??null]);
  }catch(e){out.registration.push([distance,bearing,e.message]);}
}
const upper=w.L.pegs.z[1],lower=w.L.pegs.entry;
assert(upper<lower);
const free=(a,b)=>Math.max(a[0]-b[1],b[0]-a[1]);
for(const id of ['J','G'])for(const a of w.A){
  closest=Math.min(closest,free(a.z,w.selectors[id].z));
}
assert(closest>0);
out.unselected={pegGap:lower-upper,selectorGap:closest};
const next=(key,a,b)=>{
  const {l,h}=connection(links[key],a,b);
  return b+(l>0?l:h<0?h:0);
};
const rnd=random(245);
for(let test=0;test<48;test++){
  const op=test%2?'-':'+';
  const zero=[0,0,0,0,0],one=[1,0,0,0,0];
  const a=test===0?[9,9,9,9,0]:test===1?[0,0,0,0,1]:zero.map(()=>rnd(10));
  const b=test<2?one:zero.map(()=>rnd(10));
  const m=tower(t,{start:zero.map(()=>rnd(10))});
  const idle=zero.map(()=>({l:0,j:0,g:0,s:0,before:0}));
  for(const [stage,gen] of [['clear',m.clear(op)],['enter',m.enter(a)],[op,op==='+'?m.add(b):m.takeAway(b)],['give off',m.giveOff(op)]]){
    for(const frame of gen){
      for(const [i,v] of frame.storeys.entries()){
        const q=idle[i],s=v.S[0],change=s-q.before;
        if(!change)continue;
        q.before=s;
        const key=stage+' / '+frame.stage;
        const tally=out.back[key]??={s:0,l:0,j:0,g:0,step:0};
        tally.s++;tally.step=Math.max(tally.step,Math.abs(change));
        const l=mesh.L(s,q.l);
        if(l!==q.l){
          const j=next('LJ',l,q.j), r=next('LS',l,q.s),g=next('SG',r,q.g);
          tally.l++;tally.j+=+(j!==q.j);tally.g+=+(g!==q.g);
          Object.assign(q,{l,j,g,s:r});
        }
      }
    }
    if(test<2)out.cases.push([stage,m.read()]);
  }
}
// Through the original moving train. A one-place descent tests J
// giving at each source level and traces which S would be driven.
for(const up of [-1,0]){
  const m=transfer(w,{start:input(up?4730:473),step:.15});
  const S=Array(5).fill(0);
  for(const q of m.move(1,2,{up}))for(const [i,v] of q.storeys.entries())
    S[i]=mesh.S(v.L,S[i]);
  out.turns[up]={S,L:m.pose().storeys.map(v=>v.L),received:m.read(2)};
}
writeFileSync(new URL('probe.json',import.meta.url),JSON.stringify(out,null,2)+'\n');
console.log(out.tests,'polygon checks, no missing wall',out.cases);
