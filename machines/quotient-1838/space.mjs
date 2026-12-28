// Envelopes of the parts represented in the counter experiment. Each is
// the union over every permitted lift. Separate the independent layers
// below M and the small wheel on the same shaft.
import {span} from './flanks.mjs';
import {survey} from './survey.mjs';
import {overlap,peg} from './indexer.mjs';

export const shafts={C:.75,M:.25,L:.31,J:.3125,T:.62,alpha:.33,A:.62,G:.44,R:.37,S:.38,H:.36,Q:.62};
export const sweeps={T:1.602,A:1.617,Q:1.041};
const kind=k=>k.replace(/[1-9]$/,'');
export const mouthRadius={C:10.1,T:.86,A:.86,Q:.86,G:.71,H:.71,S:1.26,J:1.27,M:.73};

export function space(rig,{lift=.56,raise=.56,lower=-.35}={}){
  const components=[];
  const point=(k,role,r,z,motion=0)=>{
    const axis=k==='L'?rig.L:rig.body[k];
    if(!Number.isFinite(r)||r<=0||!(z[1]>z[0]))throw Error('Missing clearance data on '+k);
    components.push({axis:k,role,r,z:[...z],motion,xy:axis.xy,
      envelope:[z[0]+Math.min(motion,0),z[1]+Math.max(motion,0)]});
  };
  for(const v of rig.wheels){
    const k=v.name,t=kind(k),motion={J:lift,G:raise,H:-.60}[t]??0;
    point(k,'gear',v.rim.outside,v.z,motion);
    point(k,'shaft',shafts[t],[-.50,2.95]);
    if(t==='T'||t==='A')point(k,'foot',survey.outer['foot'+t],[.20,v.z[0]]);
    if(t in sweeps)point(k,'sweep',peg.track+Math.max(peg.pin,peg.radius),[sweeps[t],sweeps[t]+.72]);
    if(t in mouthRadius)point(k,'seating ring',mouthRadius[t]+.10,[v.z[1],v.z[1]+.17],motion);
  }
  point('M','slots',rig.index.radius,survey.heights.M);
  point('L','shaft',shafts.L,[-.5,2.95]);
  point('L','paddle',rig.index.reach,survey.heights.L,lower);
  // Distances only bound contact between different axes. Internal bores,
  // frame, linkages and where a lock is driven from require their own design.
  const tests=[],contacts=[];
  for(const [i,a] of components.entries())for(const b of components.slice(i+1)){
    if(a.axis===b.axis)continue;
    const radial=span(a.xy,b.xy)-a.r-b.r,vertical=-overlap(a.envelope,b.envelope);
    const clearance=Math.max(radial,vertical);
    const label=a.axis+' '+a.role+' / '+b.axis+' '+b.role;
    if(clearance<=0&&(a.role==='gear'&&b.role==='gear'||a.role==='slots'&&b.role==='paddle'))
      contacts.push(label);
    else tests.push({label,radial,vertical,clearance});
  }
  tests.sort((a,b)=>a.clearance-b.clearance);
  return {components,contacts,tests};
}
