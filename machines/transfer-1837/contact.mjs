// Geometric predicates in the coordinates of the print. No dependencies.
// A tree of short edge runs stays in body coordinates. Bring it into the
// plane of the drawing lazily: most of either wheel is far from the mesh.
const rad = Math.PI / 180;
const {abs, sin, cos, min, max} = Math;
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
