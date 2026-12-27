// Our borrow and sign experiment. One carry train with a second engraving.
// No feedback from labels, parity, or a readout into any drive.
import {make,unit,pitch,pins,digits,read} from './machine.mjs'
import {barrel,step} from './barrel.mjs'
import {run} from './contact.mjs'

export const reverse='9876543210', program=[null,'add','shift']
export function display(q,width=5){
  const [sign,...wheels]=read(q,width+1)
  return sign+wheels.map(i=>reverse[i]).join('')
}
// Fit a sliding collar to the sign wheel. Its five studs have a common
// timed lift. A free pad directly keyed to the barrel can rise on a stud.
// The high drive finger misses a low pad, and sweeps a raised pad one row.
export function head(width,missing=false){
  const shapes=[],links=[],z=width*pitch,sign='F'+width
  function section(id,body,spin,slide,bottom,h,pins,paint){
    return shapes.push({id,body,spin,slide,x:0,y:0,z:z+bottom,h,pins,paint})-1
  }
  const ring=(r,bore)=>[[0,0,r,bore]]
  const arm=a=>Array.from({length:7},(_,i)=>[9.6+i*1.4,a,1.52])
  const front=-Math.PI/2,home=front-step
  section('sign sleeve','carry wheel '+sign,sign,'fixed',46,9,ring(7.7,5.7),'brass')
  section('stud collar','collar',sign,'probe',46,4,ring(21.3,7.9),'lacquer')
  if(!missing){
    const studs=section('odd studs','collar',sign,'probe',50,6,pins(5,18,3.1,front-unit),'red')
    links.push([studs,shapes.length])
  }
  section('reading pad','reader','turn','lift',56,3,[[18,home,3.8]],'pale')
  section('reader hub','reader','turn','lift',58,4,ring(10.3,5.8),'brass')
  section('reader arm','reader','turn','lift',59,3,arm(home),'brass')
  const key=section('reader key','reader','turn','lift',62,3,[[18,home,2.5]],'blue')
  const fork=front-2*Math.asin(2.5/18)
  const finger=section('index finger','fork','skip','fixed',68,3,[[18,fork,2.5]],'red')
  section('index arm','fork','skip','fixed',71,2,arm(fork),'steel')
  section('index hub','fork','skip','fixed',71,2,ring(10.5,7.7),'iron')
  links.push([finger,key])
  return {shapes,links}
}
export function subtraction(a,b,{width=5,missing=false,fine=1}={}){
  const left=digits(a,width)
  if([a,b].some(x=>!/^\d+$/.test(String(x))||String(x).length>width))throw RangeError('Outside the wheel bank')
  const job=make(0,b,{width,fine})
  for(const [i,d] of left.entries())job.q['F'+i]=Number(reverse[d])*unit
  const reader=head(width,missing), drum=barrel(program)
  const join=(part,offset)=>{
    const start=job.shapes.length
    job.shapes.push(...part.shapes.map(g=>({...g,x:g.x+offset})))
    for(const [i,j] of part.links)job.links.push([i+start,j+start])
  }
  // The barrel and reading pad share the same angle throughout. Assume an
  // ideal 1:1 shaft between the two stands. No discrete row address is set.
  job.coreCount=job.shapes.length
  join(reader,0);join(drum,240)
  Object.assign(job.q,drum.q,{skip:0,lift:0,probe:0})
  Object.assign(job.floor,drum.floor,{lift:0})
  const stage=(name,n,by,free=[])=>job.stages.push({name,n:n*fine,by,free})
  stage('First index',24,{turn:step})
  stage('Test sign',12,{probe:6},['lift'])
  stage('Second index',24,{skip:step},['lift','turn'])
  stage('Withdraw reader',12,{probe:-6},['lift'])
  stage('Return finger',24,{skip:-step})
  for(const s of drum.stages)stage(s.name,s.n,s.by,s.free)
  return job
}
export function subtract(a,b,opts={}){
  const job=subtraction(a,b,opts)
  let order
  const motion=run(job,{sample(q,name,t){
    if(name==='Work')order={add:q.addTurn,shift:q.shiftTurn}
    opts.sample?.(q,name,t)
  }})
  return {...motion,order,reading:display(motion.q,job.size-1)}
}
