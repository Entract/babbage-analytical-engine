// Contacts in the print, degrees clockwise, z up. The machine retains
// continuous angles through successive additions. Only read() decodes them.
import {contacts, boundary, slot, springs, part, depth, overlap, shape, blocked, inset} from './contact.mjs';

export {warningSolids, springTips} from './contact.mjs';

const {min,max,abs,ceil,round}=Math;
const clamp=(v,l,h)=>max(l,min(h,v));
const nearer=(v,w,step)=>v+clamp(w-v,-step,step);
const shared=new WeakMap();

// The side approached is known from the preceding free pose. Search no
// farther than local backlash + one step, never through an entire tooth.
// A direct-mapped cache stores *contact angles* at recurring positions;
// the same actual driver, same tooth flank and direction must match.
function driven(p) {
  const size=131072, at=new Float64Array(size).fill(NaN), edge=new Float64Array(size);
  const hit=p.hit;
  return (a,b,dir)=>{
    const x=a-360*Math.floor(a/360)+dir*360;
    const bin=Math.floor((b-360*Math.floor(b/360))*0.5);
    const i=((Math.imul(round(x*1e6),-1640531527)^Math.imul(bin,1597334677))>>>15);
    const y=edge[i]+360*round((b-edge[i])/360);
    if(abs(at[i]-x)<1e-8 && (y-b)*dir>=0 && abs(y-b)<.75) return y;
    if(!hit(a,b)) return b;
    const out=boundary(t=>hit(a,t),b,b+dir*1.25,.025,.000001);
    if(out===null) blocked(p,a,b);
    at[i]=x; edge[i]=out;
    return out;
  };
}

function closest(f,x,limit=1.5,delta=.02) {
  if(!f(x)) return x;
  let best=null;
  for (const dir of [-1,1]) {
    const y=boundary(f,x,x+dir*(best==null?limit:abs(x-best)),delta);
    if(y!=null) best=y;
  }
  return best;
}
function prepare(model) {
  if(shared.has(model)) return shared.get(model);
  const c=contacts(model), ring=springs(model);
  const stop=model.storey+c.GM.s.z[0]-c.GM.t.z[1];
  if(!c.GM.hit(0,0)) throw Error('Collar misses the sector tube');
  const relieved=shape(inset(part(model,'E_fork',1),.5/152),model.axes.E);
  const p={c,ring,stop,relieved,raw:slot(c.NE),free:slot({...c.NE,t:relieved}),MS:driven(c.MS),SP:driven(c.SP),PD:driven(c.PD)};
  shared.set(model,p);
  return p;
}

function faces(model,c,i,damage) {
  const d=damage && damage.level===i ? damage : {};
  const omit=(name,k)=>d.remove===name && (k==null || d.k===k);
  // For the destructive trials, clip the projecting tongue m
  // at its neck. All other removals are individual solids in model.json.
  const prong=part(model,'E_fork');
  return {
    DN:c.DN.filter((_,k)=>!omit('r',k)),
    prong:omit('m') ? shape({...prong,outline:prong.outline.filter((_,j)=>j<46 || j>72)},model.axes.E) : c.EW.s,
    fixed:d.pinX ? shape(part(model,'W_wire'),model.axes.W,d.pinX) : c.WP[0].s,
    wear:d.shorten||0,
    wires:c.WP.map((p,k)=>omit('wire',k)?null:p.t),
    finger:omit('finger')?null:d.fingerX?shape(part(model,'W_finger'),model.axes.W,d.fingerX):c.WM[0].s,
    pad:omit('pad')?null:c.PW[0].t
  };
}

function digits(a,n) {
  if(!Array.isArray(a) || !n || a.length!==n || !a.every(x=>Number.isInteger(x)&&x>=0&&x<10))
    throw TypeError('Expected '+n+' digits, units first');
}

export function build(model,{first, damage=null, strict=false, record=true, bevels=!strict, relief=!strict}={}) {
  digits(first,first?.length);
  const {c,ring,stop,relieved,raw,free,MS,SP,PD}=prepare(model);
  const limits=relief?free:raw;
  const tongue=relief?relieved:c.NE.t;
  const L=model.lifts, h=model.storey, sense=model.digit;
  const weighted=damage?.counterweight!==false, pull=damage?.springs!==false;
  const unlock=damage?.lock===false;
  let k=unlock?7:0, e=0, g=0, z=0, l=0, u=0, stage='rest', step=0;
  let busy=false, fault=null;
  const diagnostics={steps:0,maxStep:0,maxLead:0,entries:0,backdrives:0};
  const wheels=first.map((d,i)=>{
    const f=faces(model,c,i,damage);
    const p=closest(t=>c.SP.hit(0,t),0);
    if(p===null) blocked(c.SP,0,0);
    return {i,f,d:sense.D*(d-9),s:0,p,n:0,e:0,m:0,w:0,pins:[0,0],held:false,
            entry:null,support:null,start:0,prev:0};
  });

  function pose(){
    return {stage,shafts:{E:[0,e],G:[g,z],N:[0,l],K:[k,0]},
      storeys:wheels.map(q=>({D:[q.d,0],S:[q.s,0],P:[q.p,u],N:[q.n,l],E:[q.e,e],
        M:[g,q.m],W:[0,q.w],pin0:[q.d,q.pins[0]],pin1:[q.d,q.pins[1]]}))};
  }

  // r presses c as long as their heights coincide. If the springs draw e
  // back against its fork, the free lever follows, up to the face of r.
  function lever(q,lead=false) {
    const arms=q.f.DN;
    const active=depth(c.DN[0],0,l)>0;
    const touching=n=>active && arms.some(p=>p.hit(q.d,n));
    if(lead) q.n=max(0,q.n-.05);
    if(active) for(const p of arms) if(p.hit(q.d,q.n)) {
      const n=boundary(t=>p.hit(q.d,t),q.n,q.n+1,.05);
      if(n===null) blocked(p,q.d,q.n);
      q.n=n;
    }
    if(!q.n && !q.e) return;
    let gap=limits(q.n,true);
    q.e=clamp(q.e,gap.lo,gap.hi);
    const target=pull?ring.pull(q.e):q.e;
    const aim=nearer(q.e,target,.18);
    // The returns are led by the cams. At other times either spring may
    // move the lever only while pushing the corresponding wall of its slot.
    if(!lead && (aim<gap.lo || aim>gap.hi)) {
      const dir=aim>gap.hi?-1:1;
      const end=clamp(q.n+dir*.08,0,7);
      const far=limits(end,true);
      const beyond=v=>dir===1 ? v.lo<=aim : v.hi>=aim;
      let a=q.n,b=end;
      if(beyond(far) || touching(end)) {
        for(let j=0;j<15;j++){
          const mid=(a+b)/2;
          if(touching(mid) || beyond(limits(mid,true))) b=mid;
          else a=mid;
        }
      } else a=end;
      q.n=a; gap=limits(a,true);
    }
    q.e=clamp(aim,gap.lo,gap.hi);
    // The slot table is an accelerator. Recheck the actual tongue,
    // especially near a vertex where interpolation can cross the edge.
    if(overlap(c.NE.s,q.n,tongue,q.e)){
      const a=closest(v=>overlap(c.NE.s,q.n,tongue,v),q.e,.01,.002);
      if(a===null) blocked(c.NE,q.n,q.e);
      q.e=a;
    }
  }

  function seat(q) {
    if(c.PD.hit(q.p,q.d)){
      const p=closest(t=>c.PD.hit(t,q.d),q.p);
      if(p===null) blocked(c.PD,q.p,q.d);
      q.p=p;
      if(c.SP.hit(q.s,p)) {
        const s=closest(t=>c.SP.hit(t,p),q.s);
        if(s===null || (depth(c.MS,q.m,0)>0 && c.MS.hit(g,s))) blocked(c.SP,q.s,p);
        q.s=s;
      }
      diagnostics.backdrives++;
    }
  }

  function lock(q){
    if(c.KD.hit(k,q.d)){
      const d=closest(t=>c.KD.hit(k,t),q.d);
      if(d===null) blocked(c.KD,k,q.d);
      q.d=d;
      if(depth(c.PD,u,0)>0) seat(q);
      if(l>0) lever(q);
    }
  }
  function drive(q,s) {
    if(s===q.s) return;
    const dir=Math.sign(s-q.s);
    q.s=s;
    if(depth(c.SP,0,u)>0) q.p=SP(q.s,q.p,-dir);
    if(depth(c.PD,u,0)>0) q.d=PD(q.p,q.d,dir);
    if(l>0) lever(q);
  }
  function enter(q) {
    if(!c.MS.hit(g,q.s)) return;
    if(!bevels) blocked(c.MS,g,q.s);
    const s=closest(t=>c.MS.hit(g,t),q.s);
    if(s===null) blocked(c.MS,g,q.s);
    // The top .107 inch of M is bevelled on the plate. Take up
    // the required flank motion uniformly along that axial lead.
    diagnostics.maxLead=max(diagnostics.maxLead,abs(s-q.s));
    q.entry={start:q.s,target:s};
    diagnostics.entries++;
  }

  // During E's single stroke none of the supporting faces turns. Intersect
  // them once at the measured angles, before solving vertical inequalities.
  function bearings(q,below) {
    const f=q.f;
    const n=overlap(f.prong,q.e,c.EW.t,0)? f.prong.z[1]-c.EW.t.z[0] : -Infinity;
    const lower=[],upper=[];
    for(const wire of f.wires) {
      lower.push(wire && below && overlap(below.f.fixed,0,wire,q.d)
        ? below.f.fixed.z[1]-below.f.wear-h-wire.z[0] : -Infinity);
      upper.push(wire && f.pad && overlap(wire,q.d,f.pad,0)
        ? wire.z[1]-f.pad.z[0] : -Infinity);
    }
    let flange=-Infinity;
    const finger=below?.f.finger;
    if(finger) for(const p of c.WM) if(overlap(finger,0,p.t,g))
      flange=max(flange,finger.z[1]-h-p.t.z[0]);
    return {n,lower,upper,flange};
  }
  function lift(q,below) {
    const {n,lower,upper,flange}=q.support;
    const base=below?.w||0;
    q.w=max(0,e+n);
    for(let i=0;i<2;i++) {
      q.pins[i]=max(0,base+lower[i]);
      q.w=max(q.w,q.pins[i]+upper[i]);
    }
    const a=depth(c.MS,q.m,0);
    const foot=max(0,base+flange);
    if(weighted && foot>=.5) q.held=true;
    q.m=q.held?min(stop,max(foot,q.m+.01)):foot;
    if(q.m>stop+1e-8) blocked(c.GM,g,g);
    const engaged=depth(c.MS,q.m,0);
    if(a<=0 && engaged>0) enter(q);
    if(q.entry && engaged>0) {
      const {start,target}=q.entry;
      const lead=c.MS.s.z[1]-2.844;
      const final=engaged>=lead;
      drive(q,final?target:start+(target-start)*engaged/lead);
      if(c.KD.hit(k,q.d)) blocked(c.KD,k,q.d);
      if(final) q.entry=null;
    }
  }
  function check(q) {
    const diff=abs(q.d-q.prev);
    diagnostics.maxStep=max(diagnostics.maxStep,diff);
    if(diff>.2500001) throw Error('D step too large '+diff);
    q.prev=q.d;
  }
  function* stroke(name,count,move) {
    stage=name;
    for(let j=1;j<=count;j++) {
      step++; diagnostics.steps++;
      for(const q of wheels) q.prev=q.d;
      move(j,count);
      for(const q of wheels) {
        try {check(q)} catch(err) {throw Error('storey '+q.i+' '+err.message)}
      }
      if(record) yield pose();
    }
  }
  function each(fn) {
    for(const q of wheels) {
      try {fn(q,wheels[q.i-1])}
      catch(err){throw Error('storey '+q.i+' '+err.message)}
    }
  }
  function* shift(label,from,to,increment,act){
    const count=ceil(abs(to-from)/increment-1e-10);
    if(count) yield* stroke(label,count,(j,n)=>act(j===n?to:from+(to-from)*j/n));
  }
  function* key(open) {
    if(!unlock) yield* shift(open?'K opens':'K closes',k,open?7:0,.05,x=>{
      k=x; if(!open) each(lock);
    });
  }
  function* add(input) {
    digits(input,wheels.length);
    if(fault) throw fault;
    if(busy) throw Error('Complete the previous stroke first');
    busy=true;step=0;
    try {
      if(record) {stage='rest';yield pose();}
      yield* shift('P rises',u,L.P,.01,x=>{
        const old=depth(c.PD,u,0);u=x;
        if(old<=0 && depth(c.PD,u,0)>0) each(q=>{
          // P is free when first seated. D's lower bevel was not needed.
          if(c.PD.hit(q.p,q.d)) blocked(c.PD,q.p,q.d);
        });
      });
      yield* key(true);
      yield* shift('N rises',l,L.N,.01,x=>{l=x;each(q=>lever(q))});
      for(const q of wheels) q.start=q.s;
      const divisions=144;
      yield* stroke('S turns',Math.max(...input)*divisions,j=>each(q=>{
        if(j<=input[q.i]*divisions) drive(q,q.start+sense.S*j/divisions);
      }));
      yield* key(false);
      yield* shift('N lowers',l,0,.01,x=>{l=x;each(q=>lever(q))});
      each((q,b)=>{q.support=bearings(q,b)});
      yield* shift('E rises',e,L.E,.01,x=>{e=x;each(lift)});
      while(wheels.some(q=>q.held && q.m<stop)) yield* stroke('E at top',1,()=>each(lift));
      yield* shift('E lowers',e,0,.01,x=>{e=x;each(lift)});
      yield* key(true);
      yield* shift('G turns',g,sense.G,.25,x=>{
        g=x;each(q=>{
          if(depth(c.MS,q.m,0)>0) drive(q,MS(g,q.s,-1));
        });
      });
      yield* key(false);
      yield* shift('G lowers',z,L.G,.01,x=>{
        z=x;
        each(q=>{
          q.m=min(q.m,max(0,stop+z));
          if(!q.m) q.held=false;
        });
      });
      yield* shift('G returns',g,0,.25,x=>{g=x});
      yield* shift('G rises',z,0,.01,x=>{z=x});
      while(wheels.some(q=>q.n>0)) yield* stroke('N returns',1,()=>each(q=>lever(q,true)));
      yield* shift('P lowers',u,0,.01,x=>{u=x;each(q=>lever(q,true))});
      busy=false;
    } catch(err) {
      fault=Error(stage+' step '+step+' '+err.message);
      throw fault;
    }
  }
  function read() {
    if(busy) throw Error('Read after completing the strokes');
    return wheels.map(q=>(10+(9+round(q.d/sense.D))%10)%10).reverse().join('');
  }
  return {add,read,pose,diagnostics};
}
