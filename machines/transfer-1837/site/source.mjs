// Emit the actual section curves, including the opening flares, bevels and
// cropped end bearings. All outlines in scan coordinates, local to the axis.
import {readFileSync} from 'node:fs';
import {pieces,place,section} from '../pieces.mjs';
import {build} from '../machine.mjs';
import {all,each,flat} from './wheels-worker.js';
const json=name=>JSON.parse(readFileSync(new URL('../'+name+'.json',import.meta.url)));
const m={...json('model'),cage:json('cage')}, N=5, H=m.storey;
const pose=build(m,{start:Array.from({length:4},()=>Array(N).fill(0))}).pose();
const rest=Array.from(flat(pose,m)), parts=pieces(m,N);
const bodies=[...each,...all.slice(0,-1),'frame','cap'];
const axes={A0:'A',A1:'A',A2:'A',A3:'A',inner:'A',wedge:'A',Gshaft:'G',Jshaft:'J',c:'S',pegs:'L',frame:'A',cap:'L'};
const axis=Object.fromEntries(bodies.map(b=>[b,m.axes[axes[b]||b]]));
const az=m.wedge.azimuth*Math.PI/180;
const run={storeys:N,bodies,axis,each,all,single:['cap'],slide:{wedge:[Math.cos(az),Math.sin(az)]}};
// The inspection requests fresh sections, before tessellation or union.
if(process.argv[2]==='cuts'){
  const cuts=process.argv.slice(3).map(Number);
  const out=[];
  for(const z of cuts)for(const q of parts){
    const u=place(m,q,pose);
    if(u.z[0]>=z||u.z[1]<=z)continue;
    const b=q.i===N&&q.body==='L'?'cap':q.body;
    const i=b==='cap'?0:q.end&&!q.cage?Math.max(0,Math.min(N-1,Math.floor((z-
       (b==='c'?m.S.z[0]:b==='pegs'?-47/182:0))/H))):Math.min(q.i,N-1);
    const v=section(m,q,z-u.z[0]+q.z[0]);
    out.push({id:bodies.indexOf(b)*N+i,z,centre:u.centre,angle:u.angle,rings:[v.outline,...v.holes]});
  }
  process.stdout.write(JSON.stringify(out));
}else main();

function main(){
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
types.filed=types.A0.filter(v=>v.name!=='b0/0');
for(const k of ['pegs','pegs top'])types['bare '+k]=types[k].filter(q=>!/^peg[01]$/.test(q.name));
console.log(JSON.stringify({types,solids,run,rest}));
}
