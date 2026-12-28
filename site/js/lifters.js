// The only inputs to a stroke are the fitted parts, shaft angles, lifting
// side, stroke and deliberate faults. Decimal arithmetic follows the readout.
import {dimensions as D} from './lifter-data.js';
import {clamp,fitting,mod,rocker} from './rockers.js';

const g=D.gaps, b=D.links;
const distance=([x,y],[a,c])=>Math.hypot(x-a,y-c);

function bearing(k,a,c,loss){
  const gap=distance(a.xy,c.xy);
  if(gap>=2*g.radius) return;
  const travel=a.z-loss-Math.max(0,gap-2*(g.radius-g.bevel));
  if(travel>c.z) {
    c.z=travel;
    c.from=k;
  }
}

export function put(table,h,l) {
  return table.map(mounts=>Object.fromEntries(mounts.map(m=>[m.key,rocker(m,h,l)])));
}

function station(arms,side,z,missing,layout){
  const units=[], upper=[], low=[], high=[], rods={};
  for(const key of ['N','C']){
    const driven=key===side?z:0;
    for(const [tier,letter,list] of [['low','L',low],['high','H',high]]){
      if(key===side && missing===letter) continue;
      const name=key+letter;
      rods[name]={xy:D.rods[key][tier],z:driven};
      list.push(name);
    }
  }
  for(const [name,arm] of Object.entries(arms)){
    rods[name]={xy:arm.eye,z:0};
    (name[1]==='U'?units:upper).push(name);
    if(z>0 && arm.room<2.5-1e-8) throw Error('A lock is between two seats.');
  }
  for(const tier of [units,upper]){
    for(let i=0;i<tier.length;i++) for(let j=0;j<i;j++){
      if(distance(rods[tier[i]].xy,rods[tier[j]].xy)<2*layout.sleeve-1e-8)
        throw Error('The guide sleeves overlap.');
    }
  }
  for(const u of units) {
    for(const h of high) if(distance(rods[h].xy,rods[u].xy)<2*g.radius-1e-8)
      throw Error('A high pin catches a lower wire.');
    for(const k of low) bearing(k,rods[k],rods[u],g.foot);
  }
  let plate=0, head=null;
  for(const t of upper) {
    for(const k of high) bearing(k,rods[k],rods[t],g.direct);
    for(const k of units) bearing(k,rods[k],rods[t],g.split);
    const dz=rods[t].z-g.plate;
    if(dz>plate) {plate=dz; head=t;}
  }
  const route=[];
  for(let key=head;key;key=rods[key].from) route.unshift(key);
  return {arms,rods,plate,head,route};
}

export const profile=[[-8,-b.pin-b.slack],[b.start,-b.pin-b.slack],
  [b.stop,-b.pin+b.travel],[40,-b.pin+b.travel]];

export function shoe(z){
  let y=0;
  for(let i=1;i<profile.length;i++){
    const [x0,y0]=profile[i-1],[x1,y1]=profile[i];
    if(z+b.pin<x0 || z-b.pin>x1) continue;
    const m=(y1-y0)/(x1-x0);
    const x=clamp(z+b.pin*m/Math.hypot(1,m),x0,x1);
    y=Math.max(y,y0+m*(x-x0)+Math.sqrt(Math.max(0,b.pin*b.pin-(x-z)**2)));
  }
  return y;
}

export function receiver(rise,other,phase=0){
  const rear=shoe(other);
  const angle=Math.asin(rear/b.rear);
  const miss=2*b.front*Math.sin(angle/2)-2*b.wire;
  const w=miss<0?Math.max(0,rise-b.gap):0;
  const slide=Math.max(0,w-b.spring), overlap=Math.max(0,slide-b.stand);
  const phaseGap=.5-b.width-Math.abs(phase-Math.round(phase));
  const useful=overlap>=b.bearing-1e-9;
  let collision='';
  if(rear>1e-9 && miss< -1e-9 && rise>=b.gap-1e-9) collision='The arm is still crossing the stem.';
  if(overlap>1e-9 && phaseGap< -1e-9) collision='The teeth meet end to end.';
  if(overlap>b.depth+1e-9) collision='The coupling has bottomed out.';
  return {rear,angle,miss,w,slide,overlap,useful,collision};
}

export function lift(rig,side,z,layout='split',fault={}){
  if(!['N','C'].includes(side) || !Number.isFinite(z) || z<0 || z>33 || rig.length!==9)
    throw Error('Expected nine stations and a valid lift.');
  const bank=rig.map((arms,i)=>{
    const damaged=fault.k===i+1 ? fault : {};
    const zz=Math.max(0,z-(damaged.lag||0));
    return {i:i+1,z:zz,damaged,...station(arms,side,zz,damaged.foot,D.layouts[layout])};
  });
  const first=[],drives=[],moving=[],partial=[],blocked=[];
  for(let i=0;i<bank.length;i++){
    const item=bank[i], next=bank[i+1];
    const donor=next && !next.damaged.pin ? next.plate : 0;
    const out=receiver(item.plate,donor,item.damaged.phase||0);
    Object.assign(item,out,{donor});
    if(item.plate>1e-8) first.push(i+1);
    if(out.w>1e-8) moving.push(i+1);
    if(out.collision) blocked.push(i+1);
    if(out.useful) drives.push(i+1);
    else if(out.overlap>1e-8) partial.push(i+1);
  }
  return {bank,z,side,first,drives,moving,partial,blocked};
}

export function readout(frame) {
  if(frame.blocked.length) throw Error(frame.bank[frame.blocked[0]-1].collision);
  if(frame.drives.length>1) throw Error('Two or more drives are in at once.');
  if(frame.partial.length) throw Error('The teeth barely overlap.');
  return frame.drives[0]||0;
}

export function setup(divisor,layout='split'){
  if(!/^0[1-9][0-9]{1,39}$/.test(divisor)) throw Error('Give a divisor of 2 to 40 figures.');
  const d=BigInt(divisor), H=10n**BigInt(divisor.length-2);
  const tags=Array.from({length:9},(_,i)=>Number(BigInt(i+1)*d/H));
  return {d,H,tags,table:tags.map(tag=>fitting(tag,layout))};
}

const ten=10n;
function positive(a,n){
  return (a%n+n)%n;
}
export function displace(value,multiple,H) {
  return [H,H/ten].map(w=>{
    const a=positive(value,w*ten)/w,b=multiple/w%ten;
    const carry=value<0n ? positive(value,w)+multiple%w>=w : positive(value,w)<multiple%w;
    return Number(value<0n ? (ten-a)%ten-b-BigInt(carry) : b-a+BigInt(carry));
  });
}
const pair = ([h,l])=>10*mod(-h)+mod(-l);

// The calculation here is signed long division. The readout comes only
// from the metal above. The final identity and remainder are checked anew.
export function divide(divisor,dividend,rule='july',layout='split'){
  const n=divisor.length;
  const {d,H,tags,table}=setup(divisor,layout);
  if(!/^\d{3,81}$/.test(dividend) || dividend.length<n || dividend[0]!=='0')
    throw Error('Begin with the aligned dividend.');
  if(!['july','nines'].includes(rule)) throw Error('Choose a reading.');
  const rows=[];
  let p=BigInt(dividend.slice(0,n)), q=0n, r=0n;
  let motion=[-Number(dividend[0])||0,-Number(dividend[1])||0];
  let reason='';
  for(let i=n;i<=dividend.length;i++){
    const display=positive(p,100n*H).toString().padStart(n,'0');
    const negative=p<0n;
    if(pair(motion)!==Number(display.slice(0,2))) throw Error('The shafts and the displayed number disagree.');
    const nines=rule==='nines' && negative;
    const side=negative && !nines?'C':'N';
    const drive=nines ? motion.map(v=>mod(-v)-9) : motion;
    const trial=lift(put(table,...drive),side,D.stroke,layout);
    const k=readout(trial);
    const signed=negative?-k:k;
    const sign=negative?'-':'+';
    q=q*ten+BigInt(signed);
    r=p-BigInt(signed)*d;
    const next=displace(p,BigInt(k)*d,H);
    const front=pair(drive);
    const reading=(side==='C'?100-front:front).toString().padStart(2,'0');
    rows.push({place:rows.length+1,negative,nines,sign,side,k,signed,trial:sign+k,
      display,reading,motion,drive,next,p,q,r,first:trial.first,down:dividend[i]});
    if(r>=d || r< -d){
      reason='There is still a whole divisor to remove.';
      break;
    }
    if(i===dividend.length) break;
    motion=next;
    p=ten*r+BigInt(dividend[i]);
  }
  const correction=r<0n;
  const quotient=correction?q-1n:q, remainder=correction?r+d:r;
  const complete=rows.length===dividend.length-n+1;
  const exact=complete && quotient*d+remainder===BigInt(dividend) && remainder>=0n && remainder<d;
  return {d,H,table,tags,rule,layout,rows,divisor,dividend,complete,
    quotient,remainder,correction,exact,reason};
}

export function formatInput(a,d) {
  const clean=x=>x.trim().replace(/[\s,]/g,'').replace(/^0+(?=\d)/,'');
  const v=clean(a), n=clean(d);
  if(!/^[0-9]{1,80}$/.test(v)) throw Error('Enter a whole dividend of up to 80 digits.');
  if(!/^[1-9][0-9]{1,39}$/.test(n)) throw Error('Enter a positive divisor of 2 to 40 digits.');
  return {d:'0'+n,v:'0'+v.padStart(n.length,'0')};
}
