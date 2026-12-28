import {model as t} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/multiply-1837/machine.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=framed();
function save(file,r){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n');
}
const registers=Number(process.argv[2]),levels=Math.max(6,registers);
assert([5,10].includes(registers));
const seed=18371227+registers,r=random(seed),size=10**registers;
const c=build(t,w,{levels,registers,record:false});
const result={registers,levels,seed,products:0,differences:0,negative:0,passes:0,idles:0,
              longest:0,largest:0,byWidth:{},failures:[]};
function check(a,b,count){
  const sub=count>0;
  let last,expected=0;
  try{
    for(const {summary:s} of sub?c.takeAway(a,b,count):c.multiply(a,b)){
      if(!s)continue;
      last=s;
      if(s.pass)result.passes++;
      if(s.order.op==='idle')result.idles++;
      const [x,y,z,u]=s.sets.map(Number);
      assert(!x||!y);
      if(s.pass)assert.equal(Number(s.sets[s.order.from-1]),0);
      for(let j=0;j<s.net.length;j++)assert.equal(s.net[j],s.L[j]+s.back[j]);
      if(sub){
        assert.equal(x+y,b);
        assert.equal(z+u,a);
        assert.equal(s.pass?z:u,0);
        if(s.pass)expected=a-(s.pass-1)*b;
      }else{
        assert.equal(z+u,0);
        const shift=s.pass?String(b).length-1-s.order.col-Number(s.order.down):String(b).length-1;
        assert.equal(x+y,a*10**shift);
        if(s.pass&&s.order.op!=='idle')expected+=a*10**(String(b).length-1-s.order.col);
      }
      assert.equal(Number(s.read),((expected%10**levels)+10**levels)%10**levels);
    }
    const value=sub?a-count*b:a*b;
    assert.equal(Number(last.read),((value%10**levels)+10**levels)%10**levels);
    assert.equal(last.sets.slice(0,2).map(Number).reduce((x,y)=>x+y),sub?b:a);
    result.longest=Math.max(result.longest,last.pass);
    if(sub){result.differences++;if(value<0)result.negative++;}
    else{
      result.products++;
      result.largest=Math.max(result.largest,value);
      const n=String(value).length;
      result.byWidth[n]=(result.byWidth[n]||0)+1;
    }
  }catch(e){
    const failure={a,b,count,last,message:e.message};
    if(result.failures.length<12)console.error(JSON.stringify(failure));
    result.failures.push(failure);
    if(result.failures.length===13)throw e;
  }
}
for(let i=1;i<=500;i++){
  const n=1+r(i%2?1:i%4?2:4),m=Math.min(registers+1,10)-n;
  const a=r(10**(i%5?m:1+r(m))),b=r(10**n);
  check(a,b,0);
  check(r(size),r(size),i%4?1:1+r(3));
  if(i%25===0)console.log(i,result.passes,result.failures.length);
}
save('random-'+registers+'.json',result);
console.log(JSON.stringify(result));
assert.equal(result.failures.length,0);
