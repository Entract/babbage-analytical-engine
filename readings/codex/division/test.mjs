import {model} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {divide} from '../../../machines/division-1837/division.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const original=framed();
const run=(a,b,levels,opt={})=>divide(model,original,a,b,{trace:true,levels,...opt});
const seed=18380619,r=random(seed),save=process.argv.includes('--save');
const trials=[[10879,23,5],[0,9,5],[9,9,5],[99999,1,5],[10000,9999,5],
  [1,99999,5],[990099,99,6],[1234567890,98765,10],[9999999999,9999999999,10],[100,33,5],
  [1000000,1000,7],[99991,9999,5],[10,1000,5],[501,5,5],[99999,50000,5],[0,1,5]];
while(trials.length<1000){
  const i=trials.length,levels=i%10===0?6:5;
  const a=r(10**levels);
  const b=i%31===0?1:1+r(10**(levels-i%4)-1);
  trials.push([a,b,levels]);
}
const group=process.argv[2]||'examples';
const file=g=>new URL(g+'.json',import.meta.url);
const put=(g,v)=>{if(save)fs.writeFileSync(file(g),JSON.stringify(v,(_,x)=>typeof x==='number'?+x.toFixed(8):x,2)+'\n')};
const get=g=>JSON.parse(fs.readFileSync(file(g),'utf8'));
const empty=()=>({tested:0,one:0,larger:0,exact:0,zeros:0,subtractions:0,restores:0,changes:0,shifts:0});
function verify(a,b,n,out,stats){
  assert.equal(out.reason,'complete');
  const q=Math.floor(a/b),remainder=a%b;
  assert.equal(Number(out.quotient),q);
  assert.equal(Number(out.remainder),remainder);
  assert.equal(q*b+remainder,a);
  assert(remainder>=0&&remainder<b);
  let current=a,sub=0,register=0,scale='-',over=false;
  for(const e of out.events){
    const divisor=b*10**e.place;
    switch(e.action){
      case '-':
        assert.equal(scale,'-');assert(!over);
        sub++;current-=divisor;over=current<0;
        assert.equal(e.height>0,over);
        if(over)assert(e.height>.5);
        break;
      case 'change':
        assert.notEqual(scale,e.next);scale=e.next;
        assert.equal(Number(e.spare),0);
        break;
      case '+':
        assert.equal(scale,'+');assert(over);
        current+=divisor;
        assert(current>=0&&current<divisor);
        assert(e.height>.5);over=false;
        break;
      case 'register':
        assert.equal(e.digit,sub-1);
        assert.equal(e.digit,Math.floor(q/10**e.place)%10);
        if(!e.digit)stats.zeros++;
        sub=0;register++;
        break;
    }
    if(!['enter','align'].includes(e.action))assert.equal(Number(e.divisor),divisor);
    assert.equal(Number(e.carriage),(current+10**n)%10**n);
  }
  assert.equal(out.stats.restores,register);
  assert.equal(out.stats.changes,2*register-1);
  assert.equal(out.stats.shifts,2*(register-1));
  assert.equal(current,remainder);
  stats.tested++;
  if(b===1)stats.one++;
  if(b>a)stats.larger++;
  if(!remainder)stats.exact++;
  for(const [k,v] of Object.entries(out.stats))stats[k]+=v;
}
if(/^[0-3]$/.test(group)){
  const counts=empty();
  for(let i=Number(group);i<trials.length;i+=4){
    const [a,b,n]=trials[i];
    try{verify(a,b,n,run(a,b,n),counts)}
    catch(e){console.error({i,a,b,n});throw e}
    if(counts.tested%50===0)console.log(group,counts.tested);
  }
  put('part-'+group,{seed,group,counts});
  console.log(counts);
}else if(group==='total'){
  const counts=empty();
  for(let i=0;i<4;i++){
    const part=get('part-'+i);
    assert.equal(part.seed,seed);assert.equal(Number(part.group),i);assert.equal(part.counts.tested,250);
    for(const k of Object.keys(counts))counts[k]+=part.counts[k];
  }
  assert.equal(counts.tested,1000);
  put('total',{seed,counts});console.log(counts);
}else if(group==='examples'){
  const examples={};
  for(const [a,b] of [[10879,23],[100,33],[10000,9999],[14,9],[17,0],[0,0]]){
    const out=run(a,b,5);
    if(b)verify(a,b,5,out,empty());
    else{
      assert.equal(out.reason,'trial limit');assert.equal(out.stats.subtractions,12);
      assert(out.events.every(e=>Number(e.carriage)===a&&!e.height));
      assert.equal(out.quotient,null);assert.equal(out.remainder,null);
    }
    examples[a+'/'+b]=out;
  }
  const first=run(100,33,5,{damage:{noPause:true}});
  assert.equal(first.reason,'no return through zero');
  assert.equal(first.events.at(-1).carriage,'99000');
  const missed=run(100,33,5,{damage:{skipAt:0}});
  assert.equal(missed.reason,'no return through zero');
  assert.equal(missed.events.at(-1).carriage,'99901');
  const end=examples['100/33'].events.slice(-4);
  assert.deepEqual(end.slice(0,2).map(e=>[e.minus,e.plus]),[['99968','88857'],['00079','99968']]);
  const blind=run(100,33,5,{damage:{noWire:true}});
  assert.equal(blind.reason,'trial limit');
  assert.throws(()=>run(-1,1,5),RangeError);
  assert.throws(()=>run(1,100000,5),RangeError);
  assert.throws(()=>run(1,1,5,{limit:9}),RangeError);
  put('examples',{examples,first,missed,blind});
  console.log('Six examples and three damage trials passed');
}else throw RangeError('Choose examples, 0 to 3, or total');
