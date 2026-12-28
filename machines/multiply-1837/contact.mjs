// Pitch is used for labelling adjacent spaces only. Both limits of free
// motion come from vertex-on-edge events on the actual polygonal rows.
import {tooth,rad} from '../transfer-1837/mesh.mjs';
import {rim} from '../transfer-1837/pieces.mjs';
import {shape,overlap,boundary} from '../carriage-1836/contact.mjs';
const {cos,sin,atan2,hypot,sqrt,min,max,abs,round,floor}=Math;
export function placement(t,w,d=3.81,bearing=-5.774,back=101){
  if(!(d>0)||![d,bearing,back].every(Number.isFinite))throw RangeError('Bad mounting');
  if(t.storey!==w.storey)throw Error('Different storey heights');
  const [x,y]=t.axes.S,[u,v]=w.axes.L;
  const angle=bearing+180-back, a=angle*rad;
  const L=[x+d*cos(bearing*rad),y+d*sin(bearing*rad)];
  const origin=[L[0]-u*cos(a)+v*sin(a),L[1]-u*sin(a)-v*cos(a)];
  return {d,bearing,back,angle,L,origin};
}
export function broad(t){
  return t.bodies.S.solids.find(q=>q.part==='S_big'&&q.k===0);
}
export function missing(t,k){
  const q=broad(t),[x,y]=t.axes.S;
  // Tooth 0 straddles -5.625 degrees at rest, numbering clockwise.
  const path=q.outline.filter(([a,b])=>{
    const f=atan2(b-y,a-x)/rad;
    return ((round((f+5.625)/11.25)-k)%32!==0 || hypot(a-x,b-y)<1.86);
  });
  const solids=t.bodies.S.solids.map(s=>s===q?{...q,outline:path}:s);
  return {...t,bodies:{...t.bodies,S:{...t.bodies.S,solids}}};
}
export function solids(t,w,place,cutL){
  const q=broad(t), {L,angle}=place;
  const r=rim(w.rows['L-broad'],0,cutL);
  const a=shape(q,t.axes.S);
  const b=shape({outline:r.map(([x,y])=>[x+L[0],y+L[1]]),holes:[]},L);
  return (s,l)=>overlap(a,s,b,l+angle);
}
function edge([x,y],[u,v]){
  const dx=u-x,dy=v-y,k=dx*dx+dy*dy,h=dx*x+dy*y;
  const r=x*x+y*y, f=k?max(0,min(1,-h/k)):0;
  return {x,y,dx,dy,k,h,r,lo:r+f*(2*h+f*k),hi:max(r,u*u+v*v),phi:atan2(y,x)/rad};
}
function edges(path){
  return path.map((p,i)=>edge(p,path[(i+1)%path.length])).filter(q=>q.k>1e-20);
}
export function profile(t,w,place){
  const {d,bearing,back}=place, q=broad(t), row=w.rows['L-broad'];
  if(min(q.z[1],w.L.head[1])<=max(q.z[0],w.L.head[0]))throw Error('Rows miss in height');
  const [X,Y]=t.axes.S, A=edges(q.outline.map(([x,y])=>[x-X,y-Y]));
  const B=edges(tooth(row));
  const left=max(...A.map(p=>sqrt(p.hi))),right=max(...B.map(p=>sqrt(p.hi)));
  if(d>=left+right)return null;
  if(d<sqrt(min(...A.map(p=>p.lo)))+right || d<left+sqrt(min(...B.map(p=>p.lo))))
    throw Error('A tip bottoms at '+d);
  const pb=360/row.count, pa=360/32, zero=back-row.phase;
  const index=round(zero/pb-.5);
  const side=A.filter(q=>q.hi>=(d-right)**2);
  const near=B.filter(q=>q.hi>=(d-left)**2);
  // Tested vertices and line segments are in the frame of L, with
  // its local x-axis pointing back at S. Keep all 32 distinct teeth.
  return function limits(s){
    const c=cos((s-bearing)*rad),h=sin((s-bearing)*rad);
    let lo=-Infinity,hi=Infinity;
    for(const a of side){
      const x=d-a.x*c+a.y*h, y=-a.x*h-a.y*c;
      const dx=-a.dx*c+a.dy*h, dy=-a.dx*h-a.dy*c;
      const r=x*x+y*y,H=dx*x+dy*y, f=min(1,max(0,-H/a.k));
      const low=r+f*(2*H+a.k*f), high=max(r,r+2*H+a.k);
      if(low>right*right+1e-12)continue;
      const relative=atan2(-y,d-x)/rad;
      const j=round((relative-s)/pa);
      const offset=zero-(index-j)*pb;
      const angle=atan2(y,x)/rad+offset;
      for(const b of near){
        if(r>=b.lo-1e-13&&r<=b.hi+1e-13){
          const z=sqrt(max(0,b.h*b.h-b.k*(b.r-r)));
          for(let sign=-1;sign<=1;sign+=2){
            const u=(-b.h+sign*z)/b.k;
            if(u< -1e-9||u>1+1e-9)continue;
            const v=angle-atan2(b.y+u*b.dy,b.x+u*b.dx)/rad;
            lo=max(lo,v-pb);hi=min(hi,v);
          }
        }
        if(b.r>=low-1e-13&&b.r<=high+1e-13){
          const z=sqrt(max(0,H*H-a.k*(r-b.r)));
          for(let sign=-1;sign<=1;sign+=2){
            const u=(-H+sign*z)/a.k;
            if(u< -1e-9||u>1+1e-9)continue;
            const v=offset+atan2(y+u*dy,x+u*dx)/rad-b.phi;
            lo=max(lo,v-pb);hi=min(hi,v);
          }
        }
      }
    }
    return [lo,hi];
  };
}
// In a damaged row the next available tooth may be a whole pitch away.
// Never pull a follower across empty space. Search from its previous pose.
function direct(hit){
  function move(a,b,last,reverse){
    const f=v=>reverse?hit(a,v):hit(v,a);
    if(!f(b))return b;
    const target=b-Math.sign(a-last)*1.25;
    const x=boundary(f,b,target,.025,1e-7);
    if(x===null)throw Error('Blocked at missing tooth');
    return x;
  }
  return {S:(l,s,last)=>move(l,s,last,false),L:(s,l,last)=>move(s,l,last,true)};
}
const cache=new WeakMap();
export function pair(t,w,place,{cutL,cutS,samples=720}={}){
  if(!Number.isInteger(samples)||samples<32||samples>5760)throw RangeError('Bad sampling count');
  if(cutL!=null||cutS!=null)return direct(solids(t,w,place,cutL));
  const row=w.rows['L-broad'];
  let byRow=cache.get(t);
  if(!byRow)cache.set(t,byRow=new WeakMap());
  let map=byRow.get(row);
  if(!map)byRow.set(row,map=new Map());
  const key=[place.d,place.bearing,place.back,samples].join();
  if(map.has(key))return map.get(key);
  const exact=profile(t,w,place);
  if(!exact)return {S:(l,s)=>s,L:(s,l)=>l};
  const n=32*samples,step=360/n;
  const low=new Float64Array(n+1),high=new Float64Array(n+1);
  let minPlay=Infinity,maxPlay=0,reversals=0;
  for(let i=0;i<=n;i++){
    const [l,h]=exact(i*step);
    if(!isFinite(l+h)||l>h)throw Error('S / L bind at '+(i*step)+' degrees');
    low[i]=l;high[i]=h;
    minPlay=min(minPlay,h-l);maxPlay=max(maxPlay,h-l);
    if(i&&(l>low[i-1]||h>high[i-1]))reversals++;
  }
  if(low[0]>0||high[0]<0)throw Error('S / L foul at rest');
  const period=low[0]-low[n];
  function wall(v,s){
    const k=floor(s/360),x=(s-360*k)/step,i=min(n-1,floor(x));
    return v[i]+(x-i)*(v[i+1]-v[i])-k*period;
  }
  function S(l,s){
    const a=wall(low,s), b=wall(high,s);
    if(l>=a-1e-9&&l<=b+1e-9)return s;
    const v=l<a?low:high;
    // Invert the approached flank from the old S angle. When the wall
    // doubles back, stop at the very first free point on that side.
    const dir=l<a?1:-1;
    let x=s, y=dir===1?a:b;
    for(let i=0;i<Math.ceil(1.3/step);i++){
      const next=(dir===1?floor(x/step+1e-7)+1:Math.ceil(x/step-1e-7)-1)*step;
      const z=wall(v,next);
      if((z-l)*dir<=0)return x+(next-x)*(l-y)/(z-y);
      x=next;y=z;
    }
    throw Error('No local release of S');
  }
  const fitted={S,L:(s,l)=>max(wall(low,s),min(l,wall(high,s))),
    low,high,step,exact,minPlay,maxPlay,reversals};
  map.set(key,fitted);
  return fitted;
}
