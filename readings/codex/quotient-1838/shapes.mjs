import assert from 'node:assert/strict';
import {verify} from './check.mjs';
import {rim,coupling,outline,clock,polar,span,mod} from '../../../machines/quotient-1838/flanks.mjs';
import {indexer,clamp,sweeper,peg,seating} from '../../../machines/quotient-1838/indexer.mjs';
import {counter} from '../../../machines/quotient-1838/counter.mjs';
import {mount,sets} from '../../../machines/quotient-1838/mount.mjs';
import {shape,overlap} from '../../../machines/transfer-1837/contact.mjs';
const {min,max,abs,cos,PI}=Math;

// Independent polygon intersection uses the earlier spatial tree and
// segment crossings. The new rotation solver never calls this predicate.
function solid(name,polygon,xy){
  const outline=polygon.map(([x,y])=>[xy[0]+x,xy[1]+y]);
  return shape({part:name,k:0,outline,holes:[]},xy);
}
const body=a=>solid(a.name,outline(a.rim,a.phase,a.removed),a.xy);

function clearance(A,B,d,steps=2048){
  const a={xy:[0,0],phase:0,rim:A},b={xy:[d,0],phase:B.pitch/2,rim:B};
  const move=coupling(a,b);
  let bind=0,least=Infinity,widest=-Infinity,angle=0;
  // This is a measurement of the available gap at each phase, not a drive.
  // Reference the same space on both sides so that travel is easy to compare.
  for(let i=0;i<steps;i++){
    const t=i/steps,{low,high}=move(t*A.pitch,-t*B.pitch);
    const gap=(high-low)/B.pitch;
    if(gap<least){least=gap;angle=t;}
    if(gap<0)bind++;
    widest=max(widest,gap);
  }
  return {driver:A.n,follower:B.n,d,steps,bind,least,widest,angle};
}

function alternatives(){
  const m=sets({style:'original'}),c=sets({style:'recut'}),r=sets();
  const compare=[
    clearance(m.reg,m.idle,3.6),clearance(m.reg,m.idle,3.602448),
    clearance(m.reg,m.idle,3.605544),clearance(m.reg,m.idle,3.625),
    clearance(m.reg,rim(32,{trim:.017}),3.6),clearance(m.reg,r.idle,3.6)];
  for(const [i,t] of compare.entries())assert.equal(t.least<0,i<3);
  const newMiddle=[10,11,12,13,14,15,16,20].map(pressure=>{
    const C=rim(260,{pressure,addendum:.95});
    const old=clearance(C,m.idle,14.6),trial=clearance(C,r.idle,14.6);
    const onM=clearance(C,m.short,14);
    return {pressure,old,trial,onM};
  });
  assert.ok(newMiddle.find(x=>x.pressure===12).trial.least>0);
  assert.ok(newMiddle.find(x=>x.pressure===20).onM.least<0);
  return {compare,newMiddle,newCuts:[clearance(c.reg,c.idle,3.6),clearance(c.middle,c.idle,14.6),
    clearance(c.middle,c.short,14)]};
}

function prove(A,B,d,steps=1024){
  const a={xy:[1,2],rim:A,phase:.781,name:'driver'};
  const b={xy:polar(d,127,a.xy),rim:B,phase:0,name:'follower'};
  clock(a,b);
  const s=body(a),t=body(b),w=coupling(a,b),reverse=coupling(b,a),cached=coupling(a,b,1024);
  let minWidth=1,maxWidth=0,reverseError=0,cacheError=0;
  for(let i=0;i<steps;i++){
    const u=(i+.153)/steps,x=u*A.pitch,y=-u*B.pitch,v=w(x,y),c=cached(x,y);
    const eps=1e-6*B.pitch;
    minWidth=min(minWidth,(v.high-v.low)/B.pitch);
    maxWidth=max(maxWidth,(v.high-v.low)/B.pitch);
    assert.ok(v.high-v.low>2*eps);
    assert.equal(overlap(s,x,t,y+v.low+eps),false);
    assert.equal(overlap(s,x,t,y+v.high-eps),false);
    assert.equal(overlap(s,x,t,y+(v.low+v.high)/2),false);
    assert.equal(overlap(s,x,t,y+v.low-eps),true);
    assert.equal(overlap(s,x,t,y+v.high+eps),true);
    reverseError=max(reverseError,abs(reverse(y+v.low,x).low/A.pitch),abs(reverse(y+v.high,x).high/A.pitch));
    cacheError=max(cacheError,abs(c.low-v.low)/B.pitch,abs(c.high-v.high)/B.pitch);
  }
  assert.ok(cacheError<3e-5&&reverseError<1e-10);
  return {driver:A.n,follower:B.n,d,steps,minWidth,maxWidth,reverseError,cacheError};
}

function regular(){
  const {reg,short,idle,output,middle}=sets(),tests=[];
  for(const [a,b,d] of [[reg,short,3],[short,short,2],[reg,idle,3.6],
                        [middle,idle,14.6],[middle,short,14],[short,output,2.605]]){
    tests.push(prove(a,b,d));
    if(a!==b)tests.push(prove(b,a,d));
  }
  return tests;
}

// Approximate the circular ends finely for this independent test. Make
// real polygons of the paddle and the open radial grooves. No gear ratio.
function arc(r,l,h){
  const points=[],n=Math.ceil(abs(h-l)/.055);
  for(let i=0;i<=n;i++)points.push(polar(r,l+(h-l)*i/n));
  return points;
}
function paddle(spec){
  const g=indexer(spec),m=[];
  for(let k=0;k<g.slots;k++){
    const t=g.pitch*k,p=g.pitch/2-g.gap;
    m.push(...arc(g.radius,t-p,t+p),...arc(g.floor,t+p,t+g.pitch-p));
  }
  const s=solid('M',m,[0,0]);
  const t=solid('L',[...arc(g.reach,180-g.half,180+g.half),...arc(.45,180+g.half,180-g.half)],[g.d,0]);
  let samples=0,minRoom=1e6;
  for(let i=0;i<180;i++){
    const a=(i/179*2-1)*(g.entry+g.half-.25);
    const v=g.contact(a,-g.pitch/2);
    // Use the midline to stay on one pair of faces throughout.
    const b=g.contact(a,-g.pitch/2-(v.beta[1]+v.beta[0])/2);
    assert.ok(b&&b.high>b.low);
    minRoom=min(minRoom,b.high-b.low);
    const e=.002;
    assert.equal(overlap(s,b.low+e,t,a),false);
    assert.equal(overlap(s,b.high-e,t,a),false);
    assert.equal(overlap(s,b.low-e,t,a),true);
    assert.equal(overlap(s,b.high+e,t,a),true);
    samples++;
  }
  let mAngle=0;
  for(let i=-9000;i<=27000;i++){
    const v=g.contact(i/100,mAngle);
    if(v)mAngle=clamp(mAngle,v.low,v.high);
  }
  return {width:g.width,slots:g.slots,gap:g.gap,ends:g.offsets,
    sweepLimit:2*g.extreme,firstTurn:mAngle,samples,minRoom};
}

function arms(){
  let starts=0,contacts=0,failures=0;
  for(const sense of [1,-1])for(let n=0;n<10;n++)for(const r of [-2,-1,0,1,2]){
    let v=-sense*n*18+r*180;
    const arm=sweeper(v,sense);
    starts++;
    for(let i=0;i<=340;i++){
      const a=arm.start+(arm.end-arm.start)*i/340;
      const {low,high}=arm.limits(a);
      const old=v;
      v=clamp(v,low,high);
      const d=min(span(polar(peg.track,-sense*a),polar(peg.track,v)),
                  span(polar(peg.track,-sense*a),polar(peg.track,v+180)));
      const e=d-peg.radius-peg.pin;
      if(e<-1e-9)failures++;
      if(abs(old-v)>1e-10){
        assert.ok(abs(e)<1e-9);
        contacts++;
      }
    }
    assert.ok(abs(v-180*r)<1e-9);
  }
  assert.equal(failures,0);
  assert.throws(()=>seating(9,18,5,0),/rim/);
  assert.throws(()=>sweeper(0,-1,{...peg,overtravel:15}),/sweep/);
  return {starts,contacts,failures};
}

function inMotion(options={}){
  const rig=mount(options),solids={};
  for(const a of rig.wheels)solids[a.name]=body(a);
  const links=rig.pairs.map(([a,b])=>({a,b,last:null}));
  let samples=0,frames=0,contacts=0,broken=0;
  let previous={};
  // No tolerancing on whole wheel poses. Perturb one angle in both
  // directions to distinguish a floating-point touch from penetration.
  function inspect({a:angles,z,contacts:touch,stage}){
    frames++;
    for(const link of links){
      const {a,b}=link,x=a.name,y=b.name;
      const lo=max(a.z[0]+(z[x]??0),b.z[0]+(z[y]??0));
      const hi=min(a.z[1]+(z[x]??0),b.z[1]+(z[y]??0));
      if(lo>=hi-1e-10){link.last=null;continue;}
      const u=angles[x],v=angles[y];
      if(link.last&&previous[x]===u&&previous[y]===v)continue;
      link.last=true;
      const e=b.rim.pitch*1e-6;
      const hard=overlap(solids[x],u,solids[y],v-e);
      const soft=overlap(solids[x],u,solids[y],v+e);
      samples++;
      if(hard&&soft)broken++;
      if(touch.some(([a,b])=>a===x&&b===y||a===y&&b===x)){
        // A push must leave the wheels at the instant of contact.
        assert.notEqual(hard,soft,stage+' '+x+'-'+y);
        contacts++;
      }
    }
    previous=angles;
  }
  const q=counter({...options,record:inspect});
  q.setup();
  const first=q.place(4,.564);
  const next=q.place(4,0);
  assert.equal(broken,0,'Finite intersection between solid wheels');
  return {frames,samples,contacts,broken,digits:[first.quotient,next.quotient]};
}

const data={alternatives:alternatives(),regular:regular(),arms:arms(),
  ends:[paddle({}),paddle({spacing:180}),paddle({slots:10,ends:1}),
        paddle({width:.24,gap:4.95,spacing:180}),paddle({width:.24,gap:4.95,slots:10,ends:1})],
  moving:inMotion(),twoTeeth:inMotion({removed:{Q:[24,25]}})};
console.log(data.moving,data.twoTeeth);
verify('shapes.json',data,8);
console.log('Polygon contacts verified across '+data.regular.reduce((s,v)=>s+v.steps,0)+' mesh phases.');
