// 1837 register transfer. Each body has one free angle. All lengths are
// inches and angles are clockwise degrees. Only start and read use figures.
import {geometry,table,connection,mod,rad} from '../transfer-1837/mesh.mjs';
import {shape,overlap,boundary} from '../transfer-1837/contact.mjs';
const {min,max,abs,asin,sqrt,cos,sin,atan2,ceil}=Math, EPS=1e-6;
const clamp=(x,a,b)=>max(a,min(x,b));
const depth=(a,b,z=0)=>min(a[1],b[1]+z)-max(a[0],b[0]+z);
const cached=new WeakMap();
function touches(a,b) {
  const polygon=outline=>shape({outline,holes:[]},[0,0]);
  const arm=polygon(a),lug=polygon(b),hit=x=>overlap(arm,x,lug,0);
  // There are two separate fingers. Bracket every sector, then bisect
  // both walls on the outline. Cache angular exclusion, never a result.
  let start=0;
  while(start<360 && hit(start))start++;
  if(start>=360)throw Error('Arm trapped on hub');
  const spans=[];
  let l=null;
  for(let i=start+1;i<=start+360;i++){
    if(hit(i)===(l!=null))continue;
    const edge=boundary(hit,i-1,i,1,1e-9);
    if(l==null)l=edge;
    else {spans.push([l,edge]);l=null;}
  }
  return spans;
}
export function prepare(m){
  if(cached.has(m))return cached.get(m);
  const links={};
  for(const [x,y] of [['A','G'],['A','J'],['G','S-fine'],['J','L-fine'],['S-broad','L-broad']]){
    for(const [a,b] of [[x,y],[y,x]]){
      if(m.detached&&x==='S-broad')continue;
      const t=table(geometry(m,a,b));
      if(t.minWidth< -EPS)throw Error('Binding flanks '+a+' / '+b);
      links[a[0]+b[0]]=t;
    }
  }
  const spans=m.inner.lugs.map(q=>touches(m.inner.arms,q));
  const setup={links,spans};
  cached.set(m,setup);return setup;
}

// Maximum chord between the cone and an aperture. The limiting plane is
// the mouth, the end of the flare, the peg shoulder or the point.
export function pegLimit(p,lift) {
  const tip=p.z[1]+lift,shoulder=p.straight+lift;
  if(tip<p.entry)return Infinity;
  if(tip>p.ceiling)throw Error('Peg reaches roof of L');
  let room=Infinity;
  for(const z of [p.entry,p.lip,shoulder,tip])if(z>=p.entry && z<=tip){
    const bore=p.throat+(p.mouth-p.throat)*max(0,(p.lip-z)/(p.lip-p.entry));
    const radius=p.shaft*min(1,(tip-z)/(tip-shoulder));
    room=min(room,bore-radius);
  }
  if(room< -EPS)throw Error('Peg wider than hole');
  return 2*asin(max(room,0)/(2*p.orbit))/rad;
}
function aperture(p,a){
  const pitch=360/p.count;
  return mod(a+p.phase-p.fixed+pitch/2,pitch)-pitch/2;
}
export function pegTrial(p,angle,lift){
  const err=aperture(p,angle),q=pegLimit(p,lift);
  if(!Number.isFinite(q))return angle;
  if(abs(err)>=180/p.count-1e-8)throw Error('Peg on bisector of two holes');
  if(abs(err)>pegLimit(p,p.entry-p.z[1]+1e-10)+EPS)throw Error('Peg against floor of L');
  return angle+clamp(err,-q,q)-err;
}
// Our added wedge acts on the two actual measured walls of a lock gap.
// Its nose runs down a fixed radius. Check the nose and the shoulders
// passed along both sides of the wedge. The limit is a tangency.
export function lockWindow(m,h){
  const {wedge:w,rows:{lock:r}}=m, P=360/r.count;
  const radius=w.outside-(w.outside-w.root)*h;
  const profile=r.profile;
  let l=-Infinity,u=Infinity;
  for(let i=1;i<profile.length;i++){
    const [x,a,b]=profile[i-1],[y,c,d]=profile[i];
    if(y<radius-EPS)continue;
    if(y>=radius){
      const t=(Math.atan(w.slope)-asin(w.slope*radius/(y*sqrt(1+w.slope**2))))/rad;
      l=max(l,t-P/2-c);u=min(u,P/2-d-t);
    }
    if(x<=radius && radius<=y+1e-10){
      // A straight flank is a chord, not linear in polar angle.
      const tip=(a,b)=>{
        const X=x*cos(a*rad),Y=x*sin(a*rad),dx=y*cos(b*rad)-X,dy=y*sin(b*rad)-Y;
        const h=X*dx+Y*dy,C=dx*dx+dy*dy;
        const t=(-h+sqrt(max(0,h*h-C*(x*x-radius*radius))))/C;
        return atan2(Y+t*dy,X+t*dx)/rad;
      };
      l=max(l,-P/2-tip(a,c));u=min(u,P/2-tip(b,d));
    }
  }
  if(l>u+EPS)throw Error('Wedge too broad');
  return [l,u];
}
export function lockTrial(m,a,h){
  const r=m.rows.lock,P=360/r.count,az=m.wedge.azimuth;
  const err=mod(a+r.phase-az,P)-P/2,[l,u]=lockWindow(m,h);
  if(abs(err)>P/2-1e-7 && h>0 && isFinite(l))throw Error('Wedge on tooth');
  return a+clamp(err,l,u)-err;
}
// At partial axial depth, the two sloping ends lead the entering flanks.
// Intersect the slopes at the most restrictive common z. The centre
// ridge of the short pinion has about 3 px either side in the plan.
export function lead(A,B,lift,bevel) {
  const lo=max(A.z[0],B.z[0]+lift),hi=min(A.z[1],B.z[1]+lift);
  if(hi-lo<=1e-10)return Infinity;
  function cut(q,z){
    if(z<q.square[0]-1e-10)return (q.square[0]-z)/(q.square[0]-q.z[0]);
    if(z>q.square[1]+1e-10)return (z-q.square[1])/(q.z[1]-q.square[1]);
    return 0;
  }
  let best=Infinity;
  for(const z of [lo,hi,...A.square,B.square[0]+lift,B.square[1]+lift])
    if(z>=lo&&z<=hi)best=min(best,cut(A,z)*bevel.inner+cut(B,z-lift)*bevel.short);
  return best;
}
export function build(m,{start,hold='ours',damage=null,cap=m.boundary.upperL,pegging=hold==='ours',
                         step=.45,dz=.02,record=true,initial=null,coupled=false}={}){
  const n=start?.[0]?.length;
  if(!n||start.length!==4||!start.every(r=>r.length===n&&r.every(v=>Number.isInteger(v)&&v>=0&&v<10)))
    throw TypeError('Give four equal rows, units first');
  if(!['none','ours'].includes(hold)||!(step>0&&step<=.9&&dz>0&&dz<=.03))throw Error('Bad setting');
  const {links,spans}=prepare(m),p=m.L.pegs,H=m.storey;
  // A shoulder on the lifting arm appears in the complete section of
  // Plate 10. Only the optional framed assembly uses the shorter stroke.
  if(m.cage)m={...m,lifts:{...m.lifts,...m.cage.lifts}};
  const d=damage||{},own=hold==='ours';
  const shafts={inner:[m.inner.park,0],G:0,J:0,S:0,pegs:0,hold:+own};
  const diagnostics={steps:0,motions:0,lead:0,peg:0,wedge:0,maxTakeUp:0};
  const nodes=[];
  function body(k,i,a=0) {
    const q={k,i,a,links:[],cut:k==='J'&&i===(d.level??0)?d.tooth:null,
      label:k+i,stroke:0};
    nodes.push(q);return q;
  }
  const levels=Array.from({length:n},(_,i)=>({
    A:start.map((r,j)=>Object.assign(body('A',i,-360/m.rows.lock.count*r[i]),{j,label:'A'+(j+1)+'/'+i})),
    G:body('G',i),J:body('J',i),S:body('S',i),L:body('L',i)
  }));
  const end=cap?body('L',n):null;
  if(initial)for(const v of nodes)if(Number.isFinite(initial[v.label]))v.a+=initial[v.label];
  let stage='rest',fault=null,busy=false,stamp=0;
  const pegNodes=levels.map(v=>v.L);
  if(end)pegNodes.push(end);
  function pose(){
    const {inner,...rest}=shafts;
    return {stage,shafts:{inner:[...inner],...rest},storeys:levels.map(s=>({
      A:s.A.map(v=>v.a),J:s.J.a,G:s.G.a,S:s.S.a,L:s.L.a
    })),...(end?{cap:end.a}:{})};
  }
  function jam(message){
    throw Error(stage+' at step '+diagnostics.steps+' ('+[shafts.G,shafts.J,shafts.S,shafts.pegs].map(v=>v.toFixed(3))+'): '+message);
  }
  function drive(v,a,cause){
    if(abs(a-v.a)<1e-9)return;
    if(v.stroke===stamp&&v.fixed&&abs(a-v.a)>1e-4)jam(cause+' fights '+v.label);
    diagnostics.motions++;
    if(cause==='peg'||cause==='wedge'||cause==='lead')diagnostics[cause]++;
    v.stroke=stamp;v.a=a;v.fixed=['arm','peg','wedge','lead'].includes(cause);
  }
  function mesh(v,w,x) {
    const link=links[v.k+w.k];
    // The broad head and foot are distinct rows. Only the head at
    // the same height as S can have the experimental tooth removed.
    const head=d.cutL!=null&&v.i===w.i&&v.i===(d.level??0);
    const ca=v.k==='S'&&w.k==='L'&&v.i===(d.level??0)?d.cutS:head&&v.k==='L'&&w.k==='S'?d.cutL:v.cut;
    const cb=w.k==='S'&&v.k==='L'&&w.i===(d.level??0)?d.cutS:head&&w.k==='L'&&v.k==='S'?d.cutL:w.cut;
    const {l,h}=connection(link,v.a,w.a,ca,cb,x);
    return l>EPS?l:h< -EPS?h:0;
  }
  // Propagate displaced flanks into the connected component. A clamped
  // end or a second demand on a driven member is a jam, never a reset.
  function push(v,parent=null,level=0){
    if(level>nodes.length)jam('Closed train');
    for(const {w,x} of v.links){
      if(w===parent)continue;
      const da=mesh(v,w,x);
      if(!da)continue;
      if(abs(da)>links[v.k+w.k].pb*.24)jam('No entry '+v.label+' / '+w.label);
      if(w.stroke===stamp && w.fixed){
        if(abs(da)<.00015)continue;
        jam(v.label+' against driven '+w.label);
      }
      if(w.k==='A'&&shafts.hold===1&&stage!=='close wedges' || w.k==='L'&&shafts.pegs===m.lifts.pegs&&stage!=='insert pegs')
        jam(v.label+' against held '+w.label+(w.k==='L'?' peg':''));
      drive(w,w.a+da,v.label);
      push(w,v,level+1);
    }
  }
  let axial=[],wide=[];
  function tie(v,w,x=0){
    v.links.push({w,x});w.links.push({w:v,x});
  }
  function connect(){
    for(const v of nodes)v.links.length=0;
    axial=[];wide=[];
    for(const [i,t] of levels.entries()){
      for(const [a,b,band,z] of [['G','S',m.S.fine,shafts.S],['J','L',m.L.fine,0]]){
        const selector=m.selectors[a];
        if(depth(band,selector.z,shafts[a]-z)>1e-9)tie(t[a],t[b]);
        for(let j=0;j<4;j++){
          const x=lead(m.A[j],selector,shafts[a],m.lead);
          if(isFinite(x)){tie(t.A[j],t[a],x);axial.push({v:t.A[j],w:t[a],x});}
        }
      }
      for(const [b,z] of [[t.L,m.L.head],[levels[i+1]?.L??end,m.L.foot.map(x=>x+H)]])
        if(!m.detached&&b&&depth(z,m.S.head,shafts.S)>1e-9){
          tie(t.S,b);wide.push([t.S,b]);
        }
    }
  }
  connect();
  function armShift(t,j,a=shafts.inner[0]){
    const rel=a-t.A[j].a;
    let amount=0;
    for(let k=0;k<spans.length;k++){
      if(t.A[j].i===(d.level??0)&&k===d.lug)continue;
      for(const [l,h] of spans[k]){
        const v=mod(rel-l,360);
        if(v<h-l-1e-8)amount=max(amount,v);
      }
    }
    return amount;
  }
  function fingers(turn){
    for(const z of m.inner.z)for(let j=0;j<4;j++)
      if(depth(m.A[j].dog,z,shafts.inner[1])>1e-9)for(const t of levels){
        const v=t.A[j],a=armShift(t,j);
        if(a<=1e-7)continue;
        if(!turn||a>step+.0001)jam('Arm enters lug '+v.label+' by '+a.toFixed(5)+' degrees');
        drive(v,v.a+a,'arm');
        push(v);
      }
  }
  function solve(){
    diagnostics.steps++;stamp++;
    switch(stage){
      case 'sweep': case 'free turn': fingers(true);break;
      case 'select arms': case 'withdraw arms': fingers(false);break;
      case 'select wheels': case 'withdraw wheels':
        connect();
        for(const {v,w,x} of axial){
          const da=mesh(v,w,x);
          if(abs(da)<.00002)continue;
          if(abs(da)>.07*links[v.k+w.k].pb)jam('Blunt entry '+v.label+' / '+w.label);
          drive(w,w.a+da,'lead');push(w,v);
        }break;
      case 'raise S': case 'lower S':
        connect();
        for(const [v,w] of wide)if(abs(mesh(v,w,0))>.0001)
          jam('Square ends '+v.label+' / '+w.label+' miss by '+mesh(v,w,0).toFixed(5)+' degrees');
        break;
      case 'insert pegs':
        for(const v of pegNodes){
          const a=pegTrial(p,v.a,shafts.pegs);
          if(abs(v.a-a)>1e-8){drive(v,a,'peg');push(v);}
        }break;
      case 'close wedges':
        for(const t of levels)for(const v of t.A){
          const a=lockTrial(m,v.a,shafts.hold);
          if(abs(a-v.a)>1e-8){
            diagnostics.maxTakeUp=max(diagnostics.maxTakeUp,abs(a-v.a));
            drive(v,a,'wedge');push(v);
          }
        }break;
    }
  }
  function* stroke(name,target,increment=dz){
    stage=name;
    const runs=Object.entries(target).map(([k,b])=>{
      const key=k==='a'?0:k==='z'?1:k;
      const obj=typeof key==='number'?shafts.inner:shafts;
      return {obj,key,a:obj[key],b};
    });
    const count=ceil(max(...runs.map(t=>abs(t.a-t.b)))/increment-1e-8);
    for(let i=1;i<=count;i++){
      for(const {obj,key,a,b} of runs)obj[key]=i===count?b:a+(b-a)*i/count;
      solve();
      if(coupled)yield stage;
      else if(record)yield pose();
    }
  }
  function* change(z,final=false){
    if(pegging)yield*stroke('insert pegs',{pegs:m.lifts.pegs});
    if(z!==shafts.S)yield*stroke(z?'raise S':'lower S',{S:z});
    if(pegging&&!(final&&d.stay))yield*stroke('release pegs',{pegs:0});
  }
  const valid=i=>Number.isInteger(i)&&i>=1&&i<=4;
  function* cycle(from,to,up,through){
    if(busy||fault)throw Error(fault||'Finish the preceding motion first');
    if(!valid(from)||to!==null&&(!valid(to)||from===to)||![-1,0,1].includes(up))throw RangeError('Bad selection');
    if(through!=null&&!['G','J'].includes(through))throw RangeError('Give through G or J');
    busy=true;
    const lift=m.lifts, arm=shafts.inner[0];
    try{
      if(record)yield pose();
      const single=to===null&&through!=null;
      if(single){
        yield*change(0);
        yield*stroke('select wheels',{[through]:lift.selector[from-1]});
      }else if(to!==null){
        yield*change(up?(d.half ? .5 : 1)*lift.S:0);
        const j=up<0||(!up&&through==='J')?from:to,g=j===from?to:from;
        yield*stroke('select wheels',{G:lift.selector[g-1],J:lift.selector[j-1]});
      }
      if(own)yield*stroke('open wedges',{hold:0},.025);
      yield*stroke('select arms',{z:lift.inner[from-1]});
      yield*stroke('sweep',{a:arm+162},step);
      yield*stroke('withdraw arms',{z:0});
      if(!d.noFree)yield*stroke('free turn',{a:arm+180},step);
      if(own)yield*stroke('close wedges',{hold:1},coupled ? .008 : .025);
      if(to!==null||single){
        yield*stroke('withdraw wheels',{G:0,J:0});
        yield*change(0,true);
      }
      stage='rest';
      if(record)yield pose();
      busy=false;
    } catch(e){fault=e.message;throw e;}
  }
  // The receiving end alone. Use G for the table, J to receive the
  // opposite motion as the carriage gives off to a spare row.
  // The caller supplies motion in small increments, never a digit.
  function* accept(to,through='G'){
    if(busy||fault)throw Error(fault||'Finish the preceding motion first');
    if(!valid(to)||!['G','J'].includes(through))throw RangeError('Bad receiving row');
    busy=true;
    try{
      yield*change(0);
      yield*stroke('select wheels',{[through]:m.lifts.selector[to-1]});
      if(own)yield*stroke('open wedges',{hold:0},.025);
      stage='receive';
      yield (i,delta)=>{
        if(stage!=='receive'||!Number.isFinite(delta)||abs(delta)>1.5)jam('Bad table stroke');
        const v=levels[i].S;
        stamp++;drive(v,v.a+delta,'table');push(v);
      };
      if(own)yield*stroke('close wedges',{hold:1},.008);
      yield*stroke('withdraw wheels',{[through]:0});
      yield*change(0,true);
      stage='rest';
      busy=false;
    }catch(e){fault=e.message;throw e;}
  }
  // One pinion, shared with the carriage. Only the long row can
  // transmit a return into the idle train after both selectors withdraw.
  const port=coupled?{
    angle:i=>levels[i].S.a, L:i=>levels[i].L.a, lift:()=>shafts.S,accept,
    give:from=>cycle(from,null,0,'J'),
    receive(i,a){
      if(fault||busy||shafts.G||shafts.J)jam('S pushes a selected train');
      const v=levels[i].S;
      stamp++;drive(v,a,'sector or P');push(v);
    }
  }:null;
  return {...(port?{port}:{}),move:(a,b,{up=0,through}={})=>cycle(a,b,up,through),clear:r=>cycle(r,null,0),pose,diagnostics,
    read(r){
      if(!valid(r))throw RangeError('register 1..4');
      return levels.map(t=>mod(Math.round(-t.A[r-1].a/(360/m.rows.lock.count)),10));
    }};
}
