// Second integrator. Only takes the plain, serialisable fixture, with the same
// permitted pairs, guides and imposed displacements. No imports, no special names.
// Recompute the circles in polar coordinates. Search both ways for a free pose
// by distance probes and bisection. Never solve a circle intersection equation.
export function solve(spec){
  const pos={...spec.q}, margin=1e-8
  const body=spec.shapes.map(g=>({...g,at:null,xy:[],rad:Math.max(...g.pins.map(p=>p[0]))}))
  const pairs=spec.links.map(([i,j])=>[body[i],body[j]]).reverse()
  function world(g) {
    const theta=pos[g.spin]
    if(g.at!==theta) {
      g.at=theta
      g.xy=g.pins.map(([r,a,w])=>[g.x+r*Math.cos(theta+a),g.y+r*Math.sin(theta+a),w])
    }
    return g.xy
  }
  function cuts(a,b) {
    const za=pos[a.slide]+a.z,zb=pos[b.slide]+b.z
    if(za+a.h<=zb+margin||zb+b.h<=za+margin)return false
    const left=world(a),right=world(b)
    for(const [x,y,r] of left)for(const [u,v,s] of right) {
      const h=r+s-margin
      if(Math.abs(x-u)<h&&Math.hypot(x-u,y-v)<h)return true
    }
    return false
  }
  for(const [a,b] of pairs)if(cuts(a,b))throw Error('bad fixture')
  for(const stage of spec.stages) {
    const active=new Set(stage.free), start={...pos}
    const drives=Object.entries(stage.by)
    for(let i=1;i<=stage.n;i++){
      const before={...pos}
      for(const [k,d] of drives)pos[k]=start[k]+d*i/stage.n
      for(const k in spec.floor) if(active.has(k))pos[k]=Math.max(spec.floor[k],before[k]-spec.fall)
      for(let pass=0;;pass++){
        if(pass>=60)throw Error('unable to separate at '+stage.name)
        let changed=false
        for(const [a,b] of pairs) {
          if(!cuts(a,b))continue
          const above=a.z+before[a.slide]>=b.z+b.h+before[b.slide]-2*margin
          const below=b.z+before[b.slide]>=a.z+a.h+before[a.slide]-2*margin
          const k=above?a.slide:below?b.slide:b.spin, scale=above||below?1:b.rad
          if(!active.has(k)||!scale)throw Error('fixed '+a.id+' / '+b.id)
          const base=pos[k]
          let best=Infinity
          for(const direction of above||below?[1]:[-1,1]){
            let lo=0,hi=.125
            const blocked=distance=>{
              pos[k]=base+direction*distance/scale
              return cuts(a,b)
            }
            while(hi<=spec.limit*1.5&&blocked(hi)){lo=hi;hi+=.125}
            if(hi>spec.limit*1.5)continue
            for(let s=0;s<32;s++) {
              const mid=(lo+hi)/2
              if(blocked(mid))lo=mid
              else hi=mid
            }
            if(hi<Math.abs(best))best=direction*(hi+margin)
          }
          pos[k]=base+best/scale
          if(Math.abs(pos[k]-before[k])*scale>spec.limit)throw Error('jam '+a.id+' / '+b.id)
          changed=true
        }
        if(!changed)break
      }
    }
  }
  return pos
}
