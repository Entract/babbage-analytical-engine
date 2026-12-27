// A member is a rigid union of extruded discs, bored discs and drilled plates.
// The renderer and clearance audit both use these sections, including the roots
// of the teeth. Polar offsets are local to the same shafts used by contact.mjs.
import {pitch,rad,F,C,E,W,tip,shelf,pad,unit,polar} from './machine.mjs'
import {train} from './transfer.mjs'
const tau=2*Math.PI
const at=([x,y],r=0,bore=0)=>[Math.hypot(x,y),Math.atan2(y,x),r,bore]
function rod(a,b,r){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/r*1.35)
  return Array.from({length:n+1},(_,i)=>at(a.map((x,j)=>x+(b[j]-x)*i/n),r))
}
export function members(job){
  const list=[],plates=[]
  const transfer=job.shapes.some(g=>g.id.includes('dp'))
  const n=job.size,top=pitch*n
  const add=g=>{list.push(g);return g}
  const section=(b,label,z,h,pins,paint)=>add({...b,id:b.id+' '+label,z,h,pins,paint})
  const axle=(id,[x,y],bank,z,h,r,paint,spin='fixed',slide='fixed',inner=0)=>
    add({id,body:id,x,y,bank,z,h,paint,spin,slide,pins:[[0,0,r,inner]]})
  const plate=(i,bank,box,holes,z,h)=>add({id:bank+' plate'+i,body:bank+' frame',bank,box,x:0,y:0,
    holes,z,h,paint:'iron',spin:'fixed',slide:'fixed',cover:i!==0||bank==='train'})
  for(let i=0;i<n;i++){
    const p=job.plates[i]
    plates.push(plate(i,'carry',[-71,-96,137,68],[...p.holes,[...shelf,5]],p.z,p.h))
  }
  for(const [name,xy,r] of [['register',F,5.5],['sector',C,5],['warning',E,4],['catch',shelf,3]]){
    const g=axle(name+' shaft',xy,'carry',-2,top+2,r,'steel')
    section(g,'nut',top-5,5,[[0,0,r+2]],'pale')
  }
  if(transfer){
    for(let i=0;i<n-1;i++)
      plates.push(plate(i,'train',[-120,-208,324,140],train.map(g=>[...g.origin,6]),top+i*pitch,8))
    for(const g of train)axle('shaft '+g.key,g.origin,'train',top, (n-1)*pitch,4,'iron')
  }
  for(const p of plates){
    const [x,y,xx,yy]=p.box
    for(const [j,point] of [[x+7,yy-7],[xx-7,yy-7],[xx-7,y+7],[x+7,y+7]].entries()){
      const high=p.bank==='carry'?top:top+pitch*(n-1)
      if(p.z+pitch>=high-.01)continue
      const g=axle(p.id+' stay '+j,point,p.bank,p.z+p.h,pitch-p.h,2.4,'iron')
      section(g,'base',g.z,3,[[0,0,3.8]],'brass')
      g.cover=true;list.at(-1).cover=true
    }
  }
  for(const face of job.shapes){
    const {id,spin,slide,z}=face,bank=z>=top?'train':'carry'
    const i=Math.round((z-30)/pitch)
    const b=add({...face,bank,paint:'steel',body:id})
    const [r,a,w]=b.pins[0]
    const axis=(label,low,h,r,inner,m='steel')=>section(b,label,low,h,[[0,0,r,inner]],m)
    if(/^F\d+$/.test(id)||id.includes(' dp')){
      const number=bank==='carry',mat=number||spin[0]==='F'?'brass':/^[AS]/.test(spin)?'lacquer':'steel'
      b.paint=number?'pale':'brass'
      b.body=bank+' wheel '+spin
      // Add continuous root metal up to the cylindrical tooth flanks.
      section(b,'roots',z+1,4,b.pins.map(([d,t])=>[d-1.6,t,1.15]),mat)
      const inner=number?5.7:spin[0]==='F'?9.5:4.2
      section(b,'web',z+.7,4.6,Array.from({length:6},(_,k)=>{
        const angle=k*tau/6,thick=r*.055
        return rod(polar(inner+thick+.2,angle),polar(r-5-thick,angle),thick)
      }).flat(),mat)
      axis('rim seat',z+.7,4.6,r-3,r-7,mat)
      axis('rim',z,6,r-2.6,r-6,mat)
      axis('bead',z+6,.6,r-4,r-5,'pale')
      axis('hub',z-.3,7,inner+5,inner,mat)
      if(number){
        axis('drum seat',z-1,2,43,38,'brass')
        axis('band',z-10.2,10.2,42.4,38,'numbers')
        axis('lip',z-10.5,.5,43,38,'brass')
        axis('arm boss',z+6,16,9,inner,'brass')
      }
      if(id.includes('dp8'))axis('coupler',spin[0]==='S'?z-5:z+5,7,9,inner,'brass')
      if(spin[0]==='A')axis('spindle',z,33,8,4.2,'brass')
    }else if(id.startsWith('arm')){
      b.body='carry wheel '+spin;b.paint='pale'
      section(b,'bar',z,4,rod(polar(8,a),polar(56,a),1.6),'brass')
    }else if(id.startsWith('slug'))b.paint='red'
    else if(id.startsWith('sector')){
      b.paint='blue';b.body='sector '+slide
      section(b,'webs',z+1,4,b.pins.flatMap(([d,t])=>rod(polar(24,t),polar(d-1.3,t),1.8)),'lacquer')
    }else if(id.startsWith('shoe')){
      b.body='sector '+slide;b.paint='lacquer';b.pins=[[0,0,w,5.2]]
      axis('cap',z+6,.9,11,5.2,'steel')
      axis('bead',z+6,.2,22,20.5,'blue')
    }else if(/^(fork|lock)/.test(id)){
      // The sliding rods pass through individual bores in the plate. The
      // movement of the tip of a rod during centring fits inside that bore.
      const end=r+(id.startsWith('forkL')?21:16), xy=polar(end,a)
      const level=Math.floor(z/pitch)
      const p=plates[level]
      section(b,'outrigger',z,1.3,rod(polar(r,a),xy,1.05),'iron')
      section(b,'post',p.z+3,z-p.z-1.7,[[end,a,1.35]],'steel')
      section(b,'nut',z,2.4,[[end,a,1.85]],'brass')
      const xx=b.x+xy[0],yy=b.y+xy[1]
      p.holes.push([xx,yy,3.05])
      axle('guide '+id,[xx,yy],bank,p.z+p.h,2,3.65,'brass','fixed','fixed',3.05)
    }else if(id.startsWith('sweep')||id.startsWith('pickup')){
      const dog=id.startsWith('sweep'),bottom=dog?z+5:z-2.5
      b.paint=dog?'steel':'red'
      if(!dog)b.body='train wheel '+spin
      section(b,'crank',bottom,2.5,rod(polar(7,a),polar(r,a),1.6),'iron')
      axis('collar',bottom,2.5,8,4.2,'pale')
    }else if(/^(feeler|lug|heel|reset|shelf)/.test(id)){
      const hold=id.startsWith('shelf'),back=id.startsWith('reset')
      if(!hold&&!back)b.body='warning '+spin
      b.paint=hold?'brass':back?'iron':'steel'
      // The resetting fork turns on its own sleeve outside the warning.
      const inner=hold?3.2:back?7.2:4.2
      axis('hub',back?z+3:z,b.h,inner+2,inner,b.paint)
      section(b,'link',back?z+3:z,b.h,rod(polar(inner+1.6,a),polar(r,a),1.1),b.paint)
      if(id.startsWith('heel'))axis('tube',z,30,6.3,4.2)
    }else{
      b.body='wire '+slide
      if(id.startsWith('seat')){
        const origin={...b,x:0,y:0}
        section(origin,'guide',z,27,[at(W,2.4)],'steel')
        section(origin,'link',z,3,rod(W,pad,1.8),'steel')
        section(origin,'foot',z+12,3,rod(W,[60,0],1.7),'steel')
        if(i<n-1)section(origin,'bridge',z+24,3.8,[...rod(W,tip,1.8),...rod(W,[60,0],1.8)],'steel')
      }
    }
  }
  for(let i=0;i<n;i++){
    const pointer=axle('pointer'+i,[0,-45.5],'carry',i*pitch+12.7,3.8,1.25,'red')
    section(pointer,'collar',pointer.z,1.4,[[0,0,2.1]],'brass')
  }
  return list
}
