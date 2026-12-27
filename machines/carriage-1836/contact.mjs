// Geometric predicates in the coordinates of the print. No dependencies.
// A tree of short edge runs stays in body coordinates. Bring it into the
// plane of the drawing lazily: most of either wheel is far from the mesh.
const rad = Math.PI / 180;
const {abs, sin, cos, min, max} = Math;
export function part(model, name, k = 0) {
  for (const b of Object.values(model.bodies)) {
    const s = b.solids.find(q => q.part === name && q.k === k);
    if (s) return s;
  }
  throw Error('Missing ' + name + '[' + k + ']');
}

function tree(edges, i=0, j=edges.length) {
  let x=Infinity, y=x, u=-x, v=-x;
  for (let l=i;l<j;l++) {
    const e=edges[l];
    x=min(x,e.x,e.b.x); u=max(u,e.x,e.b.x);
    y=min(y,e.y,e.b.y); v=max(v,e.y,e.b.y);
  }
  const m=(i+j)>>1, leaf=j-i<=4;
  return {x:(x+u)/2,y:(y+v)/2,w:(u-x)/2,h:(v-y)/2, i,j, size:u-x+v-y,
          lo:leaf?null:tree(edges,i,m),hi:leaf?null:tree(edges,m,j),
          stamp:0, X:0,Y:0,U:0,V:0};
}

export function shape(s,[cx,cy], dx=0,dy=0) {
  const edges=[];
  for (const path of [s.outline,...s.holes]) {
    const points=path.map(([x,y])=>({x:x+dx-cx,y:y+dy-cy, b:null, stamp:0,X:0,Y:0}));
    points.forEach((p,i)=>{ p.b=points[(i+1)%points.length]; edges.push(p); });
  }
  return {name:s.part+'['+s.k+']', cx,cy, edges, root:tree(edges), z:s.z, stamp:1,
          a:0,c:1,d:0,ac:1,ad:0};
}
function turn(s,a) {
  if(s.a===a) return;
  s.stamp++; s.a=a; s.c=cos(a*rad); s.d=sin(a*rad); s.ac=abs(s.c); s.ad=abs(s.d);
}
function box(s,e) {
  if (s.stamp===e.stamp) return;
  const x=s.cx+e.x*s.c-e.y*s.d, y=s.cy+e.y*s.c+e.x*s.d,
        w=e.w*s.ac+e.h*s.ad, h=e.w*s.ad+e.h*s.ac;
  e.X=x-w; e.Y=y-h; e.U=x+w; e.V=y+h; e.stamp=s.stamp;
}
function point(s,p) {
  if(p.stamp===s.stamp) return;
  p.X=s.cx+p.x*s.c-p.y*s.d; p.Y=s.cy+p.y*s.c+p.x*s.d; p.stamp=s.stamp;
}
function crosses(s,a,t,b) {
  box(s,a); box(t,b);
  if(a.X>=b.U || b.X>=a.U || a.Y>=b.V || b.Y>=a.V) return false;
  if (a.lo && (!b.lo || a.size>b.size))
    return crosses(s,a.lo,t,b) || crosses(s,a.hi,t,b);
  if (b.lo) return crosses(s,a,t,b.lo) || crosses(s,a,t,b.hi);
  for(let i=a.i;i<a.j;i++) {
    const p=s.edges[i], q=p.b;
    point(s,p); point(s,q);
    const x=q.X-p.X, y=q.Y-p.Y;
    for(let j=b.i;j<b.j;j++) {
      const r=t.edges[j], u=r.b;
      point(t,r); point(t,u);
      const f=r.X-p.X, g=r.Y-p.Y, h=u.X-p.X, k=u.Y-p.Y;
      if ((x*g-y*f)*(x*k-y*h) >= 0) continue;
      const d=f*k-g*h;
      if (d*(d+x*(g-k)+y*(h-f))<0) return true;
    }
  }
  return false;
}
function inside(s,x,y,t=s.root) {
  if (x>=t.x+t.w || abs(y-t.y)>t.h+1e-14) return 0;
  if (t.lo) return inside(s,x,y,t.lo)^inside(s,x,y,t.hi);
  let on=0;
  for(let i=t.i;i<t.j;i++) {
    const a=s.edges[i], b=a.b;
    if ((a.y>y)!==(b.y>y) && x<a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y)) on^=1;
  }
  return on;
}
function enclosed(s,t) {
  const p=s.edges[0]; point(s,p);
  const x=p.X-t.cx,y=p.Y-t.cy;
  return inside(t,x*t.c+y*t.d,y*t.c-x*t.d);
}

export function overlap(s,a,t,b) {
  turn(s,a); turn(t,b);
  if (crosses(s,s.root,t,t.root)) return true;
  const r=s.root,u=t.root;
  if (r.X>=u.U || u.X>=r.U || r.Y>=u.V || u.Y>=r.V) return false;
  // The faces of the two pins coincide exactly at the drawn origin.
  if(r.X===u.X && r.Y===u.Y && r.U===u.U && r.V===u.V &&
     s.edges.length===t.edges.length && s.edges.every((p,i)=>{
       const q=t.edges[i];point(s,p);point(t,q);return p.X===q.X && p.Y===q.Y;
     })) return true;
  return !!(enclosed(s,t) || enclosed(t,s));
}

export function pair(model,a,i,A,b,j,B) {
  const s=shape(part(model,a,i),model.axes[A]), t=shape(part(model,b,j),model.axes[B]);
  return {s,t, hit:(x,y)=>overlap(s,x,t,y)};
}

export function depth(p,a,b) {
  return min(p.s.z[1]+a,p.t.z[1]+b)-max(p.s.z[0]+a,p.t.z[0]+b);
}

// First change of state, free -> blocked or blocked -> free.
// Never accept the opposite flank as the way out of a trapped mesh.
export function boundary(hit,from,to,step=.02,eps=1e-6) {
  const start=hit(from), sign=Math.sign(to-from);
  let a=from;
  while ((to-a)*sign>0) {
    let b=abs(to-a)<=step ? to : a+sign*step;
    if(hit(b)!==start) {
      while(abs(a-b)>eps) {
        const c=(a+b)/2;
        if(hit(c)===start) a=c; else b=c;
      }
      return start?b:a;
    }
    a=b;
  }
  return null;
}
export function blocked(p,a,b) {
  throw Error(p.s.name+' at '+a.toFixed(5)+'° trapped against '+p.t.name+' at '+b.toFixed(5)+'°');
}

export function contacts(model) {
  const make=(...args)=>pair(model,...args);
  return {
    MS:make('C_teeth',0,'G','S_big',0,'S'),
    SP:make('S_long',0,'S','G',0,'P'),
    PD:make('G',0,'P','F_gear',0,'D'),
    KD:make('lever1',0,'K','F_lock',0,'D'),
    DN:[0,1].map(i=>make('F_cams2',i,'D','lever2',1,'N')),
    TN:[0,1].map(i=>make('F_cams',i,'D','lever2',0,'N')),
    UD:[1,2,3,4].map(i=>make('F_finger',0,'D','F_inner',i,'D')),
    NE:make('lever2',2,'N','E_fork',1,'E'),
    EW:make('E_fork',0,'E','W_body',0,'W'),
    WM:[1,2,3,4].map(i=>make('W_finger',0,'W','C_drum',i,'G')),
    WP:[0,1].map(i=>make('W_wire',0,'W','wire',i,'D')),
    PW:[0,1].map(i=>make('wire',i,'D','W_pad',0,'W')),
    GM:make('C_collar',1,'G','C_drum',0,'G')
  };
}

// Read the two sets of notches directly from the ring. Find the sharp
// radial minima and follow each slope out to its nearer shoulder.
export function springs(model) {
  const [x,y]=model.axes.E;
  const polar = ([a,b])=>({r:Math.hypot(a-x,b-y),a:Math.atan2(b-y,a-x)/rad});
  const ring=part(model,'E_detent').outline.map(polar).sort((a,b)=>a.a-b.a);
  const tips=[4,5].map(k=>part(model,'E_springs',k).outline.map(polar).sort((a,b)=>a.r-b.r)[0]);
  const notches=tips.map(tip=>{
    const candidates=[];
    for (let i=1;i<ring.length-1;i++) {
      const q=ring[i];
      if(abs(q.a-tip.a)>25 || q.r>=ring[i-1].r || q.r>=ring[i+1].r) continue;
      let l=i,r=i;
      while(l>0 && ring[l-1].r>ring[l].r && q.a-ring[l-1].a<6) l--;
      while(r<ring.length-1 && ring[r+1].r>ring[r].r && ring[r+1].a-q.a<6) r++;
      if(min(ring[r].r,ring[l].r)-q.r>.006)
        candidates.push({mid:q.a,left:ring[l].a,right:ring[r].a,depth:min(ring[r].r,ring[l].r)-q.r});
    }
    const zero=candidates.find(v=>v.left<tip.a && v.right>tip.a).mid;
    return candidates.map(v=>({lo:v.left-tip.a,hi:v.right-tip.a,at:v.mid-zero,depth:v.depth}));
  });
  const targets=notches[0].map((q,i)=>(q.at+notches[1][i].at)/2);
  return {notches,targets,
    pull(angle) {
      for (const row of notches) for (let i=0;i<row.length;i++)
        if(angle>=row[i].lo && angle<=row[i].hi) return targets[i];
      return angle;
    }
  };
}

// The two *open* runs of the fork outline bounding the slot. There is
// no chord across either end. Look for intersections with each wall on
// its own so that a pinch can never be mistaken for a free exit.
export function slot(ne) {
  const {s,t}=ne;
  const wall=(i,j)=>{
    const run=tree(s.edges,i,j);
    return (n,e)=>{turn(s,n);turn(t,e);return crosses(s,run,t,t.root)};
  };
  const walls=[wall(74,103),wall(43,69)];
  const sides=[[],[]];
  const h=.01;
  function extend(limits,sign){
    const n=sign*limits.length*h;
    const prev=limits.at(-1) || {lo:0,hi:0};
    function edge(w,a,dir){
      const f=x=>w(n,x), step=f(a)?-dir:dir;
      let v=a+step*.1;
      while(f(v)===f(a) && abs(v-a)<2) v+=step*.1;
      const b=boundary(f,a,v,.1);
      if (b==null) blocked(ne,n,a);
      return b;
    }
    const lo=edge(walls[0],prev.lo,-1), hi=edge(walls[1],prev.hi,1);
    limits.push({lo,hi});
  }
  return (n,strict=false)=>{
    if (abs(n)>8) blocked(ne,n,NaN);
    const side=n<0?1:0, limits=sides[side];
    const i=Math.floor(abs(n)/h), f=abs(n)/h-i;
    while(limits.length<=i+1) extend(limits,side?-1:1);
    const a=limits[i], b=limits[i+1];
    let lo=a.lo+(b.lo-a.lo)*f,hi=a.hi+(b.hi-a.hi)*f;
    const pinch=max(0,lo-hi);
    if(strict && pinch>0) blocked(ne,n,(lo+hi)/2);
    return {lo,hi,pinch};
  };
}

// An optional half pixel allowance on the actual polygon, intersecting
// each pair of adjacent parallel offsets. Keep the traced source immutable.
export function inset(face,amount) {
  const path=face.outline;
  const normals=path.map(([x,y],j)=>{
    const [u,v]=path[(j+1)%path.length], len=Math.hypot(u-x,v-y);
    return [(v-y)/len,(x-u)/len];  // clockwise material in Cartesian coordinates
  });
  return {...face,outline:path.map(([x,y],j)=>{
    const [a,b]=normals.at(j-1),[c,d]=normals[j],k=amount/(1+a*c+b*d);
    return [x+k*(a+c),y+k*(b+d)];
  })};
}

// The two spring leaves are part of E in the exchange format. For a close
// view or an interference test, first rotate each around the point of its
// root farthest from the axis by the result below, then rotate all of E.
// This is an opening angle, not a spring stiffness or a claim about forces.
const leaves=new WeakMap();
export function springTips(model,angle) {
  if(!leaves.has(model)){
    const axis=model.axes.E, radius=([x,y])=>Math.hypot(x-axis[0],y-axis[1]);
    const ring=shape(part(model,'E_detent'),axis);
    const tips=[4,5].map(k=>{
      const face=part(model,'E_springs',k);
      const root=face.outline.reduce((u,v)=>radius(u)>radius(v)?u:v);
      return {k,root,leaf:shape(face,root)};
    });
    leaves.set(model,{ring,tips});
  }
  const {ring,tips}=leaves.get(model);
  return tips.map(({k,root,leaf})=>{
    const f=t=>overlap(leaf,t,ring,-angle);
    const a=f(0)?boundary(f,0,k===4?8:-8,.1):0;
    if(a==null) blocked({s:leaf,t:ring},0,-angle);
    return {k,root,angle:a};
  });
}

// Optional page helper. These are local solids, BEFORE the storey's E
// transform. Body names, part indices and heights remain those of model.
// For a cached mesh renderer only the two rotations from springTips()
// are dynamic; the parallel inset of the arm is made once.
export function warningSolids(model,angle) {
  const tips=springTips(model,angle);
  return model.bodies.E.solids.map(s=>{
    if(s.part==='E_fork' && s.k===1) return inset(s,.5/152);
    if(s.part!=='E_springs') return s;
    const tip=tips.find(t=>t.k===s.k);
    if(!tip) return s;
    const [u,v]=tip.root, a=tip.angle*rad;
    const rotate=path=>path.map(([x,y])=>[
      u+(x-u)*cos(a)-(y-v)*sin(a),
      v+(x-u)*sin(a)+(y-v)*cos(a)
    ]);
    return {...s,outline:rotate(s.outline),holes:s.holes.map(rotate)};
  });
}
