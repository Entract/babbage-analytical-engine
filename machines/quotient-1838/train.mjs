import {mount} from './mount.mjs';
import {coupling} from './flanks.mjs';
import {seating,sweeper,overlap,clamp} from './indexer.mjs';
import {survey} from './survey.mjs';

const {abs,ceil,max,min,sign}=Math;
const band=v=>[v.z[0]+v.lift,v.z[1]+v.lift];
const together=(a,b)=>overlap(band(a),band(b))>1e-10;

// Each operation supplies one displacement on a driving body. Each
// neighbour is free to remain where it was until a surface touches it.
// All follower angles are unwrapped, including the outlet.
export function train(options={}){
  const rig=mount(options);
  const {body,L,index,pairs,wheels}=rig;
  const {samples=0,step=.02,dz=.02,record=null,detents=true,play=null,lash=.0015}=options;
  if(!(step>0&&step<=.04&&dz>0&&dz<=.05&&(play===null||play>=0&&play<.1)&&lash>=0&&lash<.08))throw RangeError('Bad increment or lock');
  const tolerance=samples?3e-5:2e-10; // pitches
  const report={central:new Set(),entryRoom:{},steps:0,tests:0,pushes:0,by:{},largest:0,takeUp:{},arms:[],index:[],entered:0};
  const linkages=pairs.map(([a,b])=>({a,b,ab:coupling(a,b,samples),ba:coupling(b,a,samples),live:false}));
  let stage='install',contacts=[],out=null,arm=null,blade=null,working=true;
  const error=message=>{
    working=false;
    const err=Error(stage+' — '+message);
    err.stage=stage;
    throw err;
  };
  const requireBody=name=>body[name]??error('Unknown wheel '+name);
  function close(a,b,fn){
    const c=fn(a.angle,b.angle);
    report.tests++;
    if(c.low>c.high+1e-9)error('Teeth bind on '+a.name+' / '+b.name);
    return c;
  }
  function enter(a,b,fn){
    const c=close(a,b,samples?coupling(a,b):fn);
    if(c.low>2e-9||c.high<-2e-9)
      error('End clash '+a.name+' / '+b.name+' by '+max(c.low,-c.high).toFixed(6)+' degrees');
    const key=(a.name+'-'+b.name).replace(/[1-9]/g,'');
    const reserve=min(c.high,-c.low)/b.rim.pitch;
    if(Number.isFinite(reserve))report.entryRoom[key]=min(reserve,report.entryRoom[key]??Infinity);
    report.entered++;
  }
  function paddle(m=body.M.angle){
    if(overlap(survey.heights.M,band(L))<=1e-10)return null;
    const v=index.contact(L.angle,m);
    if(v&&v.low>v.high+1e-8)error('Paddle wider than the slot on M');
    return v;
  }
  function fit(m){
    const v=paddle(m);
    if(v&&(m<v.low-1e-8||m>v.high+1e-8))error('Paddle blocks M');
  }
  function engage(){
    for(const v of wheels)v.neighbours=[];
    for(const q of linkages){
      const {a,b,ab,ba}=q,live=together(a,b);
      if(live&&!q.live)enter(a,b,ab);
      q.live=live;
      if(live){
        a.neighbours.push([b,ab]);b.neighbours.push([a,ba]);
      }
    }
    fit(body.M.angle);
  }

  function pose(){
    const a=Object.fromEntries(wheels.map(v=>[v.name,v.angle]));
    const z=Object.fromEntries(wheels.filter(v=>v.lift).map(v=>[v.name,v.lift]));
    return {stage,a,z,l:L.angle,lift:L.lift,arm:arm&&{...arm},blade:blade&&{...blade},
            contacts:contacts.slice()};
  }
  function emit(){
    if(!working)throw Error('This trial is stopped');
    report.steps++;
    if(record)record(pose());
    contacts=[];
  }

  function advance(root,target){
    if(!working)throw Error('This trial is stopped');
    const seen=new Set();
    function visit(v,a,parent){
      const delta=a-v.angle;
      if(abs(delta)<1e-12)return;
      if(seen.has(v))error('Closed loop blocks '+v.name);
      seen.add(v);
      const travel=abs(delta)/v.rim.pitch;
      report.largest=max(report.largest,travel);
      if(!Number.isFinite(a)||travel>.17)error('Impact or missed contact at '+v.name);
      if(v===body.M&&parent)fit(a);
      v.angle=a;
      if(v===body.S&&out)out(delta);
      for(const [w,fn] of v.neighbours){
        if(w===parent)continue;
        const {low,high,l,h}=close(v,w,fn);
        const push=clamp(0,low,high);
        if(abs(push)<1e-11)continue;
        const pair=v.name+'>'+w.name;
        report.by[pair]=(report.by[pair]??0)+1;
        report.pushes++;
        const teeth=push>0?l:h;
        if(v===body.C||w===body.C)report.central.add(teeth[v===body.C?0:1]);
        if(record)contacts.push([v.name,w.name,...teeth]);
        visit(w,w.angle+push,v);
      }
    }
    visit(root,target,null);
  }
  function travel(x,y,inc,fn){
    const n=ceil(abs(y-x)/inc-1e-10);
    for(let i=1;i<=n;i++){
      fn(i===n?y:x+(y-x)*i/n);
      emit();
    }
  }
  function slide(names,amount,label){
    stage=label;
    const items=names.map(n=>n==='L'?L:requireBody(n));
    const begin=items.map(v=>v.lift);
    const n=ceil(max(...begin.map(z=>abs(z-amount)))/dz-1e-10);
    for(let k=1;k<=n;k++){
      items.forEach((v,i)=>{v.lift=k===n?amount:begin[i]+(amount-begin[i])*k/n;});
      engage();
      emit();
    }
  }
  function sweep(name,sense,label,extra={}){
    stage=label;
    const v=requireBody(name),start=v.angle;
    const sw=sweeper(start,sense,extra.peg);
    arm={name,sense,angle:-sense*sw.start,z:0};
    travel(0,1,.1,t=>{arm.z=t;});
    let touches=0;
    travel(sw.start,sw.end,v.rim.pitch*step,x=>{
      arm.angle=-sense*x;
      const w=sw.limits(x);
      const target=clamp(v.angle,w.low,w.high);
      if(abs(target-v.angle)>1e-11&&!extra.missing){
        if(sign(target-v.angle)!==sense)error('Wrong side of zero pin');
        advance(v,target);
        touches++;
      }
    });
    travel(1,0,.1,t=>{arm.z=t;});
    arm=null;
    report.arms.push({name,sense,start,end:v.angle,touches});
  }

  // An experimental locking fixture. A groove per figure on the stamped
  // wheels and M, per tooth on the loose idlers. Begin outside the rim,
  // touch the wall of an accessible groove, seat, and release again.
  function seat(name,label,force=detents){
    if(!force)return;
    stage=label;
    const v=requireBody(name);
    const room=play??lash*v.rim.pitch;
    const marked=/^(T[1-9]|Q|A|M)$/.test(name);
    const pitch=(marked?2:1)*v.rim.pitch;
    const mouth=pitch*(marked ? .31 : .33),start=v.angle;
    blade={name,depth:0,pitch,mouth};
    const shifts=seating(start,pitch,mouth,0,room);
    blade.slot=shifts.slot;
    const full=seating(start,pitch,mouth,1,room);
    const offset=abs(clamp(start,full.low,full.high)-start);
    // Record the approach compactly, then bound the driven motion.
    const lead=max(0,1-offset/(mouth-room));
    travel(0,lead,.25,t=>{blade.depth=t;});
    travel(lead,1,v.rim.pitch*step/(mouth-room),t=>{
      blade.depth=t;
      const {low,high}=seating(v.angle,pitch,mouth,t,room);
      advance(v,clamp(v.angle,low,high));
    });
    travel(1,0,.25,t=>{blade.depth=t;});
    blade=null;
    report.takeUp[name]=max(report.takeUp[name]??0,abs(v.angle-start));
  }

  function pulse(label,turn=360){
    stage=label;
    const before=body.M.angle,init=L.angle;
    let peaks=new Set(),narrow=Infinity;
    if(!Number.isFinite(turn)||abs(turn)>720)error('Bad rotation of L');
    // Include both ends of each working contact, independently of step.
    const finish=init+turn,way=sign(turn);
    const points=[];
    for(const offset of index.offsets){
      const first=Math.floor((min(init,finish)+offset-90)/360);
      const last=ceil((max(init,finish)+offset+90)/360);
      for(let i=first;i<=last;i++){
        const c=i*360-offset;
        for(const x of [c-index.half-index.entry,c-index.half+index.entry,
                         c+index.half-index.entry,c+index.half+index.entry]){
          if((x-init)*way>1e-8&&(finish-x)*way>1e-8)points.push(x);
        }
      }
    }
    points.sort((a,b)=>way*(a-b));points.push(finish);
    for(const end of points)travel(L.angle,end,step*body.M.rim.pitch,x=>{
      L.angle=x;
      const v=paddle();
      if(v){
        const m=body.M;
        // A tip arriving directly on the top of a land has no tangential
        // motion available to clear it. Never nudge it through end-on.
        if(abs(v.t+way*(index.entry+index.half))<1e-8&&
           (m.angle<v.low-1e-8||m.angle>v.high+1e-8))error('Paddle strikes the rim of M');
        peaks.add(v.end+'/'+v.slot);
        narrow=min(narrow,v.high-v.low);
        const to=clamp(m.angle,v.low,v.high);
        advance(m,to);
        if(record)contacts.push(['L','M',v.end,v.slot]);
      }
    });
    const data={label,turn,move:body.M.angle-before,hits:[...peaks],minRoom:narrow===Infinity?null:narrow};
    report.index.push(data);
    return data;
  }

  function verify(){
    for(const {a,b,ab,ba,live} of linkages){
      if(live!==together(a,b))error('Stale connection');
      if(!live)continue;
      for(const [v,w,fn] of [[a,b,ab],[b,a,ba]]){
        const c=close(v,w,fn);
        if(max(c.low,-c.high)>tolerance*w.rim.pitch)
          error('Overlap after movement on '+v.name+' / '+w.name);
      }
    }
    fit(body.M.angle);
  }
  engage();emit();
  return {rig,slide,sweep,pulse,seat,verify,pose,report,
    outlet:f=>{out=f;},mark:label=>{stage=label;emit();}};
}
