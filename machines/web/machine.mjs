// All geometry is our own after Allan Bromley's explanation, not measured.
// One vertical coordinate and one angle per part. Slugs turn with their guides.
// Names here serve construction, inspection and drawing. The solver uses indices.
export const rad=Math.PI/180, unit=36*rad, pitch=73.025, R=50.8, tooth=1.94
export const bearing=-40*rad, polar=(r,a)=>[r*Math.cos(a),r*Math.sin(a)]
export const F=[0,0], C=polar(2*R,bearing), E=polar(90,18*rad), W=[75,-12]
export const pad=[82,3], shelf=[C[0]+43,C[1]], tip=[C[0]-7,C[1]+13]
export const pins=(n,r,w,a=0,count=n)=>Array.from({length:count},(_,i)=>[r,a+i*2*Math.PI/n,w])
export const here=(r)=>[[0,0,r]]
export const read=(q,n,key='F')=>Array.from({length:n},(_,i)=>
  (Math.round(q[key+i]/unit)%10+10)%10).reverse().join('')
export const digits=(value,n)=>String(value).padStart(n,'0').split('').reverse().map(Number)
export function make(a,b,{width=5,damage='',fine=1,initial={},adapter=null,locks=true}={}) {
  const size=width+1, left=digits(a,size), right=digits(b,size)
  const q={fixed:0,E:0,C:0,H:0,back:0,L:0}, floor={}, shapes=[],links=[],stages=[]
  const job={q,floor,shapes,links,stages,limit:1.55,fall:0.65/fine,size}
  const link=(x,y)=>{if(x!=null&&y!=null)links.push([x,y])}
  const part=(id,[x,y],z,h,pins,spin='fixed',slide='fixed')=>
    shapes.push({id,x,y,z,h,pins,spin,slide})-1
  const lift=[],rot=[],driven=[],wheels=[]
  const stage=(name,n,by={},free=[])=>stages.push({name,n:Math.ceil(n*fine),by,free})
  const lock=(name,spin,origin,z,r,w,base,spacing,target,keys=['K','L'])=>{
    // Two jaws enter gaps from above. Reduce their separation symmetrically
    // until they straddle a pin, then retreat. Axial entry can jam.
    const delta=2*Math.asin((w+1.12)/(2*r)), open=spacing/2
    for(const dir of [-1,1]) {
      const k=keys[0]+(dir>0?'+':'-')
      q[k]=0
      link(part(name+dir,origin,z+6.5,2,[[r,base+dir*open,1.12]],k,keys[1]),target)
    }
    return open-delta
  }
  let gap
  for(let i=0;i<size;i++) {
    const z=i*pitch,f='F'+i,w='W'+i,s='s'+i,e='e'+i,c='c'+i
    q[f]=left[i]*unit
    q[w]=q[s]=q[e]=q[c]=0
    floor[w]=floor[s]=floor[c]=0
    lift.push(w,s,c);rot.push(e);driven.push(f)
    const wheel=part(f,F,z+24,6,pins(40,R,tooth,bearing),f)
    wheels.push(wheel)
    gap=lock('lock'+i,f,F,z+24,R,tooth,bearing+Math.PI,9*rad,wheel)
    const sector=part('sector'+i,C,z+14,6,pins(40,R,tooth,bearing+Math.PI-13.5*rad,9),'C',c)
    link(sector,wheel)
    const sole=part('shoe'+i,C,z+14,6,here(25),'C',c)
    const toe=part('shelf'+i,shelf,z+20.25,1.75,[[23,Math.PI/2,3]],'H')
    link(toe,sole)
    const armOff=damage==='arm'&&i===0
    const arm=armOff?null:part('arm'+i,F,z+42,4,[[60,unit,4,2.4]],f)
    const slug=armOff||(damage==='slug'&&i===2)?null:part('slug'+i,F,z+32,14,[[60,unit,2.25]],f,s)
    const feeler=part('feeler'+i,E,z+42,4,[[31,198*rad,2.5]],e,'E')
    link(arm,feeler)
    const lug=damage==='lug'&&i===0?null:part('lug'+i,E,z+30,4,[[25,-65*rad,3.8]],e,'E')
    const seat=part('seat'+i,pad,z+34,4,here(3.8),'fixed',w)
    link(lug,seat)
    const catchPin=part('heel'+i,E,z+16,3,[[15,0,2]],e,'E')
    const cam=part('reset'+i,E,z+16,3,[[15,-2*Math.asin(2/15)-50*rad,2]],'back','E')
    link(cam,catchPin)
    const lower=part('wire foot'+i,[60,0],z+46,3,here(2.2),'fixed',w)
    link(slug,lower)
    if(i) {
      const prev='W'+(i-1)
      const finger=part('rear finger'+i,[60,0],z-12,44,here(2.2),'fixed',prev)
      const front=part('front finger'+i,tip,z-12,26,here(2.6),'fixed',prev)
      link(finger,slug);link(front,sole)
    }
  }
  // Guides have no sideways freedom. The bore fit holds for the whole stroke.
  job.plates=Array.from({length:size},(_,i)=>({z:i*pitch,h:12.7,
    holes:[[...F,10],[...C,9],[...E,9],[...W,4],[60,0,3.4],[...tip,4]]}))
  Object.assign(q,initial)
  const stroke=Object.fromEntries(driven.map((k,i)=>[k,right[i]*unit]))
  const clamp=(title,extra=[])=>{
    if(!locks) return
    const free=[...driven,...rot,...lift,...extra]
    stage(title+' · enter',6,{L:-3},free)
    stage(title+' · centre',3,{'K-':gap,'K+':-gap},free)
    stage(title+' · open',3,{'K-':-gap,'K+':gap},free)
    stage(title+' · clear',6,{L:3},free)
  }
  if(adapter) adapter({job,stage,part,link,driven,rot,lift,wheels,lock,clamp,right,locks,fine})
  else {
    stage('Input',Math.max(1,...right)*48,stroke,rot)
    clamp('Lock input')
  }
  const loose=[...lift,...rot]
  stage('Lift E',20,{E:10},loose)
  const hold=damage!=='shelf', high=damage==='high'
  stage('Catch sectors',38,hold?{H:90*rad}:{},loose)
  stage('Lower E',22,high?{}:{E:-10},loose)
  stage('Turn C',48,{C:-unit},[...loose,...driven])
  clamp('Lock result')
  if(high) stage('Free wires',22,{E:-10},loose)
  stage('Withdraw shelves',38,hold?{H:-90*rad}:{},loose)
  stage('Drop sectors',18,{},loose)
  stage('Return C',48,{C:unit},loose)
  if(damage!=='reset') {
    stage('Reset warnings',30,{back:50*rad},loose)
    stage('Return comb',30,{back:-50*rad},loose)
  }
  return job
}
