import {model} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {makeTable} from '../../../machines/table-1837/table.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const original=framed();
const operations=JSON.parse(fs.readFileSync(new URL('../programs/L-001.json',import.meta.url),'utf8').replace(/^\uFEFF/,'')).tables[0].rows.slice(0,2);
assert.deepEqual(operations,['7=5*1','1=5*3']);
function pair(count,b,a,c,{breakAfter=false,noCarry=false,levels=5}={}){
  const v={1:a,3:c,5:b},trace=[];
  let table;
  for(const [index,formula] of operations.entries()){
    const [,to,x,y]=/^(\d+)=(\d+)\*(\d+)$/.exec(formula);
    if(!index){
      table=makeTable(model,original,v[x],{count,levels,noCarry});
      v[x]=0; // the store is bookkeeping, separate from the mill
    }
    const before={...v};
    assert.deepEqual(table.source().map(Number),[0,0,0]);
    const output=table.multiply(v[y]);
    v[y]=0;v[to]=Number(output.result);
    trace.push({before,formula,...output,after:{...v}});
    if(!index&&breakAfter)table.destroy();
  }
  assert.equal(v[5],0);
  assert.equal(v[7],b*a);
  assert.equal(v[1],breakAfter?0:noCarry?464:b*c);
  return {history:table.history,trace};
}
const trials={two:pair(2,237,1,2),destroyed:pair(2,237,1,2,{breakAfter:true}),
  severed:pair(2,237,1,2,{noCarry:true}),full:pair(9,237,12,903,{levels:6})};
assert.equal(trials.severed.history[1].multiple,'00474');
assert.equal(trials.severed.history[1].table[1],'00464');
const seed=18370804,r=random(seed);
const checks={seed,tables:0,turns:0,products:0,digits:0,selections:Array(10).fill(0)};
for(const x of [0,1,237,473,9999,10001,90909,99999,...Array.from({length:16},()=>r(100000))]){
  const levels=8;
  const table=makeTable(model,original,x,{levels});
  checks.tables++;
  for(const [i,h] of table.history.entries()){
    const j=i+1;
    assert.equal(h.top,0);
    assert.equal(Number(h.multiple),j*x);
    for(const [k,v] of h.table.entries())assert.equal(Number(v),Math.min(k+1,j)*x);
    assert.deepEqual(h.rows.map(Number),[i%2?x:0,i%2||j===9?0:x]);
    checks.turns++;
  }
  const retained=table.snapshot();
  for(const q of [0,1,9,23,222,903,999,r(1000),r(1000),r(1000)]){
    const {result,passes}=table.multiply(q);
    assert.equal(Number(result),x*q);
    for(const {place,selected,sum} of passes){
      assert.equal(selected,Math.trunc(q/10**place)%10);
      assert.equal(Number(sum),x*(q%10**(place+1)));
      checks.digits++;checks.selections[selected]++;
    }
    assert.deepEqual(table.snapshot(),retained);
    assert(table.unused().every(v=>Number(v)===0));
    assert.deepEqual(table.source().map(Number),[0,0,0]);
    checks.products++;
  }
}
assert(checks.selections.every(Boolean));
assert.throws(()=>makeTable(model,original,12345),RangeError);
const short=makeTable(model,original,237,{count:2});
assert.throws(()=>short.multiply(3),RangeError);
assert.throws(()=>short.multiply(100),RangeError);
if(process.argv.includes('--save'))fs.writeFileSync(new URL('results.json',import.meta.url),JSON.stringify({checks,trials},null,2)+'\n');
console.log(checks);
