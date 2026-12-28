// Use the measured sections of the mill in the transfer viewer's packing format.
import {model} from '../carriage-1836/common.mjs';
import {framed} from '../transfer-1837/common.mjs';
import {place,section,rim} from '../../../machines/transfer-1837/pieces.mjs';
import {all,each,flat} from '../../../machines/transfer-1837/site/wheels-worker.js';
import {layout,pieces,turn} from '../../../machines/mill-1837/layout.mjs';
import {build} from '../../../machines/mill-1837/registers.mjs';
const {m,t,at}=layout(model,framed(),{distance:+process.argv[2]||4}), N=5, H=m.storey;
const pose=build(m,{start:Array.from({length:4},()=>Array(N).fill(0))}).pose();
const rest=Array.from(flat(pose,m)), parts=pieces(m,N);
// The carriage's single S and bridge replace the two superseded bodies.
// The stationary spindle is in tower.pack. The bridge only translates.
const localRing=ring=>ring.map(([x,y])=>turn([x-t.axes.S[0],y-t.axes.S[1]],-at.angle));
for(let i=0;i<N;i++)for(const key of ['S','Slift'])for(const q of t.bodies[key].solids){
  parts.push({name:q.part==='S_big'?'S head':q.part+q.k,i,axis:'S',body:key==='S'?'S':'c',z:q.z,
    outline:localRing(q.outline),holes:q.holes.map(localRing)});
}
const bodies=[...each,...all.slice(0,-1),'frame','cap'];
const axes={A0:'A',A1:'A',A2:'A',A3:'A',inner:'A',wedge:'A',Gshaft:'G',Jshaft:'J',c:'S',pegs:'L',frame:'A',cap:'L'};
const axis=Object.fromEntries(bodies.map(b=>[b,m.axes[axes[b]||b]]));
const az=m.wedge.azimuth*Math.PI/180;
const run={placement:at,storeys:N,bodies,axis,each,all,single:['cap'],slide:{wedge:[Math.cos(az),Math.sin(az)]}};
const solids=[],types={};
function local(q,i,z0){
  const u=place(m,q,pose);
  let [lo,hi]=u.z;
  if(q.end&&!q.cage){
    // Through spindles are cut only at a storey joint. The journals on c
    // and L run below the datum, so make their cut below the datum too.
    const delta=q.body==='c'?m.S.z[0]:q.body==='pegs'?-47/182:0;
    lo=i?i*H+delta:lo;
    hi=i===N-1?hi:(i+1)*H+delta;
  }
  const zs=new Set([lo,hi]);
  const add=z=>zs.add(z+(u.z[0]-q.z[0]));
  if(q.mouth)add(q.lip);
  if(q.shoulder)q.shoulder.forEach(add);
  if(q.cone)add(q.cone[2]);
  if(q.square)for(const k of [0,1]){
    const dz=q.z[k]-q.square[k];
    if(!dz)continue;
    const r=m.rows[q.row];
    const fractions=Array.from({length:16},(_,i)=>i/16);
    // Include the change in slope when a flank reaches a pointed end.
    for(const [,a,b] of r.profile){
      const f=.4999*(b-a)*r.count/(360*q.bevel);
      if(f<1&&f>0)fractions.push(f);
    }
    for(const f of fractions)add(q.square[k]+f*dz);
  }
  const layers=Array.from(zs).sort((a,b)=>a-b).filter((z,k,a)=>!k||z-a[k-1]>1e-8).map(z=>{
    const v=section(m,q,Math.min(q.z[1],Math.max(q.z[0],z-u.z[0]+q.z[0])));
    return {z:z-z0,rings:[v.outline,...v.holes]};
  });
  return {name:q.name,xy:u.centre,angle:u.angle,layers};
}
for(const b of bodies)for(let i=0;i<(b==='cap'?1:N);i++){
  const z=(b==='cap'?N:i)*H;
  const kind=b+(['Gshaft','Jshaft','inner','c'].includes(b)&&!i?' base':
    i===N-1&&['Gshaft','Jshaft','inner','frame','pegs','c'].includes(b)?' top':'');
  if(!types[kind])types[kind]=parts.filter(q=>{
    if(q.i===N&&q.body==='L')return b==='cap';
    return q.body===b&&(q.end&&!q.cage||Math.min(q.i,N-1)===i);
  }).map(q=>local(q,i,z));
  solids.push({b,i,z,kind});
}
// Keep the spare wheel on the very axis used by the damage trial.
run.filedBody='L';
types.filed=structuredClone(types.L);
for(const layer of types.filed.find(v=>v.name==='L head').layers)
  layer.rings[0]=rim(m.rows['L-broad'],0,0);
for(const k of ['pegs','pegs top'])types['bare '+k]=types[k].filter(q=>!/^peg[01]$/.test(q.name));
console.log(JSON.stringify({types,solids,run,rest}));
