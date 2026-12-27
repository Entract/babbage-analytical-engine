// Contact of two unrelieved mean rows. Units: inch and pitches except
// fields explicitly in degrees. No data from the fitted motion models.
import fs from 'node:fs';
import {save} from './common.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const lr=read('observed.json').rows['L-broad'];
const sr=read('../../claude/wheels.json').S_big;
const phase=read('../../claude/places.json').S_big;
const {sin,cos,hypot,sqrt,min,max,PI,atan2,abs,floor}=Math;
const polar=(r,a)=>[r*cos(a),r*sin(a)];
const L=wheel(lr.count,[...lr.profile.map(([r,l])=>polar(r,l*PI/180)),
  ...lr.profile.map(([r,_,h])=>polar(r,h*PI/180)).reverse()]);
const S=wheel(sr.teeth,sr.outline.map(([a,r])=>polar((r+phase.dr)/152,a*2*PI/sr.teeth)));
function wheel(n,pts){
  const pitch=2*PI/n;
  // Include the complete chord to the next root. It cannot reach the
  // other wheel once the flank tests start. Keep its inscribed radius.
  const edges=[],vertices=[];
  let R=0,r=Infinity;
  for(let i=0;i<pts.length;i++){
    const [x,y]=pts[i], [u,v]=pts[i+1]??polar(hypot(...pts[0]),atan2(pts[0][1],pts[0][0])+pitch);
    const dx=u-x,dy=v-y,a=dx*dx+dy*dy,h=dx*x+dy*y,t=min(1,max(0,-h/a)),rr=x*x+y*y;
    const low=(x+dx*t)**2+(y+dy*t)**2, high=max(rr,u*u+v*v);
    if(a>0)edges.push({x,y,dx,dy,a,h,rr,low,high});
    vertices.push({rr,b:atan2(y,x)/pitch});
    R=max(R,sqrt(rr)); r=min(r,sqrt(low));
  }
  vertices.sort((a,b)=>a.rr-b.rr);
  return {pitch,pts,edges,vertices,r,R,n};
}
// Every first contact of polygons has at least one vertex on an edge.
// With A fixed at phase u find the left and right limits of B. Contact
// errors e=u+v-1/2, in pitches, stay unwrapped for the whole turn.
function limits(a,b,d){
  const low=(d-b.R)**2,high=b.R*b.R;
  const front=a.edges.filter(p=>p.high>=low-1e-12);
  const corners=b.vertices.filter(p=>p.rr>=(d-a.R)**2-1e-12);
  const steps=256,base=(d-a.R)**2,f=steps/(high-base);
  const strips=Array.from({length:steps+1},(_,i)=>b.edges.filter(q=>q.high>=base+i/f-1e-12&&q.low<=base+(i+1)/f+1e-12));
  const span=Math.acos((d*d+a.R**2-high)/(2*d*a.R))/a.pitch+.51;
  const bounds=[0,0,0,0];
  return u=>{
    let l=-Infinity,h=Infinity,jl,jh;
    for(let j=Math.ceil(-span-u);j<=span-u;j++){
      const k=u+j,c=cos(k*a.pitch),s=sin(k*a.pitch);
      let left=-Infinity,right=Infinity;
      for(const q of front){
        const x=d-c*q.x+s*q.y,y=-s*q.x-c*q.y,rr=x*x+y*y;
        if(rr<=high+1e-13){
          const beta=atan2(y,x)/b.pitch+k;
          // A vertex on an edge of B. Intersect B with the circle
          // about its axis through this vertex. Include both roots.
          for(const e of strips[min(steps,max(0,floor((rr-base)*f)))]){
            if(e.high+1e-13<rr||e.low-1e-13>rr)continue;
            const root=sqrt(max(0,e.h*e.h-e.a*(e.rr-rr)));
            for(let sign=-1;sign<=1;sign+=2){
              const t=(-e.h+sign*root)/e.a;
              if(t< -1e-9||t>1+1e-9)continue;
              const p=beta-atan2(e.y+t*e.dy,e.x+t*e.dx)/b.pitch;
              left=max(left,p-.5);right=min(right,p+.5);
            }
          }
        }
        // B vertex on the rotated edge of A. Binary search the range
        // of radii reached by the segment, including a possible tangent.
        const dx=-c*q.dx+s*q.dy,dy=-s*q.dx-c*q.dy,H=dx*x+dy*y;
        const t=max(0,min(1,-H/q.a)),r1=rr+t*(2*H+t*q.a);
        if(r1>high+1e-13)continue;
        const r2=max(rr,rr+2*H+q.a);
        let begin=0,end=corners.length;
        while(begin<end){const mid=(begin+end)>>1;if(corners[mid].rr<r1-1e-13)begin=mid+1;else end=mid;}
        for(let i=begin;i<corners.length;i++){
          const point=corners[i];
          if(point.rr>r2+1e-13)break;
          const root=sqrt(max(0,H*H-q.a*(rr-point.rr)));
          for(let sign=-1;sign<=1;sign+=2){
            const v=(-H+sign*root)/q.a;
            if(v< -1e-9||v>1+1e-9)continue;
            const p=atan2(y+v*dy,x+v*dx)/b.pitch+k-point.b;
            left=max(left,p-.5);right=min(right,p+.5);
          }
        }
      }
      if(left>l){l=left;jl=j;}
      if(right<h){h=right;jh=j;}
    }
    bounds[0]=l;bounds[1]=h;bounds[2]=jl;bounds[3]=jh;
    return bounds;
  };
}
function pass(a,b,d,n){
  const wall=limits(a,b,d),p=360/b.n;
  let gap=Infinity,total=0,large=-Infinity;
  const sides=[0,1].map(()=>({low:Infinity,high:-Infinity,minRate:Infinity,maxRate:-Infinity,switches:0}));
  for(let i=0;i<=n;i++){
    const e=wall(i/n),play=p*(e[1]-e[0]);
    if(!isFinite(play))return {free:true};
    gap=min(gap,play);large=max(large,play);if(i<n)total+=play;
    for(let k=0;k<2;k++){
      const r=sides[k],error=e[k];
      if(i){
        const rate=1-(error-r.last)*n;
        r.minRate=min(r.minRate,rate);r.maxRate=max(r.maxRate,rate);
        if(r.j!==e[k+2])r.switches++;
      }
      r.low=min(r.low,error);r.high=max(r.high,error);
      r.last=error;r.j=e[k+2];
    }
  }
  // With the positive driver the decreasing upper bound pushes B.
  const drives=sides.map(({low,high,minRate,maxRate,switches})=>({
    carries:gap>=-1e-9&&minRate>0&&switches===1,
    wave:(high-low)*p,minRate,maxRate,switches}));
  return {gap,mean:total/n,large,common:(sides[1].low-sides[0].high)*p,
          minus:drives[0],plus:drives[1]};
}
const bottom=max(L.R+S.r,L.r+S.R),tips=L.R+S.R;
function sweep(d,n){
  const base={d,depth:tips-d};
  if(d<bottom)return {...base,state:'root'};
  const byL=pass(L,S,d,n),byS=pass(S,L,d,n);
  const state=[byL,byS].some(g=>g.free)?'free':
    min(byL.gap,byS.gap)<-1e-9?'bind':
    [byL,byS].every(g=>g.minus.carries&&g.plus.carries)?'drive':'loss';
  return {...base,state,byL,byS};
}

// Both measured orientations are in the axes of their own sheets.
// Put L to the east of S. Test the original angles, then adjust only L.
function entry(d){
  const u=(lr.phase-180)*L.n/360,v=phase.first*S.n/360;
  const fw=limits(L,S,d),bw=limits(S,L,d);
  const e=u+v-.5-Math.round(u+v-.5);
  const [l,h]=bw(v),mid=(l+h)/2,offset=mid-e;
  const [a,b]=fw(u+offset);
  function trial(du,dv){
    let seen=0;
    for(let i=0;i<14;i++)for(let j=0;j<16;j++){
      const x=u+du*28/360+2*i,y=v+dv*32/360-2*j;
      const E=x+y-.5-Math.round(x+y-.5);
      const [left,right]=fw(x),[lo,hi]=bw(y);
      if(left<=E&&E<=right&&lo<=E&&E<=hi)seen++;
    }
    return seen;
  }
  const rotate=offset*360/L.n;
  return {d,asPrinted:trial(0,0),rotateL:rotate,centred:trial(rotate,0),
    Ldegrees:[(l-mid)*360/L.n,(h-mid)*360/L.n],Sdegrees:[(a-mid)*360/S.n,(b-mid)*360/S.n],
    quarterOff:[trial(rotate-.25,0),trial(rotate+.25,0)]};
}
function threshold(lo,hi,n,test){
  while(hi-lo>1e-6){
    const d=(lo+hi)/2;
    if(test(sweep(d,n)))hi=d;else lo=d;
  }
  return [lo,hi];
}
const rows=[];
for(let i=3700;i<=3980;i++){
  const d=i/1000;
  rows.push(sweep(d,720));
}
rows.push(sweep(3.8106,1440));
rows.sort((a,b)=>a.d-b.d);
const good=rows.filter(q=>q.state==='drive');
const first=good[0].d,last=good.at(-1).d;
const common=good.find(q=>min(q.byL.common,q.byS.common)>0).d;
const refinement=[];
for(const n of [1800,7200,28800]){
  const starts=threshold(first-.001,first,n,t=>t.state==='drive');
  const stops=threshold(last-.001,last+.001,n,t=>t.state!=='drive');
  const anyPhase=threshold(common-.001,common,n,t=>min(t.byL.common,t.byS.common)>0);
  refinement.push({n,starts,stops,anyPhase});
  console.log(refinement.at(-1));
}
const final=refinement.at(-1),selected=Math.ceil(final.anyPhase[1]*1000)/1000;
const focus=[final.starts[0],final.starts[1],selected,3.84,3.86,final.stops[0],final.stops[1]].map(d=>sweep(d,28800));
const lift=entry(selected);
const source={L:'observed.json L-broad',S:'wheels.json S_big, places.json dr and first',
  Lvertices:L.pts,Svertices:S.pts,phaseL:lr.phase,phaseS:phase.first};
const summary={bottom,tips,refinement,focus,lift,source,
  pitchUnits:'Mean traced teeth repeated 28 and 32 times. Sample one repeat in each direction and with each driver. Min/max rates are positive for opposed motion and divided by ideal ratio. Angular widths and peak-to-peak errors are on the follower in degrees.'};
for(let i=0;i<rows.length;i++){
  const {d}=rows[i];
  if(abs(d-final.stops[0])<.001||abs(d-final.starts[0])<.001)rows[i]=sweep(d,28800);
}
// Sample each possible contact flank through the full repeat of tooth
// pairings (224 teeth). Keep the phases for independent solid checks.
const probes=[];
for(const [a,b] of [[L,S],[S,L]]) {
  const box=limits(a,b,selected);
  for(const sign of [-1,1])for(let i=0;i<224;i++){
    const u=sign*(i+((i*73+17)%224)/224);
    const [l,h]=box(u),v=.5-u+(sign>0?h:l);
    probes.push([a.n,sign,u,v]);
  }
}
save('mesh28-32.json',{...summary,probes,rows});
console.log(lift,focus[1],focus[2],focus.at(-1));
