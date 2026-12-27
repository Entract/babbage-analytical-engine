import assert from 'node:assert/strict'
import {barrel,execute,rowsFor,stroke,step} from '../../machines/web/barrel.mjs'
import {read} from '../../machines/web/machine.mjs'
import {audit,connected} from './all-pairs.mjs'
let seed=270203
const pick=n=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*n)
function check(n,rows,expected){
  const res=execute(n,rows)
  assert.equal(+read(res.q,6),expected)
  for(const [i,v] of res.log.entries()){
    assert.ok(Math.abs(v.tail-step*(i+1))<1e-8)
    for(const key of ['add','shift'])assert.ok(Math.abs(v[key]-(rows[i]===key?stroke:0))<1e-8)
  }
  return read(res.q,6)
}
for(const [rows,n] of [[['add',null,'add'],24],[rowsFor(34),408],[rowsFor(34).map(x=>x==='shift'?null:x),84],[rowsFor(34).map((x,i)=>i===1?null:x),396]]){
  console.log(rows.join(','),check(12,rows,n))
}
const layout=rowsFor(99)
for(let i=0;i<layout.length;i++){
  const j=barrel(layout,i)
  connected(j.shapes)
  assert.equal(audit(j).overlaps,0)
}
console.log('All 19 rows, 135 frames each, connected and clear')
for(let i=0;i<100;i++){
  const n=pick(33333)
  check(n,['add'],n);check(n,['add','add','add'],3*n)
}
console.log('100 single and 100 triple orders passed')
for(let i=0;i<100;i++){
  const a=pick(1000),b=pick(100)
  check(a,rowsFor(b),a*b)
}
for(const [a,b] of [[999,99],[0,0],[1,90],[999,0],[0,99]])check(a,rowsFor(b),a*b)
console.log('100 random and 5 boundary products passed')
