// Degrees clockwise. A tooth consists of two measured flanks at common radii.
// Find both walls of a tooth space by touching each vertex against the other
// profile. No ideal gear ratio or output travel is used as a contact limit.
const {PI,atan2,cos,sin,hypot,sqrt,min,max,floor,abs,round}=Math;
export const rad=PI/180, mod=(x,n)=>x-n*floor(x/n);
export function tooth(row) {
  const points=[];
  for(const [r,a] of row.profile) points.push([r*cos(rad*a),r*sin(rad*a)]);
  for(const [r,,a] of row.profile.slice().reverse()) points.push([r*cos(rad*a),r*sin(rad*a)]);
  return points;
}
export function geometry(m,a,b){
  const A=m.rows[a], B=m.rows[b], [x,y]=m.axes[a[0]],[u,v]=m.axes[b[0]];
  const d=hypot(x-u,y-v), dir=atan2(v-y,u-x)/rad;
  return {a,b,A,B,d,dir,pa:360/A.count,pb:360/B.count,xa:A.phase-dir,xb:B.phase-dir-180};
}

// At a given angle of the first row, the shadows of its teeth constrain
// the second. lo/hi are relative to the centre of the adjacent space.
// In addition to A's vertices, intersect each A edge with all circles
// through B's vertices. These are precisely the changes of active edge.
export function envelope(g) {
  const {A,B,d,pa,pb}=g;
  const path=tooth(A), b=tooth(B), n=B.profile.length;
  const radii=B.profile.map(p=>p[0]**2), R=radii[n-1];
  if(d<A.profile[0][0]+B.profile.at(-1)[0] || d<B.profile[0][0]+A.profile.at(-1)[0])
    throw Error('Tip below root on '+g.a+' / '+g.b);
  function polar(k,r2) {
    // atan2 of the intersection of this flank segment with radius r
    const [x,y]=b[k], [X,Y]=b[k+1], dx=X-x,dy=Y-y;
    const c=dx*dx+dy*dy,h=x*dx+y*dy;
    const t=(-h+(k<n?1:-1)*sqrt(max(0,h*h-c*(x*x+y*y-r2))))/c;
    return atan2(y+dy*t,x+dx*t)/rad;
  }
  return function walls(u,cut=-99,skipLo=-99,skipHi=-99) {
    let lo=-Infinity,hi=Infinity;
    for(let j=-3;j<=3;j++){
      if(j===cut)continue;
      const t=(u+j)*pa*rad;
      if(abs(t)>PI/A.count+Math.acos(min(1,(d*d+A.profile.at(-1)[0]**2-R)/(2*d*A.profile.at(-1)[0]))))continue;
      const c=cos(t),s=sin(t),shift=u+j;
      function put(x,y,l,h) {
        const a=atan2(y,x)/rad/pb+shift;
        if(skipLo!==j)lo=max(lo,a-.5-l/pb);
        if(skipHi!==j)hi=min(hi,a+.5-h/pb);
      }
      let x,y;
      for(let k=0;k<path.length;k++){
        const [p,q]=path[k], X=d-p*c+q*s, Y=-p*s-q*c;
        const r2=X*X+Y*Y;
        if(r2<R){
          let l=0;
          while(l<n-2 && radii[l+1]<r2)l++;
          put(X,Y,polar(l,r2),polar(2*n-l-2,r2));
        }
        if(k){
          const dx=X-x,dy=Y-y,h=x*dx+y*dy,C=dx*dx+dy*dy,r=x*x+y*y;
          if(min(r,r2)<=R || (h<0&&h>-C))for(let l=0;l<n;l++){
            const D=h*h-C*(r-radii[l]);
            if(D<0)continue;
            const t=sqrt(D);
            for(let f of [(-h-t)/C,(-h+t)/C])if(f>=0&&f<=1)
              put(x+f*dx,y+f*dy,B.profile[l][1],B.profile[l][2]);
          }
        }
        x=X;y=Y;
      }
    }
    return [lo,hi];
  };
}
export function table(g,N=720){
  const fn=envelope(g), lo=new Float64Array(N+1),hi=new Float64Array(N+1);
  let minWidth=Infinity;
  for(let i=0;i<=N;i++){
    const [l,h]=fn(i/N);
    lo[i]=l;hi[i]=h;minWidth=min(minWidth,h-l);
  }
  function exact(u,v,cutA,cutB){
    const base=floor(u), gap=round(u+v-.5);
    // In this gap a tooth j of A faces teeth base-gap-j and base-gap-j-1 of B.
    const wrap=(i,n)=>i-n*round(i/n);
    return fn(u-base,cutA==null?-99:wrap(cutA+base,g.A.count),
      cutB==null?-99:wrap(base-gap-cutB,g.B.count),
      cutB==null?-99:wrap(base-gap-1-cutB,g.B.count));
  }
  function walls(u,v,ca,cb) {
    if(ca!=null||cb!=null)return exact(u,v,ca,cb);
    const x=(u-floor(u))*N,i=min(N-1,floor(x)),f=x-i;
    return [lo[i]+(lo[i+1]-lo[i])*f,hi[i]+(hi[i+1]-hi[i])*f];
  }
  return {...g,exact,walls,minWidth};
}
export function connection(g,a,b,ca,cb,extra=0) {
  const u=(g.xa+a)/g.pa,v=(g.xb+b)/g.pb;
  const value=u+v-.5, error=value-round(value);
  let [l,h]=g.walls(u,v,ca,cb);
  if(l>h+1e-8)throw Error('Tooth binds at '+g.a+' / '+g.b);
  l-=extra; h+=extra;
  return {l:(l-error)*g.pb,h:(h-error)*g.pb,error};
}
