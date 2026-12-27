// Invented barrel and order couplings. The controller never reads a stud bit
// during operation. The only paths to the two outputs are contact pairs.
import {run} from './contact.mjs'
import {make,unit,rad,polar,digits} from './machine.mjs'
export const step=18*rad, stroke=28*rad
export const rowsFor=b=>{
  const [u,t]=digits(b,2)
  return [...Array(u).fill('add'),'shift',...Array(t).fill('add')]
}
function strip(r1,r2,a,w){
  const n=Math.ceil((r2-r1)/w)
  return Array.from({length:n+1},(_,i)=>[r1+(r2-r1)*i/n,a,w])
}
export function barrel(rows,row=0){
  if(!rows.length||rows.length>20)throw RangeError('Barrel holds 20 rows')
  const q={fixed:0,turn:step*row,read:0,rise:0,drive:0,return:0}
  const job={q,shapes:[],links:[],floor:{},stages:[],plates:[],limit:1.55,fall:.6}
  const part=(id,x,z,h,pins,paint,spin='fixed',slide='fixed',body=id)=>
    job.shapes.push({id,x,y:0,z,h,pins,paint,spin,slide,body})-1
  const link=(a,b)=>job.links.push([a,b])
  part('foot',0,-8,6,[[0,0,71]],'iron','fixed','fixed','stand')
  part('bed',0,-8,6,strip(55,112,0,13),'iron','fixed','fixed','stand')
  for(const [x,r,h] of [[0,6,84],[86,2,85],[110,2,94]]){
    part('axle '+x,x,-2,h,[[0,0,r]],'steel','fixed','fixed','stand')
    part('boss '+x,x,h-3,3,[[0,0,r+1.6]],'pale','fixed','fixed','stand')
  }
  part('barrel',0,1,55,[[0,0,52,6.2]],'iron','turn','read','barrel')
  for(const [lane,key] of ['add','shift'].entries()){
    const z=lane*54,k=key+'Turn',lift=key+'Lift',swing=key+'Swing'
    q[k]=q[lift]=q[swing]=job.floor[lift]=0
    const cam=-8*rad
    part(key+' drum',0,z,4,[[0,0,68,6.2]],'brass','turn','read','barrel')
    part(key+' edge',0,z+4,1,[[0,0,56,52]],'pale','turn','read','barrel')
    const lever=(id,x,pins,paint='steel')=>part(key+id,x,z+12,3,pins,paint,swing,'rise',key+' lever')
    lever(' bush',86,[[0,0,5,2.1]],'brass')
    const follower=lever(' roller',86,[[23,Math.PI,2.5]],'pale')
    lever(' first arm',86,strip(4,22,Math.PI,1.3))
    const pad=lever(' nose',86,[[19,.415,2.1]],'pale')
    lever(' second arm',86,strip(4,18,.415,1.3))
    const tail=lever(' heel',86,[[14,-Math.PI/2,2]])
    lever(' tail',86,strip(4,13,-Math.PI/2,1.3))
    const home=-Math.PI/2-2*Math.asin(2/14)-.56
    const reset=part(key+' reset',86,z+12,3,[[14,home,2]],'iron','return','rise',key+' return')
    part(key+' return yoke',86,z+10,2,strip(4,14,home,1.3),'iron','return','rise',key+' return')
    part(key+' return hub',86,z+10,2,[[0,0,5,2.1]],'iron','return','rise',key+' return')
    link(reset,tail)
    rows.forEach((op,i)=>{
      if(op===key)link(part(key+' stud '+i,0,z+4,6,[[63,cam-i*step,2.5]],lane?'blue':'red','turn','read','barrel'),follower)
    })
    const shoe=part(key+' sliding clutch',110,z+15,4,[[0,0,7,2.2]],'lacquer',k,lift,key+' clutch')
    link(pad,shoe)
    part(key+' clutch arm',110,z+16,3,strip(6,17,Math.PI/2,1.5),'lacquer',k,lift,key+' clutch')
    const dog=part(key+' key',110,z+19,4,[[17,Math.PI/2,2.5]],'blue',k,lift,key+' clutch')
    const fork=[-1,1].map(s=>[17,Math.PI/2+s*2*Math.asin(2.5/17),2.5])
    const forkId=part(key+' fork',110,z+26,4,fork,'brass','drive','fixed',key+' fork')
    part(key+' cap',110,z+30,2,[[0,0,20,2.2]],'brass','drive','fixed',key+' fork')
    link(forkId,dog)
  }
  const free=['addTurn','shiftTurn','addLift','shiftLift','addSwing','shiftSwing']
  function stage(name,n,by){job.stages.push({name,n,by,free})}
  stage('Present studs',10,{read:5})
  stage('Read row',24,{turn:12*rad})
  stage('Withdraw drum',10,{read:-5})
  stage('Couple',12,{rise:6})
  stage('Work',15,{drive:stroke})
  stage('Return',15,{drive:-stroke})
  stage('Release',12,{rise:-6})
  stage('Reset levers',12,{return:.56})
  stage('Withdraw comb',12,{return:-.56})
  stage('Index',12,{turn:6*rad})
  return job
}
// A short selector bank. The output of the shift clutch lifts the complete
// input bank one pitch through an ideal rack. Input pins push free coaxial
// receiver pins only at matching heights. The source setting is reused.
function selector(setting,level,swing,width){
  const q={fixed:0},job={q,floor:{},plates:[],shapes:[],links:[],stages:[],limit:1.55,fall:.6}
  const push=(id,z,a)=>job.shapes.push({id,spin:id,slide:'fixed',x:0,y:0,z,h:3,pins:[[12,a,1.5]]})-1
  const by={},free=[],drivers=[]
  for(let i=0;i<width;i++){
    q['in'+i]=0
    drivers.push(push('in'+i,i*10+level,-2*Math.asin(1.5/12)))
    by['in'+i]=setting[i]*unit*swing/stroke
  }
  for(let i=0;i<width;i++){
    const k='out'+i
    q[k]=0;free.push(k)
    const p=push(k,i*10,0)
    for(const d of drivers)job.links.push([d,p])
  }
  job.stages.push({name:'Read source',by,free,n:64})
  return run(job).q
}
export function execute(source,rows,{sample,width=5,damage=''}={}){
  const setting=digits(source,width)
  let register=make(0,0,{width}).q,level=0
  const log=[]
  for(let i=0;i<rows.length;i++){
    const controller=barrel(rows,i),begin=register
    let command,tail
    const traces=[]
    run(controller,{sample:(q,name,t)=>{
      if(name==='Work')command={...q}
      if(sample)traces.push({q:{...q},name,t})
      tail=q.turn
    }})
    const bank=selector(setting,level,command.addTurn,width)
    const cycle=make(0,0,{width,initial:register,damage})
    const input=cycle.stages[0]
    for(let n=0;n<width;n++)input.by['F'+n]=bank['out'+n]
    input.n=Math.max(1,Math.ceil(Math.max(...Object.values(input.by))*88))
    const last=cycle.stages.reduce((n,s)=>n+s.n,0)
    const result=run(cycle,{sample:sample?(q,name,t)=>{
      if(t%3===0||t===last)sample({...q,...command},name,(i+.38+.42*t/last)/rows.length,i)
    }:undefined})
    register=result.q
    if(sample){
      for(const frame of traces){
        const {q,name,t}=frame
        const progress=t<71?.38*t/71:.8+.2*(t-71)/63
        sample({...(t<71?begin:register),...q},name,(i+progress)/rows.length,i)
      }
    }
    level+=command.shiftTurn*10/stroke
    log.push({add:command.addTurn,shift:command.shiftTurn,level,tail})
  }
  return {q:register,log}
}
