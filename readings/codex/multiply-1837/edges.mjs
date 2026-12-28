import {model as t} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/multiply-1837/machine.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=framed();
function save(file,r){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n');
}
import {pair,placement} from '../../../machines/multiply-1837/contact.mjs';
const result={};
for(const [d,back] of [[3.79,101.06],[3.81,101],[3.88,101]]){
  const c=build(t,w,{distance:d,back,levels:8,record:false});
  const m=pair(t,w,c.placement);
  const runs=[];
  for(const [a,b] of [[473,23],[9,90009],[99999,9],[7,10000],[21,1009],[9,99999],[0,9],[1,10101],[0,0],[999,909]]){
    let last,message,idles=0;
    try{
      for(const {summary:s} of c.multiply(a,b)){
        last=s;
        idles+=Number(s.order.op==='idle');
      }
    }catch(e){message=e.message;}
    runs.push({a,b,last:last?.pass,idles,read:last?.read,message});
    if(d===3.81){
      assert(!message,message);
      assert.equal(Number(last.read),a*b);
    }
  }
  // S angle at each L, then L at each S. Sample the full S period in
  // both directions. The S value uses that particular measured tooth.
  const ranges=[];
  for(const [lead,X] of [['S',360],['L',360*32/28]]){
    let low=Infinity,high=0;
    function atWall(l,side){
      let a=-365,b=5;
      for(let k=0;k<40;k++){
        const x=(a+b)/2;
        if(m.L(x,side)>l)a=x;else b=x;
      }
      return (a+b)/2;
    }
    for(let i=0;i<23040;i++){
      const a=i/23040*X;
      const span=lead==='S'?m.L(a,1e5)-m.L(a,-1e5):
        atWall(a,1e5)-atWall(a,-1e5);
      low=Math.min(span,low);high=Math.max(span,high);
    }
    ranges.push({free:lead==='S'?'L':'S',low,high});
  }
  result[d]={back,runs,ranges};
  console.log(d,ranges,runs.filter(x=>x.message||Number(x.read)!==x.a*x.b));
}
// Repeat every room trial with half the driving increments and twice
// the contact samples. Compare every pass, including the idle one.
const tests=JSON.parse(fs.readFileSync(new URL('room.json',import.meta.url))).tests;
const c=build(t,w,{levels:8,record:false,step:.075,dz:.01,samples:1440});
result.finer=[];
for(const {a,b,count,passes} of tests){
  const trace=[];
  for(const {summary:s} of count?c.takeAway(a,b,count):c.multiply(a,b)){
    const ref=passes[s.pass];
    for(const k of ['read','sets','carried'])assert.deepEqual(s[k],ref[k]);
    trace.push(s.read);
  }
  assert.equal(trace.length,passes.length);
  result.finer.push({a,b,count,trace});
}
save('edges.json',result);
