// Cam synthesis and roller contact. The two paths meet only at the rim.
// All bearings are relative to one shaft in the plan. Positive y is down.
import {dimensions as D} from './lifter-data.js';

export const plus = ([x,y],[a,b]) => [x+a,y+b];
export const minus = ([x,y],[a,b]) => [x-a,y-b];
export const scale = ([x,y],t) => [t*x,t*y];
const dot = ([x,y],[a,b]) => x*a+y*b;
const length = ([x,y]) => Math.hypot(x,y);
const normalise = a => scale(a,1/length(a));
const left = ([x,y]) => [-y,x];
export const mod = (x,n=10) => (x%n+n)%n;
export const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
export function rotate([x,y],angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [x*c-y*s,x*s+y*c];
}
export const swing = (point,pivot,angle) => plus(pivot,rotate(minus(point,pivot),-angle));
export const centre = (arm,s) => swing(arm.eye,arm.pivot,s*arm.step);

function outline(key,n,t,gain,r) {
  const b=D.bearings[key];
  const mark = i => key==='NB' ? (i===0?1:i===9?0:2) :
                    key==='CB' ? (i===0?1:i===1?2:0) : +(i<n);
  const i=Math.floor(t), a=mark(mod(i)), e=mark(mod(i+1));
  const span=1-2*D.tool.dwell;
  const f=clamp((t-i-D.tool.dwell)/span,0,1);
  let x,v;
  if(f<.25) {x=f*f/.375;v=2*f/.375;}
  else if(f>.75) {x=1-(1-f)**2/.375;v=2*(1-f)/.375;}
  else {x=(f-.125)/.75;v=1/.75;}
  const u=a+(e-a)*x, du=(e-a)*v/span, pitch=D.tool.pitch*gain;
  const p=swing(b.roller0,b.pivot,b.step*u);
  const normal=normalise(plus(scale(p,pitch),scale(minus(p,b.pivot),b.step*du)));
  return rotate(minus(p,scale(normal,r)),-pitch*t);
}

const disks=new Map();
export function tool(key,n=1,gain=1) {
  const id=key+'/'+n+'/'+gain;
  if(disks.has(id)) return disks.get(id);
  const b=D.bearings[key], pitch=D.tool.pitch*gain;
  const radius=b.span===2 && gain===1 ? D.tool.small : D.tool.radius;
  const points=Array.from({length:40*D.tool.cuts/gain},(_,i)=>
    outline(key,n,i/D.tool.cuts,gain,radius));
  const edges=points.map((a,i)=>{
    const d=minus(points[(i+1)%points.length],a);
    if(dot(left(a),d)>=0) throw Error('A cam cutter has doubled back.');
    return {a,v:normalise(d),w:length(d)};
  });
  const result={radius,points,edges,b,pitch,neighbours:new Map(),readings:new Map()};
  disks.set(id,result);
  return result;
}

// Solve the limiting contact on an arc of motion. At an edge intersect
// the arc with a parallel line. At a corner intersect the two circles.
// At no point does this calculation see the table or a desired digit.
export function bearingAt(disk,turn) {
  const {radius:r,b,pitch,neighbours,edges,readings}=disk;
  turn=mod(turn);
  const saved=readings.get(turn);
  if(saved) return saved;
  const angle=pitch*turn;
  const c=rotate(b.pivot,-angle), v=rotate(minus(b.roller0,b.pivot),-angle);
  const R=length(v);
  const mid=swing(b.roller0,b.pivot,b.step*b.span/2);
  const reach=R*(b.span/2+.30)*Math.abs(b.step)+r;
  const index=Math.round(turn*4);
  if(!neighbours.has(index)){
    const p=rotate(mid,-pitch*index/4);
    neighbours.set(index,edges.filter(e=>length(minus(e.a,p))<=reach+e.w+length(mid)*pitch/8+1e-8));
  }
  let best=-.30, result;
  const keep=(p,s)=>{
    const d=minus(p,c);
    const u=-Math.atan2(dot(left(v),d),dot(v,d))/b.step;
    if(u<best || u>b.span+.3) return;
    const velocity=scale(left(d),-b.step);
    const transmit=dot(minus(p,s),velocity)/r/length(velocity);
    if(transmit<=1e-9) return;
    best=u;
    result={position:b.origin+Math.sign(b.step)*u,roller:rotate(p,angle),
      point:rotate(s,angle),pressure:Math.acos(clamp(transmit,-1,1))*180/Math.PI};
  };
  for(const {a,v:t,w} of neighbours.get(index)){
    const diff=minus(a,c);
    const n=left(t), h=dot(diff,n)+r, disc=R*R-h*h;
    if(disc>=-1e-8){
      const offset=-dot(diff,t), x=Math.sqrt(Math.max(0,disc));
      for(const s of [offset-x,offset+x]){
        if(s< -1e-8 || s>w+1e-8) continue;
        const q=plus(a,scale(t,s));
        keep(plus(q,scale(n,r)),q);
      }
    }
    const distance=length(diff);
    if(Math.abs(distance-R)<=r+1e-8 && distance>1e-8){
      const axis=normalise(diff), m=(distance**2+R*R-r*r)/(2*distance);
      const h2=Math.sqrt(Math.max(0,R*R-m*m));
      for(const y of [-h2,h2]) keep(plus(plus(c,scale(axis,m)),scale(left(axis),y)),a);
    }
  }
  if(!result) throw Error('The roller has left the working arc.');
  if(Number.isInteger(turn)) readings.set(turn,result);
  return result;
}

// Table setup only. There are ten interchangeable unit sectors, plus
// short cams for the tens. W acts with units. D is the direct wire W′.
export function fitting(tag,layout='split'){
  const {split,gain}=D.layouts[layout];
  const t=Math.floor(tag/10), u=tag%10, c=t+(u!==0?1:0), len=u?11-u:1;
  const mounts=[['NU',10-u,-1],['CU',len,len-1]];
  if(split) mounts.push(['NW',1,t],['ND',1,t+1],['CW',1,-c],['CD',1,-c-1]);
  else mounts.push(['NB',1,t],['CB',1,-c]);
  return mounts.map(([key,n,index])=>({key,n,index,disk:tool(key,n,gain)}));
}

export function rocker(mount,h,l) {
  const {key,disk,index}=mount, unit=key[1]==='U';
  const turn=index+(unit?l:h);
  const contact=bearingAt(disk,turn);
  const arm=D.rods[key[0]][unit?'unit':'ten'];
  const s=contact.position, eye=centre(arm,s);
  const beamAngle=(s-(key[1]==='D'?1:0))*arm.step;
  const rearAngle=(s-disk.b.origin)*arm.step;
  const web=[contact.roller,
    ...(D.elbows[key]||[]).map(p=>swing(p,arm.pivot,rearAngle)),arm.pivot,
    ...(D.bends[key]||[]).map(p=>swing(p,arm.pivot,beamAngle)),eye];
  const slots={W:[-1,0],U:[-1,0],B:[-1,0,1],D:[1,2]}[key[1]];
  const room=Math.max(0,3-155*arm.step*Math.min(...slots.map(v=>Math.abs(s-v))));
  return {key,...contact,eye,web,pivot:arm.pivot,angle:turn*disk.pitch,room};
}
