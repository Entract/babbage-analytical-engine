import assert from 'node:assert/strict'
import {make,read,unit} from '../../machines/web/machine.mjs'
import {run,Jam} from '../../machines/web/contact.mjs'
import {audit} from './all-pairs.mjs'
function trial(width,loss,check=false){
  const job=make('9'.repeat(width),'1',{width})
  for(const g of job.shapes)if(g.id.startsWith('slug'))g.h-=loss
  try{
    const x=check?audit(job):{reading:read(run(job).q,width+1)}
    assert.equal(x.reading,'1'+'0'.repeat(width))
    if(check)console.log(width,loss,x)
    return true
  }catch(e){
    if(!(e instanceof Jam))throw e
    assert.match(e.message,/Catch sectors.*shelf/)
    return false
  }
}
for(const width of [5,40]){
  trial(width,0,true);trial(width,.001,true)
  let lo=0,hi=.55
  for(let i=0;i<18;i++){
    const m=(lo+hi)/2
    if(trial(width,m))lo=m
    else hi=m
  }
  console.log('width, pass, jam',width,lo,hi)
  assert.ok(lo<=2/(width-1)+1e-7&&hi>=2/(width-1))
  assert.ok(trial(width,width===5?.5:.05128,true))
  assert.ok(!trial(width,width===5?.501:.05129))
}
function change(a,what,expected){
  const j=make(a,1)
  const find=id=>j.shapes.find(g=>g.id===id)
  if(what==='short')find('slug2').h-=.1
  if(what==='advance')for(const s of ['arm2','slug2'])find(s).pins[0][1]+=unit
  if(what==='finger')find('rear finger3').z-=1000
  assert.equal(read(run(j).q,6),expected)
}
change(99999,'short','100000');change(99,'short','000100')
change(99999,'advance','099000');change(899,'advance','001900')
change(99999,'finger','090000');change(9999,'finger','000000')
console.log('Six secondary damage checks passed')
