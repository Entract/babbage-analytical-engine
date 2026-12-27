import assert from 'node:assert/strict'
import {subtract,subtraction} from '../../machines/web/subtract.mjs'
import {stroke,step} from '../../machines/web/barrel.mjs'
import {unit} from '../../machines/web/machine.mjs'
import {members} from '../../machines/web/members.mjs'
import {audit,connected} from './all-pairs.mjs'
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' expected '+y)
function check(a,b,width=5,opts={}){
  const res=subtract(a,b,{width,...opts})
  const d=a-b,negative=d<0,shift=negative&&!opts.missing
  const expected=Number(negative)+String(negative?10**width+d:d).padStart(width,'0')
  assert.equal(res.reading,expected,a+' - '+b)
  near(res.peaks.lift,shift?6:0)
  near(res.order.shift,shift?stroke:0)
  near(res.order.add,shift?0:stroke)
  near(res.q.turn,(shift?3:2)*step)
  return res
}
for(const missing of [false,true])for(const [a,b] of [[3,5],[0,1],[5,3],[0,0],[99999,0],[90009,90010]]){
  const r=check(a,b,5,{missing})
  const job=subtraction(a,b,{missing})
  const list=[...members({...job,shapes:job.shapes.slice(0,job.coreCount)}),...job.shapes.slice(job.coreCount)]
  connected(list)
  const proof=audit(job,list)
  assert.equal(proof.overlaps,0)
  console.log(a,b,missing?'pins out':'intact',r.reading,r.peaks.lift,'mm',r.order.add?'Add':'Shift',proof.members,proof.frames)
}
const timing=[]
let previous
const long=check(100000,1,6,{sample(q,name,t){
  if(name==='Turn C'){
    for(let i=1;i<=5;i++){
      const delta=q['F'+i]-previous['F'+i]
      if(delta>1e-8){
        timing[i]??={first:t,n:0,turn:0}
        timing[i].n++;timing[i].turn+=delta
      }
    }
  }
  previous={...q}
}})
assert.equal(timing.length,6)
for(let i=1;i<=5;i++){
  assert.equal(timing[i].first,timing[1].first)
  assert.equal(timing[i].n,timing[1].n)
  near(long.q['F'+i]-long.q['F'+1]-(i===5?-unit:0),0)
}
console.log('100000 - 1',long.reading,'five receivers start at sample',timing[1].first,'move for',timing[1].n,'steps')
if(process.argv[2]==='quick')process.exit(0)
let seed=270207,neg=0
const pick=()=>Math.floor((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*100000)
for(let a=0;a<100;a++)for(let b=0;b<100;b++)check(a,b,2)
console.log('10000 two-place pairs passed (5050 nonnegative, 4950 negative)')
for(let i=0;i<1000;i++){
  const a=pick(),b=pick()
  check(a,b);if(a<b)neg++
  if(i<100)check(a,b,5,{fine:2})
}
console.log('1000 five-place pairs passed including',neg,'negative. First 100 repeated at half step.')
