import assert from 'node:assert/strict'
import {addition} from '../../machines/web/transfer.mjs'
import {run,Jam} from '../../machines/web/contact.mjs'
import {unit,rad,read,digits} from '../../machines/web/machine.mjs'

const hard=[[99999,1],[99999,99999],[9999,1],[88888,11111],[88888,11112],[90909,9091]]
let seed=27028
const pick=()=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*100000)
const random=Array.from({length:160},()=>[pick(),pick()])
function sweep(cases,width,locks,fine=1){
  let good=0,maxLoss=0,maxTravel=0,stages=null,clashes={},maxFinal=0
  for(const [a,b] of cases){
    const job=addition(a,b,{width,locks,fine})
    if(stages) assert.deepEqual(job.stages,stages)
    stages=job.stages
    let before
    try {
      const result=run(job,{strict:width===1||fine>1,sample(q,name){
        if(name==='Lift E'&&!before)before={...q}
      }})
      maxTravel=Math.max(maxTravel,result.maxTravel)
      assert.equal(+read(result.q,width+1),a+b)
      for(let i=0;i<width;i++){
        const shaft=result.q['F'+i]/unit
        maxFinal=Math.max(maxFinal,Math.abs(shaft-Math.round(shaft))*36)
        if(locks){
          for(const [k,n] of [['G',28],['S',40],['L',48],['J',30]]){
            const u=result.q[k+i]*n/(2*Math.PI)
            assert.ok(Math.abs(u-Math.round(u))<1e-7)
          }
        }
      }
      good++
    } catch(e) {
      if(locks||!(e instanceof Jam)) {console.error({a,b,width,locks});throw e}
      const where=e.message.split(' [')[0]
      clashes[where]=(clashes[where]||0)+1
    }
    assert.ok(before)
    for(let i=0;i<width;i++){
      assert.ok(Math.abs(before['A'+i])<1e-8)
      const error=(before['F'+i]-job.q['F'+i]-digits(b,width)[i]*unit)/rad
      maxLoss=Math.max(maxLoss,Math.abs(error))
    }
  }
  console.log({width,locks,fine,count:cases.length,good,clashes,maxLoss,maxFinal,maxTravel})
  if(locks)assert.ok(maxLoss<1e-6&&maxFinal<1e-6&&good===cases.length)
  else assert.ok(maxLoss>.3)
}
const pairs=Array.from({length:100},(_,i)=>[Math.floor(i/10),i%10])
for(const locked of [true,false])sweep(pairs,1,locked)
for(const locked of [true,false])sweep(hard,5,locked)
sweep(hard,5,true,2)
sweep(random,5,true)
for(const id of ['pickup0','S0 dp8','J0 dp10']){
  const damaged=addition(9,1,{width:1})
  const g=damaged.shapes.find(s=>s.id===id)
  g.pins=g.pins.map(([r,a])=>[r,a,.001])
  // Make even the remaining central bosses unreachable.
  g.x+=500
  const result=run(damaged,{strict:true})
  assert.equal(+read(result.q,2),9)
  console.log('Removed',id,'9 plus 1 reads',read(result.q,2))
}
