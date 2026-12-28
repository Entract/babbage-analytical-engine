// External spur wheels. Clockwise degrees in the drawing and inches.
// For every tooth close enough, find the interval of rotations of one
// opposing tooth which would put material inside material. The follower
// stays where it is until a boundary of such an interval overtakes it.
import {survey} from './survey.mjs';

const {abs,acos,atan2,cos,ceil,floor,hypot,max,min,PI,sin,sqrt,tan}=Math;
export const rad=PI/180, mod=(v,p)=>v-p*floor(v/p);
export const polar=(r,a,[x,y]=[0,0])=>[x+r*cos(a*rad), y+r*sin(a*rad)];
export const direction=([x,y],[a,b])=>atan2(b-y,a-x)/rad;
export const span=([x,y],[a,b])=>hypot(a-x,b-y);

function involute(n,dp,angle,relief,addendum,slices){
  const pitch=n/(2*dp), base=pitch*cos(angle*rad);
  const end=pitch+addendum/dp, root=pitch-1.25/dp;
  const inv=x=>tan(x)-x;
  const half=r=>(PI*(.5-2*relief)/n+inv(angle*rad)-inv(acos(min(1,base/r))))/rad;
  const a=sqrt(max(0,(root/base)**2-1)), b=sqrt((end/base)**2-1);
  const sample=r=>[r,-half(r),half(r)];
  const p=base>root?[sample(root)]:[];
  for(let i=0;i<=slices;i++){
    const t=a+(b-a)*i/slices;
    p.push(sample(base*sqrt(1+t*t)));
  }
  return p;
}

// Use a very shallow crown with one high point. Both polygonal flanks
// must be strictly monotone in radius, even along the cap of the tooth.
export function rim(n,{cut='measured',pressure=20,dp=10,relief=.004,addendum=1,slices=14,trim=0}={}){
  if(!Number.isInteger(n)||n<16||!['measured','recut'].includes(cut)||
     !(pressure>=10&&pressure<=30&&dp>0&&relief>=0&&relief<.1&&addendum>0&&
       Number.isInteger(slices)&&slices>=4&&slices<=100))throw RangeError('Unsuitable tooth specifications');
  const observed=cut==='measured'&&survey.measured[n];
  const p=observed?observed.map(x=>[...x]):involute(n,dp,pressure,relief,addendum,slices);
  if(!(trim>=0&&trim<.1))throw RangeError('Bad flank trim');
  for(const row of p){row[1]+=trim*360/n;row[2]-=trim*360/n;}
  const [outside,lo,hi]=p.at(-1),center=(lo+hi)/2;
  const crown=outside*(1-cos(rad*(hi-lo)/2))+.00005;
  p.at(-1)[0]-=crown;
  p.push([outside,center,center]);
  const left=p.map(([r,a])=>polar(r,a)),right=p.map(([r,,b])=>polar(r,b));
  const edges=path=>path.slice(1).map(([u,v],i)=>{
    const [x,y]=path[i],dx=u-x,dy=v-y, h=x*dx+y*dy, w=dx*dx+dy*dy;
    if(h<=0)throw Error('Tooth flank folds back at '+i+' on '+n);
    return {x,y,dx,dy,h,w,r2:x*x+y*y};
  });
  const a=edges(left),b=edges(right);
  if(p.some((v,i)=>i<p.length-1&&(v[1]>=v[2]||v[2]-v[1]>=360/n)))throw Error('Invalid tooth width');
  return {n,pitch:360/n,source:observed?'measured':'recut',profile:p,outside,crown,
    root:p[0][0],left:a,right:b,path:left.concat(right.slice(0,-1).reverse()),r2:p.map(t=>t[0]**2)};
}

export function outline(rim,phase=0,removed=null){
  const points=[];
  for(let j=0;j<rim.n;j++){
    const angle=(phase+j*rim.pitch)*rad, c=cos(angle),s=sin(angle);
    const add=([x,y])=>points.push([x*c-y*s,x*s+y*c]);
    if(removed?.has(j)){
      add(rim.path[0]);add(rim.path.at(-1));
    }else for(const v of rim.path)add(v);
  }
  return points;
}

function intercept(e,r2){
  // Intersection of a polygonal flank and a circle about the driven centre.
  const t=(r2-e.r2)/(sqrt(max(0,e.h*e.h+e.w*(r2-e.r2)))+e.h);
  return atan2(e.y+t*e.dy,e.x+t*e.dx)/rad;
}

// At a fixed driver angle, express its tooth in the frame centred on the
// follower looking back at the driver. Extremal relative angles occur at a
// vertex of one polygon touching an edge of the other (including parallel
// edges). Return null if this tooth cannot reach the opposing rim at all.
export function shadow(A,B,d,angle){
  const c=cos(angle*rad),s=sin(angle*rad),radii=B.r2,R=B.outside**2;
  let lo=Infinity,hi=-Infinity;
  let x,y,r;
  for(let i=0;i<A.path.length;i++){
    const [p,q]=A.path[i],X=d-p*c+q*s,Y=-p*s-q*c,r2=X*X+Y*Y;
    if(r2<=R){
      let j=0;
      while(j<radii.length-2&&radii[j+1]<r2)j++;
      const psi=atan2(Y,X)/rad;
      lo=min(lo,psi-intercept(B.right[j],r2));
      hi=max(hi,psi-intercept(B.left[j],r2));
    }
    if(i){
      const u=X-x,v=Y-y,w=u*u+v*v,h=x*u+y*v;
      const near=h>=0?r:h<=-w?r2:r-h*h/w;
      if(near<=R){
        for(let j=radii.length-1;j>=0&&radii[j]>=near-1e-14;j--){
          const D=h*h-w*(r-radii[j]);
          if(D<0)continue;
          const root=sqrt(D);
          for(let m=-1;m<=1;m+=2){
            const t=(-h+m*root)/w;
            if(t<0||t>1)continue;
            const psi=atan2(y+t*v,x+t*u)/rad;
            lo=min(lo,psi-B.profile[j][2]);hi=max(hi,psi-B.profile[j][1]);
          }
        }
      }
    }
    x=X;y=Y;r=r2;
  }
  return lo===Infinity?null:[lo,hi];
}

const saved=new Map();
function library(A,B,d,samples){

  if(d<A.outside+B.root-1e-10||d<B.outside+A.root-1e-10)
    throw Error('A tip crosses a root circle on '+A.n+' / '+B.n);
  const sector=acos(min(1,(d*d+A.outside**2-B.outside**2)/(2*d*A.outside)))/rad;
  const half=max(...A.profile.flatMap(([r,l,h])=>[abs(l),abs(h)]));
  const reach=(sector+half)/A.pitch;
  const evaluate=u=>shadow(A,B,d,u*A.pitch);
  if(!samples||d>=A.outside+B.outside)return {reach,at:evaluate};
  const signature=JSON.stringify([A.profile,B.profile,+d.toFixed(10),samples]);
  if(saved.has(signature))return saved.get(signature);
  const N=ceil(reach*samples)+1;
  const rows=Array.from({length:2*N+1},(_,i)=>evaluate((i-N)/samples));
  const at=u=>{
    const t=N+u*samples,j=floor(t),f=t-j;
    const a=rows[j],b=rows[j+1];
    if(!a||!b)return !a&&!b?null:evaluate(u);
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
  };
  const entry={reach,at};
  if(saved.size>=48)saved.delete(saved.keys().next().value);
  saved.set(signature,entry);
  return entry;
}

// A and B have centres xy, angular installation phase, and optional sets
// of missing teeth. A zero lower/upper motion indicates a flank in contact.
// Do not use the ratio to advance a follower. Missing contacts exert no push.
export function coupling(a,b,samples=0){
  if(!Number.isInteger(samples)||samples<0||samples>65536)throw RangeError('Bad sampling count');
  const A=a.rim,B=b.rim,d=span(a.xy,b.xy),dir=direction(a.xy,b.xy);
  const {reach,at}=library(A,B,d,samples);
  const distance=d-A.outside-B.outside;
  return function walls(driver,driven){
    let low=-Infinity,high=Infinity,l=null,h=null;
    if(distance<0){
      const u=(a.phase+driver-dir)/A.pitch;
      const v=b.phase+driven-dir-180;
      for(let tooth=ceil(-reach-u);tooth<=floor(reach-u);tooth++){
        const i=mod(tooth,A.n);
        if(a.removed?.has(i))continue;
        const w=at(u+tooth);
        if(!w)continue;
        // The tooth below this shadow must stay below it. The next one
        // above must stay above. A cut tooth removes just its own wall.
        const j=floor(((w[0]+w[1])*.5-v)/B.pitch), r=v+j*B.pitch;
        const j0=mod(j,B.n),j1=mod(j+1,B.n);
        if(!b.removed?.has(j0)&&w[0]-r<high){
          high=w[0]-r;h=[i,j0];
        }
        if(!b.removed?.has(j1)&&w[1]-r-B.pitch>low){
          low=w[1]-r-B.pitch;l=[i,j1];
        }
      }
    }
    return {low,high,l,h};
  };
}

// Clock a free follower once at installation, keeping the engraved zero
// where it is. This centres the actual available gap for the two profiles.
export function clock(a,b){
  const dir=direction(a.xy,b.xy),u=(a.phase-dir)/a.rim.pitch;
  b.phase=mod(dir+180+(.5-u)*b.rim.pitch,b.rim.pitch);
  const fn=coupling(a,b);
  const {low,high}=fn(0,0);
  if(low>high+1e-9||!isFinite(high-low))throw Error('No gap at installation of '+a.name+' with '+b.name);
  b.phase=mod(b.phase+(low+high)/2,b.rim.pitch);
  return high-low;
}
