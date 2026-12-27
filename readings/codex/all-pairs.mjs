// Independent of the push list. Each rigid member is a union of cylinders
// (fourth pin field = concentric bore) or a rectangular perforated plate.
import assert from 'node:assert/strict'
import {run} from '../../machines/web/contact.mjs'
import {addition} from '../../machines/web/transfer.mjs'
import {make,read} from '../../machines/web/machine.mjs'
import {pathToFileURL} from 'node:url'
const eps=1e-6
function disks(g,q){
  const turn=q[g.spin]
  if(turn===g.last)return
  g.last=turn
  for(const p of g.disks){
    p.x=g.x+p.r*Math.cos(p.a+turn);p.y=g.y+p.r*Math.sin(p.a+turn)
  }
}
function collide(a,b) {
  if(a.box){
    if(b.box)return a.box[0]<b.box[2]&&b.box[0]<a.box[2]&&a.box[1]<b.box[3]&&b.box[1]<a.box[3]
    const [l,d,r,u]=a.box
    for(const p of b.disks){
      const x=Math.max(l-p.x,0,p.x-r),y=Math.max(d-p.y,0,p.y-u)
      if(x*x+y*y<(p.w-eps)**2&&!a.holes.some(([x,y,r])=>Math.hypot(p.x-x,p.y-y)+p.w<=r+eps))return true
    }
    return false
  }
  if(b.box)return collide(b,a)
  for(const p of a.disks){
    const dx=p.x-b.x,dy=p.y-b.y
    if(dx*dx+dy*dy>=(b.reach+p.w)**2)continue
    for(const t of b.disks){
      const d=(p.x-t.x)**2+(p.y-t.y)**2
      if(d>=(p.w+t.w-eps)**2)continue
      if((p.hole&&Math.sqrt(d)+t.w<=p.hole+eps)||(t.hole&&Math.sqrt(d)+p.w<=t.hole+eps))continue
      return true
    }
  }
  return false
}
// A collision-free assembly can still have disconnected members. Verify the
// union of each moving part, including each tooth, at its reference pose.
export function connected(list){
  const groups=new Map()
  for(const g of list){
    if(g.box)continue
    if(!groups.has(g.body))groups.set(g.body,[])
    for(const [d,a,r,h=0] of g.pins)groups.get(g.body).push({x:g.x+d*Math.cos(a),y:g.y+d*Math.sin(a),z:g.z,top:g.z+g.h,r,h,id:g.id})
  }
  for(const [id,p] of groups){
    const stack=[p.pop()]
    while(stack.length){
      const a=stack.pop()
      for(let k=p.length-1;k>=0;k--){
        const b=p[k]
        if(a.top<b.z-eps||b.top<a.z-eps)continue
        const d=Math.hypot(a.x-b.x,a.y-b.y)
        if(d<=a.r+b.r+eps&&d+a.r>=b.h-eps&&d+b.r>=a.h-eps)stack.push(...p.splice(k,1))
      }
    }
    if(p.length)throw Error('Disconnected '+id+' at '+p[0].id)
  }
}
export function audit(job,solids=job.shapes,{verbose=false}={}) {
  const members=solids.map((g,i)=>({...g,i,body:g.body??g.id,last:null,
    disks:(g.pins||[]).map(([r,a,w,hole])=>({r,a,w,hole})),
    reach:g.box?Infinity:Math.max(...g.pins.map(([r,a,w])=>r+w))}))
  const arms=members.filter(g=>/^arm\d+$/.test(g.id)).map(g=>[g,members.find(h=>h.id==='slug'+g.id.slice(3))]).filter(p=>p[1])
  const bad=new Map()
  let frames=0,minGuide=Infinity
  const result=run(job,{sample(q,name,t){
    frames++
    for(const a of members){
      a.lo=a.z+q[a.slide];a.hi=a.lo+a.h
      if(!Number.isFinite(a.lo+q[a.spin]))throw Error('missing pose '+a.id)
      disks(a,q)
    }
    members.sort((a,b)=>a.lo-b.lo)
    for(const [a,b] of arms){
      const overlap=Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)
      minGuide=Math.min(minGuide,overlap)
      assert.ok(overlap>eps&&a.disks[0].hole>=b.disks[0].w&&
        Math.hypot(a.disks[0].x-b.disks[0].x,a.disks[0].y-b.disks[0].y)+b.disks[0].w<=a.disks[0].hole+eps,'lost guide '+b.id)
    }
    for(let i=0;i<members.length;i++){
      const a=members[i]
      for(let j=i+1;j<members.length;j++){
        const b=members[j]
        if(b.lo>=a.hi-eps)break
        if(a.body===b.body){
          if(a.spin!==b.spin||a.slide!==b.slide)throw Error('non-rigid union '+a.body)
          continue
        }
        if((a.x-b.x)**2+(a.y-b.y)**2>=(a.reach+b.reach)**2)continue
        if(collide(a,b)){
          const id=[a.id,b.id].sort().join(' / ')
          if(!bad.has(id))bad.set(id,name+' at '+t)
          if(!verbose)throw Error(id+' at '+name+' '+t)
        }
      }
    }
  }})
  if(verbose)console.log([...bad].slice(0,100))
  return {members:members.length,frames,minGuide,overlaps:bad.size,reading:read(result.q,job.size)}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const [a,b] of [[99999,1],[99999,99999],[88888,11112],[90909,9091],[89,1],[0,0]]){
    const r=audit(addition(a,b))
    console.log(a,b,r);assert.equal(Number(r.reading),a+b)
  }
  const broken=make(99,1)
  broken.shapes.find(g=>g.id==='arm1').pins[0][3]=2
  assert.throws(()=>audit(broken),/lost guide/)
}
