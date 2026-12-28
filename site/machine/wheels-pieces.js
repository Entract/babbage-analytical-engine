// Section templates for a renderer and the separate inspection. All XY paths
// local to the specified axis, in inches, clockwise from +x in the scan.
// A row has {z, square, bevel} when the section shows a sloping end.
// Every view uses the same working polygon and transforms as the solver.
import {rad,tooth} from './wheels-mesh.js';
const {sin,cos,min,max}=Math;
const polar=(r,a)=>[r*cos(a*rad),r*sin(a*rad)];
const add=([x,y],[a,b])=>[x+a,y+b];
const circle=(r,centre=[0,0],n=96)=>Array.from({length:n},(_,i)=>add(centre,polar(r,360*i/n)));
export function rim(row,cut=0,skip=null) {
  const edge=tooth({...row,profile:row.profile.map(([r,a,b])=>{
    const f=min(.4999,(cut*360/row.count)/(b-a)), t=f*(b-a);
    return [r,a+t,b-t];
  })});
  const out=[];
  for(let i=0;i<row.count;i++){
    const a=rad*(row.phase+360*i/row.count),c=cos(a),s=sin(a);
    for(const [x,y] of (i===skip?[edge[0],edge.at(-1)]:edge))out.push([x*c-y*s,y*c+x*s]);
  }
  // Adjacent lock flanks can share their very last point.
  return out.filter(([x,y],j)=>{
    const [a,b]=out[(j+1)%out.length];
    return Math.hypot(x-a,y-b)>1e-8;
  });
}
export function pieces(m,n=5,{cap=m.boundary.upperL,damage={}}={}){
  const out=[], {radii:r,rows,axes,wedge:w}=m,H=m.storey,p=m.L.pegs;
  const paths=new Map();
  function gear(k,cut){
    const id=k+'_'+cut;
    if(!paths.has(id))paths.set(id,rim(rows[k],0,cut));
    return paths.get(id);
  }
  function put(i,axis,body,name,z,outline,holes=[],other={}){
    out.push({i,axis,body,name,z,outline,holes,...other});
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<4;j++){
      const A=m.A[j],body='A'+j;
      put(i,'A',body,'A'+(1+j),A.z,gear('A'),[circle(r.A)],{row:'A',square:A.square,bevel:m.lead.inner});
      put(i,'A',body,'lock'+j,A.lock,gear('lock'),[circle(r.A)],{row:'lock'});
      m.inner.lugs.forEach((face,k)=>{
        if(damage?.lug===k&&(damage.level??0)===i)return;
        put(i,'A',body,'b'+k+'/'+j,A.dog,face);
      });
      const z=(A.lock[0]+A.lock[1])/2,len=w.outside-w.root;
      put(i,'A','wedge','wedge'+j,[z-w.thickness/2,z+w.thickness/2],
        [[0,0],[len,-w.slope*len],[len,w.slope*len]]);
    }
    m.inner.z.forEach((z,k)=>put(i,'A','inner','arm'+k,z,m.inner.arms,[circle(r.sleeve)]));
    for(const a of ['G','J']){
      const cut=a==='J'&&i===(damage?.level??0)?damage?.tooth:undefined,q=m.selectors[a];
      put(i,a,a,a,q.z,gear(a,cut),[circle(r.pinion)],{row:a,skip:cut,square:q.square,bevel:m.lead.short});
    }
    put(i,'S','S','S fine',m.S.fine,gear('S-fine'),[circle(r.Srim)],{row:'S-fine'});
    put(i,'S','S','S head',m.S.head,gear('S-broad'),[circle(r.Srim)],{row:'S-broad'});
    put(i,'S','S','S web',m.S.web,circle(r.Srim),[circle(r.S)]);
    put(i,'S','S','S sleeve',[m.S.hub[0],m.S.head[1]],circle(r.Shub),[circle(r.S)]);
    put(i,'S','c','S foot',[m.S.z[1],m.S.hub[0]],circle(r.Shub),[circle(r.Sshaft)]);
    const eyes=['b1','b2'].map(k=>[axes[k][0]-axes.S[0],axes[k][1]-axes.S[1]]);
    put(i,'S','c','c',m.S.z,m.S.carrier,[circle(r.Sshaft),...eyes.map(pt=>circle(r.post,pt))]);
    for(const [j,k] of ['b1','b2'].entries()){
      put(i,k,'c',k+' eye',[m.S.z[1],m.bush[j][0]],circle(r.eye),[circle(r.post)]);
      put(i,k,'c',k+' bush',m.bush[j],circle(r.bush),[circle(r.post)]);
    }
  }
  for(let i=0;i<n+(cap?1:0);i++){
    // The top boundary has the end, apertures and coupling only.
    put(i,'L','L','L foot',m.L.foot,gear('L-broad'),[circle(r.L)],{row:'L-broad'});
    const stop=i===n?p.ceiling+m.L.roof:m.L.fine[1];
    put(i,'L','L','L fine',[m.L.foot[1],stop],gear('L-fine'),[circle(r.L)],{row:'L-fine'});
    if(i<n)put(i,'L','L','L head',m.L.head,gear('L-broad'),[circle(r.L)],{row:'L-broad'});
    const openings=Array.from({length:p.count},(_,k)=>polar(p.orbit,p.phase+360*k/p.count));
    put(i,'L','L','L floor',[p.entry,p.ceiling],circle(r.L),
        [circle(r.Lhub),...openings.map(q=>circle(p.throat,q,40))],{mouth:p.mouth,lip:p.lip});
    put(i,'L','L','L roof',[p.ceiling,p.ceiling+m.L.roof],circle(r.L),[circle(r.Lhub)]);
    if(i<n)put(i,'L','L','L hub',[p.ceiling+m.L.roof,m.L.hub[1]],circle(r.Lsleeve),[circle(r.Lhub)]);
    put(i,'L','pegs','peg carrier',p.carrier,p.fork,[circle(r.Lshaft)]);
    for(const k of [0,1]){
      const q=polar(p.orbit,p.fixed+180*k);
      put(i,'L','pegs','peg'+k,p.z,circle(p.shaft,q,40),[],{cone:[...q,p.straight]});
    }
  }
  // Cropped shaft ends. The pinions are loose on a common sliding carrier.
  for(const a of ['J','G'])put(0,a,a+'shaft',a+' spindle',[-m.lifts.selector[3],n*H+m.lifts.selector[3]],circle(r.pinion));
  put(0,'A','inner','spindle',[-.43,n*H+.43],circle(r.shaft));
  put(0,'A','inner','sleeve',[-.2273,(n-1)*H+3.4951],circle(r.sleeve),[circle(r.shaft)]);
  put(0,'L','pegs','L spindle',[p.carrier[0],n*H+(cap?1.34:0)],circle(r.Lshaft));
  put(0,'S','c','S spindle',[m.S.z[0],n*H],circle(r.Sshaft));
  for(const a of ['b1','b2'])put(0,a,'c',a,[m.S.z[0],n*H],circle(r.post));
  return m.cage?assembled(m,n,out,cap):out;
}
// The uncovered machine stays identical to the earlier transfer. Attach
// cage.json as model.cage to select the section and its peg stroke. Return
// one list so the renderer and the inspection see the same stepped solids.
function assembled(m,n,loose,cap){
  const c=m.cage,H=m.storey;
  if(c.storey!==H)throw Error('Different storeys in cage and transfer');
  const replaced=new Set(['c','b1 eye','b2 eye','b1 bush','b2 bush']);
  const all=loose.filter(q=>!replaced.has(q.name));
  const low=-c.registration.F;
  for(const q of all){
    if(q.name==='lock0')q.z=[0,q.z[1]];
    if(q.name==='peg carrier')q.z=[c.pegBottom,q.z[1]];
    if(q.name==='L spindle')q.z=[-47/182,q.z[1]];
    if(q.name==='b1'||q.name==='b2')q.z=[low-m.lifts.S,n*H];
    if(q.name==='sleeve')q.z=[low-.65,n*H+.65];
    if(q.name==='spindle')q.z=[low-.7,n*H+.7];
    if(['spindle','sleeve','S spindle','G spindle','J spindle','L spindle','b1','b2'].includes(q.name))q.end='ours';
  }
  for(const part of c.parts){
    const count=n+Number(part.repeat==='floor'||(cap&&part.repeat==='coupling'));
    for(let i=0;i<count;i++){
      const q={...part,i,cage:true};
      if(i===n&&part.capEnd!=null)q.z=[q.z[0],part.capEnd];
      all.push(q);
    }
  }
  return all;
}
export function place(m,part,pose){
  const {i,axis,body,z}=part,sh=pose.shafts,level=pose.storeys[i];
  let centre=m.axes[axis],angle=0,lift=0;
  if(body==='frame')return {centre,angle,z:z.map(x=>x+i*m.storey)};
  if(body==='inner')[angle,lift]=sh.inner;
  else if(body==='wedge'){
    const w=m.wedge;
    angle=w.azimuth;centre=add(centre,polar(w.outside-sh.hold*(w.outside-w.root),angle));
  } else if(body[0]==='A')angle=level.A[+body[1]];
  else if(body==='pegs')lift=sh.pegs;
  else if(body==='c')lift=sh.S;
  else if(body==='L')angle=level?level.L:pose.cap;
  else if(body.endsWith('shaft'))lift=sh[axis];
  else {angle=level[body];lift=sh[body];}
  return {centre,angle,z:z.map(x=>x+lift+i*m.storey)};
}
// At local z (before adding a storey or lift). Join like vertices on
// consecutive sections. The two neighbouring flares on the underside of
// the L floor slightly intersect in the print. Union the voids there.
export function section(m,q,z){
  if(q.shoulder){
    const [a,b]=q.shoulder,[u,v]=q.z;
    const k=z<a?1+(a-z)/(a-u)*(q.edgeScale[0]-1):z>b?1+(z-b)/(v-b)*(q.edgeScale[1]-1):1;
    return {outline:q.outline.map(([x,y])=>[x*k,y*k]),holes:q.holes};
  }
  if(q.cone){
    const [x,y,shoulder]=q.cone;
    const f=min(1,max(0,(q.z[1]-z)/(q.z[1]-shoulder)));
    return {outline:circle(m.L.pegs.shaft*f,[x,y],40),holes:[]};
  }
  if(q.mouth&&z<q.lip){
    const p=m.L.pegs;
    const radius=p.throat+(q.mouth-p.throat)*(q.lip-z)/(q.lip-q.z[0]);
    const holes=Array.from({length:p.count},(_,k)=>circle(radius,polar(p.orbit,p.phase+360*k/p.count),40));
    return {outline:q.outline,holes:[q.holes[0],...holes]};
  }
  if(q.square&&(z<q.square[0]||z>q.square[1])){
    const i=+(z>q.square[1]),f=(z-q.square[i])/(q.z[i]-q.square[i]);
    const r=m.rows[q.row],R=r.profile.at(-1)[0],r0=r.profile[0][0];
    const scale=1-f*m.lead.tipReduction/(R-r0);
    const profile=r.profile.map(([a,l,h])=>[r0+(a-r0)*scale,l,h]);
    return {outline:rim({...r,profile},q.bevel*f,q.skip),holes:q.holes};
  }
  return {outline:q.outline,holes:q.holes};
}
