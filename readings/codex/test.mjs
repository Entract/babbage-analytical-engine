// The only arithmetic oracle lives in the tests.
import assert from 'node:assert/strict'
import {make,unit,read} from '../../machines/web/machine.mjs'
import {run,Jam} from '../../machines/web/contact.mjs'
const mode=process.argv[2]||'all'
function* cases(n,span,seed=280196) {
  function pick() {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(span*seed/4294967296)}
  while(n--) yield [pick(),pick()]
}
const hard=[[99999,1],[99999,99999],[9999,1],[88888,11111],[88888,11112],[90909,9091]]
let max=0,steps=0
function check(a,b,width=5,fine=1,strict=false) {
  const job=make(a,b,{width,fine})
  try {
    const result=run(job,{strict})
    const {q,clock,maxTravel}=result
    max=Math.max(max,maxTravel);steps+=clock
    assert.equal(+read(q,width+1),a+b)
    for(const [k,v] of Object.entries(q)) {
      if(k.startsWith('F'))assert.ok(Math.abs(v/unit-Math.round(v/unit))<1e-7,k+' not on detent')
      else assert.ok(Math.abs(v)<1e-7,k+' not home '+v)
    }
    return result
  } catch(e) {console.error({a,b,width,fine});throw e}
}
function damage() {
  const trial=(a,b,damage,expected,initial)=>{
    try{
      const r=run(make(a,b,{damage,initial}),{strict:true})
      const got=+read(r.q,6)
      console.log(damage,a,b,got)
      assert.equal(got,expected)
      return r
    }catch(e){
      if(!(e instanceof Jam)||!(expected instanceof RegExp))throw e
      console.log(damage,a,b,e.message);assert.match(e.message,expected)
    }
  }
  trial(99999,1,'slug',99000);trial(99,1,'slug',100)
  for(const fault of ['arm','lug']){
    const r=trial(9,1,fault,0)
    assert.equal(Math.abs(r.peaks.e0)>0.1,fault==='lug')
    trial(99999,1,fault,99990);trial(8,1,fault,9)
  }
  trial(89,1,'high',/Turn C.*rear finger1.*slug1/);trial(88,1,'high',89)
  trial(99999,1,'shelf',99990);trial(12,3,'shelf',15)
  const r=trial(9,1,'reset',10)
  trial(0,0,'reset',20,r.q)
  const clean=check(9,1)
  assert.equal(+read(run(make(0,0,{initial:clean.q})).q,6),10)
}
const tests={
  pairs(){for(let a=0;a<100;a++)for(let b=0;b<100;b++) check(a,b,2);console.log('10000/10000')},
  random(){for(const [a,b] of cases(1000,100000))check(a,b);console.log('1000/1000')},
  hard(){
    for(const [a,b] of hard)console.log(a,b,read(check(a,b,5,1,true).q,6))
    const events=[]
    const job=make(99999,1)
    run(job,{strict:true,sample:(q,name,t)=>{
      if(name==='Turn C')events.push(Array.from({length:5},(_,i)=>[q['c'+(i+1)],q['F'+(i+1)],q['W'+i]]))
    }})
    for(const row of events) for(const [height,theta,wire] of row) {
      assert.equal(height,8);assert.equal(wire,0)
      const diff=(theta-row[0][1])/unit
      assert.ok(Math.abs(diff-Math.round(diff))<1e-7)
    }
    console.log(events.length,'synchronous frames')
    const stuck=make(99999,1)
    stuck.stages.find(s=>s.name==='Turn C').free=Object.keys(stuck.floor)
    assert.throws(()=>run(stuck),/sector1.*F1/)
    const leap=make(1,1);leap.stages[0].n=1
    assert.throws(()=>run(leap),Jam)
    const blind=make(99999,1)
    blind.plates[1].holes.pop()
    assert.throws(()=>run(blind),/front finger1.*plate/)
    console.log('pinned wheel, closed bore and oversized step rejected')
  },
  half(){
    for(const [a,b] of [...hard,...cases(100,100000)]){
      const x=check(a,b),y=check(a,b,5,2,true)
      for(const k in x.q)assert.ok(Math.abs(x.q[k]-y.q[k])<1e-7)
    }
    console.log('106/106 final states match')
  },
  damage,
  async second(){
    const {solve}=await import('./probe.mjs')
    let count=0,worst=0
    for(const [a,b] of [[99,1],[89,1],[99,99],[58,41],...cases(100,100)]){
      const job=make(a,b,{width:2})
      const first=check(a,b,2,1,true)
      const other=solve(JSON.parse(JSON.stringify(job)))
      for(const k in first.q)worst=Math.max(worst,Math.abs(first.q[k]-other[k]))
      assert.equal(read(other,3),read(first.q,3))
      count++
    }
    console.log(count,'matched, largest coordinate difference',worst)
    assert.ok(worst<1e-6)
  }
}
assert.ok(mode==='all'||mode in tests)
for(const name of Object.keys(tests)) if(mode==='all'||mode===name) {
  console.time(name);await tests[name]();console.timeEnd(name)
}
console.log({steps,max})
