// Installation. Nothing here knows a division problem, a chosen station
// or a sequence of answers. Dimensions labelled as trials in the report.
import {survey} from './survey.mjs';
import {rim,polar,span,clock,mod,rad} from './flanks.mjs';
import {indexer} from './indexer.mjs';

export const stations=Array.from({length:9},(_,i)=>i+1);
const kinds=['trial','original','recut'];
export function sets({teeth=260,style='trial',trim=.020,pressure=12,relief=.004,addendum=.95,slices=14}={}){
  if(!Number.isInteger(teeth)||teeth<250||teeth>270||!kinds.includes(style))throw RangeError('Bad wheel set');
  const fresh=style==='recut',cut=fresh?'recut':'measured';
  const reg=rim(40,{cut,slices,relief}),short=rim(20,{cut,slices,relief});
  const idle=rim(32,{cut,trim:style==='trial'?trim:0,slices,relief});
  const output=rim(32,{cut,slices,relief});
  const middle=rim(teeth,{cut:'recut',pressure:fresh?20:pressure,addendum:fresh?1:addendum,relief,slices});
  return {reg,short,idle,output,middle};
}

// Retain teeth by BODY azimuth, measured from the initial position.
// Aim the arc at the largest empty gap. The mask is installed only after
// clocking the complete wheels, just as when removing a single tooth.
function cutSector(C,sites,sector,order){
  if(!sector)return;
  const angles=sites.map(v=>mod(v,360)).sort((a,b)=>a-b);
  let largest=-1,end;
  for(let i=0;i<angles.length;i++){
    const gap=mod(angles[i]-angles.at(i-1),360);
    if(gap>largest){largest=gap;end=angles[i];}
  }
  const pitch=C.rim.pitch,travel=18*pitch;
  const specs={
    short:[end-travel,travel],
    neutral:[end,360-largest],
    forward:[end-travel-2*pitch,360-largest+travel+4*pitch],
    both:[end-travel-2*pitch,360-largest+2*travel+4*pitch],
  };
  if(sector==='patches'||sector==='drop'){
    const arcs=sites.map((site,index)=>{
      const extra=(2*(order[index]??9)+2)*pitch;
      return [site-extra,2*extra];
    });
    if(sector==='patches'){
      C.arcs=arcs;
      for(let i=0;i<C.rim.n;i++)if(!arcs.some(([a,w])=>mod(i*pitch+C.phase-a,360)<=w))
        C.removed.add(i);
      return;
    }
    // A continuous sector starts at one of the interval beginnings.
    const options=arcs.map(([a])=>[a,Math.max(...arcs.map(([b,w])=>mod(b-a,360)+w))]);
    specs.drop=options.sort((a,b)=>a[1]-b[1])[0];
  }
  const arc=typeof sector==='string'?specs[sector]:sector;
  if(!Array.isArray(arc)||arc.length!==2||!arc.every(Number.isFinite)||!(arc[1]>0&&arc[1]<=360))
    throw RangeError('Bad sector');
  C.sector=[...arc];
  for(let i=0;i<C.rim.n;i++)if(mod(i*pitch+C.phase-arc[0],360)>arc[1])C.removed.add(i);
}

export function mount(options={}){
  const {anchor=9,order=stations,sector=null,paddle={},removed={},spans={},phaseC=0,
         moveR=0,clocking={},shifts={}}=options;
  if(![9,1].includes(anchor)||order.length!==9||!stations.every(k=>order.includes(k))||
     !Number.isFinite(phaseC)||!Number.isFinite(moveR))throw RangeError('Bad placement');
  const {reg,short,idle,output,middle}=sets(options),index=indexer(paddle);
  const h=survey.heights,z=survey.sites[anchor-1];
  const body={},pairs=[];
  function install(name,rim,xy,bands,from){
    const shift=shifts[name]??[0,0];
    if(shift.length!==2||!shift.every(Number.isFinite))throw Error('Bad centre adjustment');
    const v=body[name]={name,rim,xy:[xy[0]+shift[0],xy[1]+shift[1]],z:[...bands],
      phase:from?0:phaseC,angle:0,lift:0,removed:new Set()};
    if(from)clock(body[from],v);
    return v;
  }
  const C=install('C',middle,[0,0],h.C);
  const radius=middle.n/20, centers=radius+1.6;
  for(const [i,direction] of survey.sites.entries()){
    const k=order[i];
    const j=install('J'+k,idle,polar(centers,direction),h.J,'C');
    install('T'+k,reg,polar(spans.JT??3.6,direction,j.xy),h.T,j.name);
  }
  const alpha=install('alpha',idle,polar(centers,z+survey.receiver),h.alpha,'C');
  const A=install('A',reg,polar(spans.alphaA??3.6,z+survey.receiver,alpha.xy),h.A,'alpha');
  const M=install('M',short,polar(radius+1,z+survey.indexer),h.C,'C');
  const L={name:'L',xy:polar(index.d,z+survey.driver,M.xy),z:[...h.L],angle:-90,lift:0};
  const angle=z+survey.mean, offset=Math.asin(1/3)/rad;
  const G=install('G',short,polar(3,angle+offset,A.xy),h.G,'A');
  const R=install('R',short,polar(3,angle-offset,A.xy),h.R.map(v=>v+moveR),'G');
  // Trial outlet. A separate stand with one demonstration wheel Q.
  // Its S also supplies the measured movement for the earlier register.
  const exit=angle-offset;
  const S=install('S',output,polar(2.605,exit,R.xy),[.62,1.05],'R');
  const H=install('H',short,polar(2.605,exit,S.xy),[.63,1.07],'S');
  install('Q',reg,polar(3,exit,H.xy),[.61,1.04],'H');
  cutSector(C,[...survey.sites,z+survey.receiver,z+survey.indexer],sector,order);
  for(const [k,v] of Object.entries(clocking)){
    if(!body[k]||!Number.isFinite(v))throw Error('Bad alteration of tooth phase');
    body[k].phase+=v;
  }
  for(const [k,list] of Object.entries(removed)){
    if(!body[k]||!Array.isArray(list))throw Error('Unknown wheel');
    for(const n of list){
      if(!Number.isInteger(n)||n<0||n>=body[k].rim.n)throw Error('Bad tooth number');
      body[k].removed.add(n);
    }
  }
  // Infer all potential contacts from actual centres and outside radii.
  // Height and tooth phase are checked whenever the gears move.
  const wheels=Object.values(body);
  for(let i=0;i<wheels.length;i++)for(let j=i+1;j<wheels.length;j++){
    const a=wheels[i],b=wheels[j];
    if(span(a.xy,b.xy)<a.rim.outside+b.rim.outside)pairs.push([a,b]);
  }
  const bearing=z+survey.driver;
  return {body,L,index,bearing,pairs,wheels};
}
