// Our own pin teeth and divided A register. Layout from plan27.py, solution 3.
// Place the transfer train on a separate bench above the carry, with the
// receiving register keyed to F. No attempt to route the intervening shafts.
import {make,unit,rad,pins,pitch,tooth} from './machine.mjs'
const inch=25.4
export const train=[
  ['A',80,-8.479688430099166,3.870442955908051,0],
  ['G',28,-3.3947933670372996,5.688090390821944,.40098388952761965],
  ['S',40,0,5.5,.5],
  ['L',48,0,0,0],
  ['J',30,-3.754287648566164,1.0560891306246558,.0958620469186755]
].map(([key,n,x,y,p])=>({key,n,origin:[(x+8.479688430099166)*inch,(y-3.870442955908051)*inch],angle:p*2*Math.PI/n}))
function feed({job,stage,part,link,driven,rot,clamp,right,lock,locks}){
  const q=job.q, free=[...rot,...driven]
  Object.assign(q,{sweep:0,clear:0,disengage:0})
  const base=job.size*pitch, jaws=new Map()
  for(let i=0;i<job.size-1;i++){
    const z=base+i*pitch
    for(const g of train){q[g.key+i]=0;free.push(g.key+i)}
    q['A'+i]=right[i]*unit // the setting is the only use of this operand
    const gear=(index,level,dp=10,key=train[index].key)=>{
      const {n,origin,angle}=train[index]
      const r=n*inch/(2*dp)
      return part(key+i+' dp'+dp,origin,z+level,6,pins(n,r,tooth*10/dp,angle),key+i,index===4?'disengage':'fixed')
    }
    const dog=part('sweep'+i,[0,0],z+47,5,[[37,324*rad+2*Math.asin(2.5/37),2.5]],'sweep','clear')
    const pin=part('pickup'+i,[0,0],z+47,5,[[37,0,2.5]],'A'+i)
    link(dog,pin)
    const source=gear(0,14),G=gear(1,14),S=gear(2,14),bigS=gear(2,25,8)
    const bigL=gear(3,25,8),L=gear(3,36),J=gear(4,36),receiver=gear(0,36,10,'F')
    if(locks) for(const [idx,level,id] of [[1,14,G],[2,14,S],[3,36,L],[4,36,J]]) {
      const {key,n,origin,angle}=train[idx], k='centre'+key, h='raise'+key
      q[h]=0
      jaws.set(key,lock('fork'+key+i,key+i,origin,z+level,n*inch/20,tooth,
        angle+({G:7,S:0,L:0,J:-8}[key])*2*Math.PI/n,2*Math.PI/n,id,[k,h]))
    }
    link(source,G);link(G,S);link(bigS,bigL);link(L,J);link(J,receiver)
  }
  // Exactly the same shaft strokes for every input, including zero.
  stage('Sweep register',900,{sweep:-324*rad},free)
  for(const [key,gap] of jaws){
    const k='centre'+key,h='raise'+key
    stage('Lock '+key+' · enter',6,{[h]:-3},free)
    stage('Lock '+key+' · centre',4,{[k+'-']:gap,[k+'+']:-gap},free)
    stage('Lock '+key+' · open',4,{[k+'-']:-gap,[k+'+']:gap},free)
    stage('Lock '+key+' · clear',6,{[h]:3},free)
  }
  stage('Lift J',16,{disengage:8,clear:8},free)
  clamp('Lock input',free)
  stage('Return sweep',170,{sweep:324*rad},free)
  stage('Park sweep',16,{clear:-8},free)

}
export function addition(a,b,options={}){
  const job=make(a,b,{...options,adapter:feed})
  // With the jaws omitted the phases can be wrong for re-entry. Attempt the
  // same axial stroke anyway. A clash here must be reported.
  job.stages.push({name:'Re-engage J',n:16*(options.fine||1),by:{disengage:-8},free:[]})
  return job
}
