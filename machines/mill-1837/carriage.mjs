// Contacts in the print, degrees clockwise, z up. The machine retains
// continuous angles through successive operations. Only read() decodes them.
import {contacts, pair, boundary, slot, springs, part, depth, overlap, shape, blocked, inset} from '../carriage-1836/contact.mjs';

export {warningSolids, springTips} from '../carriage-1836/contact.mjs';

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
  const reverse=link=>driven({s:link.t,t:link.s,hit:(a,b)=>link.hit(b,a)});
  const p={c,ring,stop,relieved,raw:slot(c.NE),free:slot({...c.NE,t:relieved}),
    MS:driven(c.MS),SP:driven(c.SP),PD:driven(c.PD),DP:reverse(c.PD),PS:reverse(c.SP)};
  shared.set(model,p);
  return p;
}

function faces(model,c,i,damage) {
  const d=damage && damage.level===i ? damage : {};
  const omit=(name,k)=>d.remove===name && (k==null || d.k==null || d.k===k);
  // Cut the appropriate prong at the neck for the damage trials.
  // Loss at each wire end is specified separately from the fixed pin.
  const prong=part(model,'E_fork');
  const loss=(damage?.endLoss||0);
  let profile=prong;
  if(omit('m')) profile={...prong,outline:prong.outline.filter((_,j)=>j<46 || j>72)};
  if(omit('k')) profile={...prong,outline:prong.outline.filter((_,j)=>j<85 || j>111)};
  return {
    TN:c.TN.filter((_,k)=>!omit('t',k)),
    DN:c.DN.filter((_,k)=>!omit('r',k)),
    prong:profile===prong?c.EW.s:shape(profile,model.axes.E),
    fixed:d.pinX ? shape(part(model,'W_wire'),model.axes.W,d.pinX) : c.WP[0].s,
    wear:d.shorten||0,
    wires:c.WP.map((p,k)=>omit('wire',k)?null:!loss?p.t:
      shape({...part(model,'wire',k),z:[p.t.z[0]+loss,p.t.z[1]-loss]},model.axes.D)),
    finger:omit('finger')?null:d.fingerX?shape(part(model,'W_finger'),model.axes.W,d.fingerX):c.WM[0].s,
    pad:omit('pad')?null:c.PW[0].t
  };
}

function digits(a,n) {
  if(!Array.isArray(a) || !n || a.length!==n || !a.every(x=>Number.isInteger(x)&&x>=0&&x<10))
    throw TypeError('Expected '+n+' digits, units first');
}

// start is read on the adding row. The same angles stand one digit
// farther on for subtraction. Each call to clear selects a reading row.
// Park u inside the measured interval common to all locked positions.
// The clearance test and both opposed sweeps are in bench.mjs.
export function build(model,{start, damage=null, weightFrom=.3, record=true, park=-.5,
                              bevels=true, lowerBevel=true, relief=true, coupling=null,retreat=18,parkG=0,entryG=0}={}) {
  digits(start,start?.length);
  if(!Number.isFinite(weightFrom)||weightFrom<=0) throw RangeError('weightFrom must be positive');
  const {c,ring,stop,relieved,raw,free,MS,SP,PD,DP,PS}=prepare(model);
  const limits=relief?free:raw;
  const tongue=relief?relieved:c.NE.t;
  const L=model.lifts, h=model.storey, sense=model.digit;
  const weighted=damage?.counterweight!==false, pull=damage?.springs!==false;
  const unlock=damage?.lock===false;
  let a=park, az=0, selected='+';
  let k=unlock?7:0, e=0, g=parkG, z=0, l=0, u=0, stage='rest', step=0;
  let busy=false, fault=null;
  const diagnostics={steps:0,top:0,lower:0,lowerMax:0,maxStep:0,maxLead:0,entries:0,backdrives:0};
  const wheels=start.map((d,i)=>{
    const f=faces(model,c,i,damage);
    const p=closest(t=>c.SP.hit(0,t),0);
    if(p===null) blocked(c.SP,0,0);
    const q={i,f,d:sense.D*(d-9),s:0,p,n:0,e:0,m:0,w:0,pins:[0,0],held:false,
            guide:null,contact:null,entry:null,support:null,start:0,prev:0};
    if(coupling){
      q.lastS=0;
      // A damaged broad wheel meets both its neighbours on the same outline.
      const other=coupling.altered?.(i);
      if(other){
        q.rim=pair(other,'C_teeth',0,'G','S_big',0,'S');
        q.rimDrive=driven(q.rim);
      }
    }
    return q;
  });

  function pose(){
    return {stage,shafts:{D:[a,az],E:[0,e],G:[g,z],N:[0,l],K:[k,0]},
      storeys:wheels.map(q=>({D:[q.d,0],S:[q.s,coupling?.lift?.(q.i)??0],P:[q.p,u],N:[q.n,l],E:[q.e,e],
        M:[g,q.m],W:[0,q.w],pin0:[q.d,q.pins[0]],pin1:[q.d,q.pins[1]]}))};
  }

  // r presses c as long as their heights coincide. If the springs draw e
  // back against its fork, the free lever follows, up to the face of r.
  function lever(q,lead=false) {
    const arms=l<0?q.f.TN:q.f.DN;
    const sign=l<0?-1:1;
    const active=depth(l<0?c.TN[0]:c.DN[0],0,l)>0;
    const touching=n=>active && arms.some(p=>p.hit(q.d,n));
    if(lead) q.n=nearer(q.n,0,.05);
    if(active) for(const p of arms) if(p.hit(q.d,q.n)) {
      const n=boundary(t=>p.hit(q.d,t),q.n,q.n+sign,.05);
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
      const end=clamp(q.n+dir*.08,-7,7);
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

  function seat(q,giving=false) {
    // On the sweep alone D moves forward, P back and S forward.
    // The wedge can move either way, so it still tries both flanks.
    if(giving){
      const p=DP(q.d,q.p,-1);
      if(q.p===p)return;
      q.p=p;
      const s=PS(p,q.s,1);
      if(depth(c.MS,q.m,0)>0 && (q.rim||c.MS).hit(g,s))blocked(c.SP,q.s,p);
      q.s=s;
      diagnostics.backdrives++;
      return;
    }
    if(c.PD.hit(q.p,q.d)){
      const p=closest(t=>c.PD.hit(t,q.d),q.p);
      if(p===null) blocked(c.PD,q.p,q.d);
      q.p=p;
      if(c.SP.hit(q.s,p)) {
        const s=closest(t=>c.SP.hit(t,p),q.s);
        if(s===null || (depth(c.MS,q.m,0)>0 && (q.rim||c.MS).hit(g,s))) blocked(c.SP,q.s,p);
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
      if(l!==0) lever(q);
    }
  }
  function drive(q,s) {
    if(s===q.s) return;
    const dir=Math.sign(s-q.s);
    q.s=s;
    const liftS=coupling?.lift?.(q.i)??0;
    if(depth(c.SP,liftS,u)>0) q.p=SP(q.s,q.p,-dir);
    if(depth(c.PD,u,0)>0) q.d=PD(q.p,q.d,dir);
    if(l!==0) lever(q);
  }
  function enter(q) {
    const rim=q.rim||c.MS;
    if(!rim.hit(g,q.s)) return;
    if(!bevels) blocked(rim,g,q.s);
    const s=closest(t=>rim.hit(g,t),q.s);
    if(s===null) blocked(rim,g,q.s);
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
    if(q.i===wheels.length-1) diagnostics.top=max(diagnostics.top,q.w);
    const a=depth(c.MS,q.m,0);
    const foot=max(0,base+flange);
    if(weighted && foot>=weightFrom-1e-12) q.held=true;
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
  function* stroke(name,count,move,fromOutside=false) {
    stage=name;
    for(let j=1;j<=count;j++) {
      step++; diagnostics.steps++;
      for(const q of wheels) q.prev=q.d;
      move(j,count);
      if(coupling)for(const q of wheels)if(q.s!==q.lastS){
        if(!fromOutside)coupling.back(q.i,q.s,q.lastS,stage);
        q.lastS=q.s;
      }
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
  function* pinions(to) {
    yield* shift(to?'P rises':'P lowers',u,to,.01,x=>{
      u=x;
      if(!to) {
        each(q=>lever(q,true));
        return;
      }
      // On re-entry after clearing, the standing S and P have kept their
      // previous play. D is locked. Its underside slopes from 2.385 to
      // 2.465 (b1-D-bevel). Follow the closest flank during that approach.
      const lead=c.PD.t.z[0]-2.385;
      const into=c.PD.s.z[1]+u-(bevels && lowerBevel ? 2.385 : c.PD.t.z[0]);
      if(into<=0) return;
      each(q=>{
        if(!q.guide && c.PD.hit(q.p,q.d)) {
          if(!bevels || !lowerBevel) blocked(c.PD,q.p,q.d);
          const target=closest(v=>c.PD.hit(v,q.d),q.p);
          if(target===null) blocked(c.PD,q.p,q.d);
          q.guide={p:q.p,target};
          diagnostics.lower++;
          diagnostics.lowerMax=max(diagnostics.lowerMax,abs(target-q.p));
        }
        if(q.guide) {
          const {p,target}=q.guide;
          q.p=into>=lead?target:p+(target-p)*into/lead;
          if(c.SP.hit(q.s,q.p)){
            const s=closest(t=>c.SP.hit(t,q.p),q.s);
            if(s==null) blocked(c.SP,q.s,q.p);
            q.s=s;
          }
          if(into>=lead) q.guide=null;
        }
      });
    });
  }

  // Arms and lugs are coaxial. After the first contact the relative
  // angle remains constant until u is lifted free. No mark is consulted.
  function* sinkArms(to){
    yield* shift(to?'u sinks':'u rises',az,to,.01,x=>{
      az=x;
      each(q=>{
        for(const p of c.UD) if(depth(p,az,0)>1e-10 && p.hit(a,q.d))
          blocked(p,a,q.d);
      });
    });
  }
  function* zero(row,giveOff) {
    if(row!=='+' && row!=='-') throw TypeError('Expected + or -');
    if(giveOff) yield* pinions(L.P);
    yield* key(true);
    yield* sinkArms(row==='+'?-L.Dshaft[0]:L.Dshaft[1]);
    const touching=c.UD.filter(p=>depth(p,az,0)>1e-10);
    for(const q of wheels) q.contact=null;
    const origin=a;
    yield* shift('u turns',origin,origin+162,.1875,x=>{
      a=x;
      each(q=>{
        const old=q.d;
        if(q.contact!==null) q.d=a-q.contact;
        else for(const p of touching) if(p.hit(a,q.d)){
          const d=boundary(t=>p.hit(a,t),q.d,q.d+.3,.05);
          if(d==null) blocked(p,a,q.d);
          q.d=d; q.contact=a-d;
          break;
        }
        if(giveOff && q.d!==old) seat(q,true);
      });
    });
    yield* sinkArms(0);
    yield* key(false);
    yield* shift('u returns',a,origin+180,.1875,x=>{a=x});
    if(giveOff) yield* pinions(0);
    selected=row;
  }

  // Each tick is one completed motion of the neighbour. Do not prescribe
  // travel or round S to a digit. With P down only S and P can turn.
  function* follow(ticks){
    for(const name of ticks){
      if(name==='rest'||name?.stage==='rest')continue;
      yield* stroke(name,1,()=>each(q=>{
        const target=coupling.lead(q.i,q.s);
        if(target!==q.s)drive(q,target);
      }),true);
    }
  }
  function* calculate(input,operation,ticks=null) {
    if(!ticks)digits(input,wheels.length);
    const first=operation==='enter', direction=operation==='-'?-1:1;
    yield* pinions(L.P);
    yield* key(true);
    if(!first) yield* shift(direction===1?'N rises':'N sinks',l,direction*L.N,.01,x=>{
      l=x;each(q=>lever(q));
    });
    if(ticks) yield* follow(ticks);
    else {
      for(const q of wheels) q.start=q.s;
      const divisions=144;
      yield* stroke(first?'S enters':'S turns',Math.max(...input)*divisions,j=>each(q=>{
        if(j<=input[q.i]*divisions) drive(q,q.start+direction*sense.S*j/divisions);
      }));
    }
    yield* key(false);
    if(!first){
      yield* shift('N levels',l,0,.01,x=>{l=x;each(q=>lever(q))});
      // A/041 moves G away from its stop before raising the sectors.
      // Keep the drawn angle for actual entry. See README for the park.
      yield* shift('G clears h',g,direction*entryG,.25,x=>{g=x});
      each((q,b)=>{q.support=bearings(q,b)});
      yield* shift('E rises',e,L.E,.01,x=>{e=x;each(lift)});
      while(wheels.some(q=>q.held && q.m<stop)) yield* stroke('E at top',1,()=>each(lift));
      yield* shift('E lowers',e,0,.01,x=>{e=x;each(lift)});
      yield* key(true);
      yield* shift('G turns',g,direction*(sense.G+entryG),.25,x=>{
        g=x;each(q=>{
          if(depth(c.MS,q.m,0)>0) drive(q,(q.rimDrive||MS)(g,q.s,-direction));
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
      yield* shift('G returns',g,direction*retreat,.25,x=>{g=x});
      yield* shift('G rises',z,0,.01,x=>{z=x});
      while(wheels.some(q=>q.n!==0)) yield* stroke('N returns',1,()=>each(q=>lever(q,true)));
    }
    yield* pinions(0);
  }
  function* cycle(action) {
    if(fault) throw fault;
    if(busy) throw Error('Complete the previous stroke first');
    busy=true;step=0;diagnostics.top=0;
    try {
      if(record){stage='rest';yield pose()}
      yield* action;
      busy=false;
    } catch(err) {
      fault=Error(stage+' step '+step+' '+err.message);
      throw fault;
    }
  }
  function read(row=selected) {
    if(busy) throw Error('Read after completing the strokes');
    const base=row==='+'?9:0;
    return wheels.map(q=>(10+(base+round(q.d/sense.D))%10)%10).reverse().join('');
  }
  return {
    ...(coupling?{receive(ticks,op){
      if(!['enter','+','-','idle'].includes(op))throw RangeError('Bad stroke');
      return cycle(op==='idle'?follow(ticks):calculate(null,op,ticks));
    }}:{}),
    clear:(row='+')=>cycle(zero(row,false)),
    giveOff:(row=selected)=>cycle(zero(row,true)),
    enter:input=>cycle(calculate(input,'enter')),
    add:input=>cycle(calculate(input,'+')),
    takeAway:input=>cycle(calculate(input,'-')),
    read,pose,diagnostics,top:()=>wheels.at(-1).w
  };
}
