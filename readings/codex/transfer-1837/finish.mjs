import fs from 'node:fs';
import {geometry,table,envelope,rad} from '../../../machines/transfer-1837/mesh.mjs';
const m=JSON.parse(fs.readFileSync(new URL('observed.json',import.meta.url)));
const base=structuredClone(m.rows);
const rows=m.rows;
const pairs=[['A','G',3],['A','J',3],['J','L-fine',2.4],['G','S-fine',2.4],['L-broad','S-broad',3.5]];
const changes={pairs:[],phase:{},relief:{},storey:m.storey};
function thin(b,x) {
  const offset=x/base[b].pitch/rad;
  rows[b].profile=base[b].profile.map(([r,l,h])=>[r,l+offset,h-offset]);
  changes.relief[b]=x;
}
for(const [a,b,d] of pairs){
  // Leave the common A alone. Relieve the second member of each
  // interface, equally at both flanks. Split the broad pair evenly.
  function trial(x,n=216){
    if(a==='L-broad'){thin(a,x/2);thin(b,x/2);}else thin(b,x);
    return table(geometry(m,a,b),n).minWidth;
  }
  const raw=trial(0,720);
  let l=0,h=.04;
  if(raw>=0)h=0;
  else {
    if(trial(h)<0)throw Error('Insufficient tooth stock '+b);
    for(let i=0;i<17;i++){
      const q=(l+h)*.5;
      if(trial(q,i>10?1440:240)<0)l=q;else h=q;
    }
  }
  let x=Math.ceil(h*10000)/10000;
  while(trial(x,2880)<.00001)x+=.0001;
  let gap=trial(x,2880);
  const observed=geometry(m,a,b).d;
  console.log(a,b,'dist',observed,'raw',raw,'inset',x,'gap',gap);
  changes.pairs.push({a,b,d,observed,error:observed-d,rawMinPitch:raw,relief:x,minPitch:gap});
}
// Register all five interfaces at once. Preserve the angles between
// the two courses of each long pinion. No change to measured centres.
function mid(a,b){
  const g=geometry(m,a,b),u=g.xa/g.pa,v=g.xb/g.pb;
  const [l,h]=envelope(g)(u-Math.floor(u));
  return ((l+h)*.5-(u+v-.5-Math.round(u+v-.5)))*g.pb;
}
function put(k,x){
  for(const [name,r] of Object.entries(rows))
    if(name[0]===k)r.phase=base[name].phase+x;
  changes.phase[k]=x;
}
function fit(x){
  put('A',x);
  for(const [a,b] of pairs.slice(0,4)){put(b[0],0);put(b[0],mid(a,b));}
  return mid('L-broad','S-broad');
}
let x=0;
for(let i=0;i<12;i++){
  const y=fit(x);
  if(Math.abs(y)<1e-10)break;
  x-=y*.00001/(fit(x+.00001)-y);
}
console.log('registration',changes.phase,'remaining',fit(x));
m.L.pegs.phase+=changes.phase.L;
// The opposite arm tips on 1 span y=509..550 and 508..551, centred
// near 530. Dog faces pair y=554 with 510, and 588 with 473.
// Register their centres independently on the nominal y=535 hub.
changes.tipRegistrationPx={arms:5,lugs:3.8};
for(const [x,y] of [[m.inner.arms,5],...[...m.inner.lugs].map(q=>[q,3.8])])for(const point of x)point[1]+=y/m.plate1Scale;
m.inner.park=.65;
const lock=rows.lock;
m.wedge={azimuth:lock.phase-81,root:lock.profile[0][0],outside:lock.profile.at(-1)[0]+.03,
         slope:.18,thickness:.1,source:'Ours. Radially inserted point with straight sides.'};
changes.inferences=[
'Centre opposed tips on the hub of Plate 1. The raw offsets admit no common parking angle.',
'Whole wheels are mounted at the recorded phases. The broad to fine phase is preserved on L and S.',
'Far end of L repeats its measured broad row. S has a single broad course.',
'Pegs use the pointed axial section and 14 equally spaced bores at their mean radius. Shaft held against rotation.',
'Wedge, control order and free sliding constraints are ours. See the report for the contact approximations.'
];
// The all-pairs check caught two conflicts outside the working meshes.
// The idle selector must clear a moving lock point at ANY phase.
const limit=Math.min(...['J','G'].map(k=>geometry(m,'A',k).d-rows[k].profile.at(-1)[0]));
const trim=Math.floor(limit*10000)/10000;
const crown=lock.profile.at(-1);
changes.lockTip={observed:crown[0],limit,working:trim};
if(trim<crown[0]){
  let j=0;
  while(lock.profile[j+1][0]<trim)j++;
  const [a,b]=lock.profile.slice(j,j+2),f=(trim-a[0])/(b[0]-a[0]);
  lock.profile.splice(j+1,Infinity,[trim,...[1,2].map(k=>a[k]+(b[k]-a[k])*f)]);
}
m.wedge.outside=trim+.03;
// Make the bore enclose the entire print of the eccentric carrier, even
// between vertices of the 96-sided preview of the turned bore.
const swept=Math.max(...m.L.pegs.fork.map(x=>Math.hypot(...x)));
const bore=Math.ceil(1e4*swept/Math.cos(Math.PI/96))/1e4;
changes.bore={observed:m.radii.L,swept,working:bore};
m.radii.L=bore;
m.boundary={upperL:true,source:'Foot of upper L, Plate 10 at the top frame. Repeat its peg coupling. No sixth register.'};
m.lead={short:.205,inner:.25,tipReduction:10/186,source:'Linear flank taper to the central ridge on J and G and the point on A. Axial extent as measured.'};
const p=m.L.pegs;
// The pegs are on a stationary shaft at this measured azimuth.
p.fixed=p.phase;
for(const r of Object.values(rows)) if(r.profile.some(([_,a,b])=>b<=a))throw Error('Flank vanished');
function write(name,data) {
  fs.writeFileSync(new URL('../../../machines/transfer-1837/'+name,import.meta.url),JSON.stringify(data,
    (_,v)=>typeof v==='number'?+v.toFixed(9):v,name==='model.json'?0:2)+'\n');
}
write('model.json',m);
write('changes.json',changes);
