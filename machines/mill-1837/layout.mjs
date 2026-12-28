// The only long pinion S in the mill. Local plan, clockwise degrees.
// Source indices and departures are documented in the accompanying README.
import {geometry,table,connection,rad} from '../transfer-1837/mesh.mjs';
import {rim,pieces as registers} from '../transfer-1837/pieces.mjs';
const {sin,cos,hypot,sqrt,min,abs,round}=Math;
const plus=([x,y],[a,b])=>[x+a,y+b];
const polar=(r,a)=>[r*cos(a*rad),r*sin(a*rad)];
export const turn=([x,y],a)=>[x*cos(a*rad)-y*sin(a*rad),x*sin(a*rad)+y*cos(a*rad)];
// The two faces of tooth zero. Pair the samples by radius, from root to tip.
function tooth(t,name,indices) {
  const edge=t.bodies.S.solids.find(q=>q.part===name&&!q.k).outline;
  const [x,y]=t.axes.S;
  const sample=i=>{
    const [u,v]=edge[i],a=u-x,b=v-y;
    return [hypot(a,b),Math.atan2(b,a)/rad+5.625];
  };
  return {count:32,phase:-5.625,profile:indices.map(([i,j])=>{
    const [l,a]=sample(i),[r,b]=sample(j);
    return [(l+r)/2,b,a];
  })};
}
// At assembly choose the tooth space containing the driven axle at
// rest. Centre on its *observed* two walls, not on an ideal ratio.
function index(m,a,b){
  const g=table(geometry(m,a,b),180);
  const {l,h}=connection(g,0,0);
  m.rows[b].phase+=(l+h)/2;
  return g.minWidth;
}
const cache=new WeakMap();
// Fit S, P and D to the upper train of A/046. With the broad wheels
// indexed, the small shaft G sets the final bearing of L (see figures.py).
export function layout(source,original,{distance=4,short=2.605,gs=-52.128,jl=-89,bearing=17.215}={}){
  if(!(distance>0&&short>0)||![distance,short,gs,jl,bearing].every(Number.isFinite))
    throw RangeError('Bad mounting');
  if(source.storey!==original.storey)throw Error('Different storeys');
  let group=cache.get(source);
  if(!group)cache.set(source,group=new WeakMap());
  let map=group.get(original);
  if(!map)group.set(original,map=new Map());
  const key=[distance,short,gs,jl,bearing].join();
  if(map.has(key))return map.get(key);
  const m=structuredClone(original),R=m.rows;
  const S=[0,0],L=[distance,0],G=polar(short,gs),J=plus(L,polar(short,jl));
  // Both short shafts still run on the measured pitch circle of A.
  const x=J[0]-G[0],y=J[1]-G[1],d=hypot(x,y);
  const ag=hypot(...original.axes.G),aj=hypot(...original.axes.J);
  const v=(ag*ag-aj*aj+d*d)/(2*d),h=sqrt(ag*ag-v*v);
  if(!isFinite(h))throw Error('Short shafts out of reach');
  const A=plus(G,[(v*x+h*y)/d,(v*y-h*x)/d]);
  for(const [k,p] of Object.entries({A,G,J,L,S}))m.axes[k]=[p[0]-A[0],p[1]-A[1]];
  const broad=tooth(source,'S_big',[[1,22],[2,21],[3,20],[4,19],[5,18],[6,16],[7,14],[8,13],[9,12],[10,11]]);
  const fine=tooth(source,'S_long',[[1,14],[2,13],[3,12],[4,11],[5,10],[6,9],[7,8]]);
  for(const side of ['S','L']){
    R[side+'-fine']=structuredClone(fine);
    R[side+'-broad']=structuredClone(broad);
  }
  for(const a of ['G','J'])index(m,'A',a);
  index(m,'J','L-fine');index(m,'G','S-fine');
  const theta=fine.phase-R['S-fine'].phase, angle=theta+11.25*round((bearing-theta)/11.25);
  R['S-broad'].phase=broad.phase-angle;
  // A separated pair is a damage test. Set it at the same clocking
  // as the meshing pair before moving the axes apart.
  if(distance>=2*broad.profile.at(-1)[0]){
    const p=m.axes.L;m.axes.L=plus(m.axes.S,[4,0]);index(m,'S-broad','L-broad');m.axes.L=p;
    m.detached=true;
  }else index(m,'S-broad','L-broad');
  const [a,b]=turn(m.axes.S,angle);
  const origin=plus(source.axes.S,[-a,-b]);
  const at={origin,angle,d:distance,bearing:angle,L:plus(origin,turn(m.axes.L,angle))};
  const pegs=m.L.pegs;
  const ratio=16/14;
  pegs.count=16;pegs.orbit*=ratio;
  // Extend only the arms between the bore and the pin centres. Preserve
  // the measured overhang beyond each pin, including the end fillets.
  const span=original.L.pegs.orbit-m.radii.Lshaft;
  pegs.fork=pegs.fork.map(([x,y])=>[x+Math.sign(x)*min(1,Math.max(0,abs(x)-m.radii.Lshaft)/span)*
    (pegs.orbit-original.L.pegs.orbit),y]);
  m.radii.L*=ratio;
  m.lifts.S=source.lifts.S;
  const bodies=source.bodies;
  const solids=bodies.S.solids.map(q=>{
    if(q.k)return q;
    const r=q.part==='S_big'?broad:fine;
    m.S[q.part==='S_big'?'head':'fine']=q.z;
    return {...q,outline:rim(r).map(pt=>plus(pt,source.axes.S))};
  });
  const t={...source,bodies:{...bodies,S:{...bodies.S,solids}}};
  // Keep the carriage bridge, spindle and its eyes only once. The older
  // b rods, their guides and the lifting plate belong to the other design.
  m.cage.parts=m.cage.parts.filter(p=>!['b1','b2','S'].includes(p.axis));
  // S is now on the opposite side of L. Turn the overhanging
  // bracket outwards. Extend the outer cheek by the increase in tip
  // radius, keeping the drawn gap to the foot and the inner thrust faces.
  const growth=broad.profile.at(-1)[0]-original.rows['L-broad'].profile.at(-1)[0];
  for(const p of m.cage.parts)if(p.axis==='L'&&/^L (thrust|outer)/.test(p.name)){
    const reverse=path=>path.map(([x,y])=>[-x+(x < -original.rows['L-broad'].profile.at(-1)[0]?growth:0),-y]);
    p.outline=reverse(p.outline);p.holes=p.holes.map(reverse);
  }
  const result={m,t,at};
  map.set(key,result);
  return result;
}
export function pieces(m,n=5,options){
  return registers(m,n,options).filter(q=>!['b1','b2','S'].includes(q.axis));
}
