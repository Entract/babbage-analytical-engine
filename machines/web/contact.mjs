// Contact integrator. Coordinates in mm and radians. Each solid is an extrusion
// of one or more circles. A pin is [orbital radius, initial angle, pin radius].
// No knowledge of the mechanism, strokes or reading of a shaft.
const tau=2*Math.PI, eps=1e-8
export class Jam extends Error {}
const modAngle=x=>x-tau*Math.round(x/tau)
function prepare(g) {
  const pins=g.pins.map(([r,a,w])=>({r,a,w,dx:r*Math.cos(a),dy:r*Math.sin(a),x:0,y:0}))
  return {...g,pins,reach:Math.max(...pins.map(p=>p.r+p.w)),last:NaN}
}
function place(g,q) {
  const t=q[g.spin]
  if(t===g.last) return
  const c=Math.cos(t),s=Math.sin(t)
  for(const p of g.pins) {
    p.x=g.x+p.dx*c-p.dy*s
    p.y=g.y+p.dx*s+p.dy*c
  }
  g.last=t
}
function touch(a,b,q) {
  place(a,q);place(b,q)
  for(const p of a.pins) {
    const dx=p.x-b.x,dy=p.y-b.y,d=b.reach+p.w
    if(dx*dx+dy*dy>=d*d) continue
    for(const t of b.pins) {
      const x=p.x-t.x,y=p.y-t.y,r=p.w+t.w-eps
      if(x*x+y*y<r*r) return [p,t]
    }
  }
}
function order(a,b,q) {
  const delta=a.z+q[a.slide]-b.z-q[b.slide]
  return delta<=-a.h+eps ? 1 : delta>=b.h-eps ? -1 : 0
}
// A point constrained to a circle may not enter the disk formed by expanding
// the other pin by its own radius. Move to the first boundary, never the far flank.
function displace(a,p,b,t,q,fail) {
  const x=p.x-b.x,y=p.y-b.y,d=Math.hypot(x,y),w=p.w+t.w
  const k=(d*d+t.r*t.r-w*w)/(2*d*t.r)
  if(!Number.isFinite(k)||k<=-1) fail('no angular exit')
  const s=modAngle(q[b.spin]+t.a-Math.atan2(y,x))
  if(Math.abs(s)<1e-10) fail('dead centre')
  q[b.spin]+=Math.sign(s)*Math.acos(Math.min(1,k))-s
}
export function run(job,{sample,strict=false}={}) {
  const q={...job.q}, prev={...q}, shapes=job.shapes.map(prepare)
  const links=job.links.map(([i,j])=>[shapes[i],shapes[j]])
  // Stationary-axis rods must fit through a bore anywhere their vertical
  // envelope crosses a plate, even between endpoints of a step.
  for(const g of shapes) if(g.spin==='fixed' && g.slide in job.floor) {
    for(const plate of job.plates) {
      if(g.z+job.floor[g.slide]>=plate.z+plate.h) continue
      g.plates??=[]
      if(!g.pins.every(p=>plate.holes.some(([x,y,r])=>
        Math.hypot(g.x+p.dx-x,g.y+p.dy-y)+p.w<=r))) g.plates.push(plate)
    }
  }
  const radius={}
  for(const g of shapes) radius[g.spin]=Math.max(radius[g.spin]||0,...g.pins.map(p=>p.r))
  const obstacles=shapes.filter(g=>g.plates?.length)
  const slides=Object.keys(job.floor), counts={}, peaks={...q}
  let clock=0, moves=0,maxTravel=0
  function audit() {
    for(const [a,b] of links) if(!order(a,b,q)&&touch(a,b,q))
      throw new Jam('interference at '+clock+' between '+a.id+' / '+b.id)
  }
  audit(); sample?.(q,'Ready',clock)
  for(const stage of job.stages) {
    const loose=new Set(stage.free), drives=Object.entries(stage.by)
    const active=new Set([...Object.keys(stage.by),...stage.free])
    const relevant=links.filter(([a,b])=>active.has(a.spin)||active.has(b.spin)||active.has(a.slide)||active.has(b.slide))
    Object.assign(prev,q)
    const start={...q}
    for(let i=1;i<=stage.n;i++) {
      clock++
      for(const k of active) prev[k]=q[k]
      for(const [k,d] of drives) q[k]=start[k]+i/stage.n*d
      for(const k of slides) if(loose.has(k)) q[k]=Math.max(job.floor[k],prev[k]-job.fall)
      let dirty=true, passes=0, last=''
      while(dirty) {
        dirty=false
        // Allow a change to propagate the length of any acyclic contact chain.
        if(++passes>Math.max(32,relevant.length+1)) throw new Jam(stage.name+': wedged at '+last)
        for(const [a,b] of relevant) {
          if(order(a,b,q)) continue
          const pair=touch(a,b,q)
          if(!pair) continue
          last=a.id+' / '+b.id
          const fail=why=>{throw new Jam(stage.name+' ['+i+']: '+last+' — '+why)}
          const before=order(a,b,prev)
          if(before) {
            const l=before>0?a:b, u=before>0?b:a
            if(!loose.has(u.slide)) fail('blocked lift')
            q[u.slide]=l.z+q[l.slide]+l.h-u.z
          } else {
            if(!loose.has(b.spin)) fail('blocked swing')
            displace(a,pair[0],b,pair[1],q,fail)
          }
          if(strict) counts[last]=(counts[last]||0)+1
          dirty=true; moves++
          for(const k of [b.spin,b.slide,a.slide]) {
            if(Math.abs(q[k]-prev[k])*(radius[k]||1)>job.limit) fail('excess travel')
          }
        }
      }
      for(const k of active) {
        const d=Math.abs(q[k]-prev[k])*(radius[k]||1)
        if(!Number.isFinite(d)||d>job.limit) throw new Jam(stage.name+': excessive step '+k+' '+d)
        maxTravel=Math.max(maxTravel,d)
        if(Math.abs(q[k])>Math.abs(peaks[k])) peaks[k]=q[k]
      }
      for(const g of obstacles) for(const plate of g.plates)
        if(g.z+Math.min(prev[g.slide],q[g.slide])<plate.z+plate.h &&
          g.z+g.h+Math.max(prev[g.slide],q[g.slide])>plate.z)
          throw new Jam(stage.name+': '+g.id+' / plate at '+plate.z)
      if(strict) audit()
      sample?.(q,stage.name,clock)
    }
  }
  audit()
  return {q,clock,moves,maxTravel,counts,peaks}
}
