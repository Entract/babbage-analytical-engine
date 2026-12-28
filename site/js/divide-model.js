// The assembled cut is one side of one station. The interruption cut is
// the upper stage at the next lower wire. No camera movement drives a part.
import * as T from '../vendor/three.module.min.js';
import {fittings,light} from './lifter-metal.js';
import {dimensions as D} from './lifter-data.js';
import {profile} from './lifters.js';
import {clamp} from './rockers.js';

const b=D.links;
const stepLevel={U:-73,W:47,D:84,B:59};

function latch(parent,metal,key,arm,y,step){
  // Two cuts in a short rack, above the web. A point enters from
  // outside when the shafts stop. No actuator is implied by this view.
  if(!(key in D.locks)) return ()=>{};
  const [x,z]=arm.pivot, mid=key[1]==='D'?1.5:-.5;
  const g=metal.group(parent,x,y+3.8,z);
  const local=metal.group(g);
  const outer=Math.PI*D.locks[key]/180;
  g.rotation.y=outer;
  const a=step/2, ends=a+4/155;
  const at=(theta,r)=>[r*Math.sin(theta),r*Math.cos(theta)];
  const p=[at(-ends,151),at(0,151),at(ends,151),at(ends,158)];
  for(const t of [a,-a])p.push(at(t+3/155,158),at(t,155),at(t-3/155,158));
  p.push(at(-ends,158));
  metal.angular(local,p,3,metal.brass).rotation.x=Math.PI/2;
  const nose=metal.group(g);
  metal.angular(nose,[[0,0],[-2.2,3],[-2.2,6],[2.2,6],[2.2,3]],2.6,metal.brown).rotation.x=Math.PI/2;
  return (pose,fraction)=>{
    local.rotation.y=(pose.position-mid)*step;
    nose.position.z=fraction<1?161:155.5;
  };
}
const viewNames={stack:'The selected lifting line',W:'The tens cam and roller',
  D:'The direct cam and roller',U:'The units cam and roller',break:'The interruption between adjacent wires'};

export function makeStation(scene,metal,state,view){
  const {group,steel,iron,brass,brown,black,bright,barrel,screw,strap,box}=metal;
  const {side,table,unit,layout}=state;
  const size=D.layouts[layout];
  const line=D.rods[side];
  const whole=view==='stack';
  const levels=table.filter(t=>t.key[0]===side && (whole||t.key[1]===view||
    (view==='W'&&t.key[1]==='B')));
  const root=group(scene);
  const links=[];
  const low=-170, high=0, head=124;
  const [ax,az]=line.axis, axis=[ax+size.post_shift,az];
  const top=whole?102:22, bottom=whole?-110:-31;
  barrel(root,0,bottom,0,10,top-bottom,steel,.6,48);
  for(const [y,m] of [[bottom-4,iron],[top-4,brass],[top,black]]){
    barrel(root,0,y,0,14.4,4,m,.65,56);
  }
  screw(root,0,top+4,0,5);
  for(const mount of levels){
    const key=mount.key, letter=key[1], arm=unit.arms[key];
    const y=whole?stepLevel[letter]:9;
    const disk=metal.wheel(root,mount,y-13);
    const web=metal.rocker(root,mount,arm,y,size.sleeve);
    disk.name='cam-'+key;
    web.g.name='arm-'+key;
    const [x,z]=arm.pivot;
    const kind=letter==='U'?'unit':'ten';
    const catchAt=latch(root,metal,key,arm,y,line[kind].step);
    const moving=group(root);
    moving.name='wire-'+key;
    let wire;
    const lo=letter==='U'?low:high, hi=letter==='U'? -D.gaps.split:head;
    if(whole){
      wire=barrel(moving,0,lo,0,D.gaps.radius,hi-lo,steel,D.gaps.bevel);
      barrel(moving,0,hi-5,0,7.1,2.4,brass,.36);
    }else{
      barrel(moving,0,-13,0,6.5,41,steel,.7);
      barrel(moving,0,27,0,7.2,2,brass,.5);
    }
    const hubLow=whole?y-24:-22;
    barrel(root,x,hubLow,z,6.5,y+10-hubLow,steel,.4);
    barrel(root,x,y+5.7,z,9.1,2.4,bright,.42,48);
    screw(root,x,y+8.1,z,4,-.23);
    if(!whole){
      // Show the bearing for a wire and the stationary pin beneath it.
      const [a,c]=letter==='D'?line.high:line.low;
      barrel(root,a,-29,c,6.5,12,brass,.6);
    }
    links.push((u,fraction)=>{
      const current=u.arms[key];
      catchAt(current,fraction);
      if(wire)wire.material=u.route.includes(key)?bright:steel;
      disk.rotation.y=-current.angle;
      web.g.rotation.y=(current.position-web.initial)*line[kind].step;
      moving.position.set(current.eye[0],whole?u.rods[key].z:0,current.eye[1]);
    });
  }
  if(whole){
    const foot=group(root), bottom=low-27;
    barrel(foot,axis[0],bottom,axis[1],10,300,steel,.5,48);
    barrel(root,axis[0],-123,axis[1],15.75,28,iron,.6,48,10.15);
    barrel(root,axis[0],-96,axis[1],15.75,3,brass,.3,48,10.15);
    barrel(root,axis[0],37,axis[1],15.75,18,iron,.6,48,10.15);
    barrel(root,axis[0],53,axis[1],15.75,4,brass,.36,48,10.15);
    const fingers={};
    for(const [name,xy,y,len] of [['L',line.low,low-D.gaps.foot,14],['H',line.high,-D.gaps.direct,48]]){
      const base=y-len;
      strap(foot,axis,xy,base,14,7,brown,8);
      barrel(foot,axis[0],base-7,axis[1],14,14,brass,.65);
      barrel(foot,xy[0],base-3.5,xy[1],7,7,brown,.5);
      fingers[name]=barrel(foot,xy[0],base+3.5,xy[1],D.gaps.radius,len-3.5,bright,D.gaps.bevel);
      fingers[name].name='finger-'+name;
    }
    const plate=group(root);
    plate.name='plate';
    const [x0,x1,z0,z1]=size.pad;
    box(plate,(x0+x1)/2,3,(z0+z1)/2,x1-x0,6,z1-z0,brass);
    for(const x of [x0+7,x1-7])for(const z of [z0+6,z1-6])screw(plate,x,6,z,3,x*.2);
    barrel(plate,100,6,261,11,3,iron,.5);
    barrel(plate,100,9,261,6.5,13,steel,.48);
    // Ends of the two guide rods beneath the plate, in the working section.
    for(const [x,z] of [[114,221],[100,302]]){
      const seat=[x,Math.min(z1-5,Math.max(z0+5,z))];
      strap(plate,[x,z],seat,3,19,6,brass,8);
      barrel(plate,x,-4,z,10.8,14,iron,.42,48,6.6);
      barrel(root,x,-145,z,6.5,316,steel,.6);
      barrel(root,x,170,z,8,2,brass,.45);
    }
    links.push((u)=>{
      foot.position.y=u.z;
      plate.position.y=head+D.gaps.plate+u.plate;
      for(const name of ['H','L'])fingers[name].visible=!!u.rods[side+name];
    });
  }
  return {root,update:s=>links.forEach(next=>next(s.unit,s.fraction))};
}

// The pad on the side of the upper plate acts on a shoe. A right-angle
// crank at the same radius avoids passing a solid lever through the donor.
// Origin at the undisturbed tip of the lower station's vertical stem.
export function interrupt(scene,M){
  const {group,barrel,box,strap,angular,screw,brass,bright,brown,steel,iron,black}=M;
  const root=group(scene);
  const centre=-b.front, donor=-b.front-b.rear;
  const pivot=[centre,0];
  const stems=[donor,0].map(x=>{
    const g=group(root,x);
    barrel(g,0,-91,0,b.wire,91,steel,1.3);
    barrel(g,0,-35,0,10.1,15,brass,.7);
    barrel(root,x,-61,0,11.4,15,iron,.7,56,b.wire+.13);
    barrel(root,x,-47,0,12,2,brass,.25,56,b.wire+.13);
    return g;
  });
  stems[0].name='donor';
  stems[1].name='recipient';
  const peg=group(stems[0],0,-27,0);
  peg.name='pin';
  barrel(peg,0,0,7,2.35,17,steel,.3,28).rotation.x=Math.PI/2;
  barrel(peg,0,0,16.9,b.pin,6.2,bright,.18,36).rotation.x=Math.PI/2;
  const sled=group(root);
  sled.name='shoe';
  // x >= donor - profile height + displacement for every point of the shoe.
  const contour=profile.map(([x,y])=>[donor-y,x-27]);
  contour.push([centre+5,13],[centre+5,-35]);
  const flank=group(sled,0,0,20);
  angular(flank,contour,7,brass);
  for(const y of [-27,5]){
    const bolt=group(sled,centre-3,y,23.5);
    bolt.rotation.x=Math.PI/2;
    screw(bolt,0,0,0,2.4);
  }
  // The slot cheeks straddle a vertical pin. Its end slips in depth as
  // the crank swings. Guides and return spring are omitted for clarity.
  box(sled,centre,16,24,16,6,15,iron);
  for(const dx of [-5.3,5.3])box(sled,centre+dx,25,27.5,4.6,12,13,brass);
  barrel(root,centre,-22,0,7,84,steel,.64);
  barrel(root,centre,29,0,11.5,9,iron,.52);
  const lever=group(root,pivot[0],0,pivot[1]);
  barrel(lever,0,39,0,11,14,brass,.66,56,7.1);
  barrel(root,centre,54,0,9.7,3,steel,.7);
  screw(root,centre,57,0,4,.65);
  strap(lever,[0,0],[b.front,0],46,11,6,iron,8,9);
  strap(lever,[0,0],[b.front,0],49,4,1.6,brass,10,9);
  strap(lever,[0,0],[0,b.rear],44,9,6,iron,8);
  barrel(lever,0,41,b.rear,5,6,iron,.4);
  barrel(lever,0,20,b.rear,3,21,steel,.4);
  barrel(lever,b.front,37.5,0,10.8,17,brass,.7,56,6.65);
  lever.name='bell-crank';
  const w=group(lever,b.front,0,0);
  w.name='w';
  barrel(w,0,b.gap,0,6.5,58,steel,.83);
  barrel(w,0,b.gap+55,0,9,4,bright,.46);
  const plunger=group(root);
  plunger.name='plunger';
  barrel(plunger,0,b.gap+59+b.spring,0,8.2,16,iron,.3);
  // The load at the cut. Only the approaching hub is included.
  barrel(plunger,0,b.gap+72+b.spring,0,15,4,brass,.5);
  return {root,update:s=>{
    const {sender,recipient}=s;
    stems[0].position.y=sender.plate;
    stems[1].position.y=recipient.plate;
    peg.visible=!sender.damaged.pin;
    sled.position.x=recipient.rear;
    lever.rotation.y=recipient.angle;
    w.position.y=recipient.w;
    plunger.position.y=recipient.slide;
  }};
}

export function workshop(ctx,container,drop){
  const renderer=new T.WebGLRenderer({canvas:ctx.canvas,context:ctx,alpha:true,antialias:true});
  const canvas=renderer.domElement;
  canvas.addEventListener('webglcontextlost',drop);
  container.replaceChildren(canvas);
  canvas.tabIndex=0;
  canvas.setAttribute('role','img');
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,2400);
  light(renderer,scene);
  const metal=fittings();
  let assembly,previous,feature,phi,elevation,zoom=1;
  const labels=container.parentElement.querySelector('.labels');
  let points=[],drag,current,detail=false;
  const c=new T.Vector3(), look=new T.Vector3();
  function render(){
    if(!assembly || container.hidden || !container.clientWidth)return;
    const w=container.clientWidth,h=container.clientHeight;
    const aspect=w/h;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    if(renderer.getPixelRatio()!==dpr)renderer.setPixelRatio(dpr);
    if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr))renderer.setSize(w,h,false);
    const dir=new T.Vector3(Math.sin(phi)*Math.cos(elevation),Math.sin(elevation),
                            Math.cos(phi)*Math.cos(elevation));
    camera.position.copy(look).addScaledVector(dir,1000);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    // Fit to named landmarks, with a fixed scale throughout a stroke.
    let x0=1e6,z0=1e6,x1=-1e6,z1=-1e6;
    for(const v of points){
      c.copy(v).applyMatrix4(camera.matrixWorldInverse);
      x0=Math.min(x0,c.x);x1=Math.max(x1,c.x);
      z0=Math.min(z0,c.y);z1=Math.max(z1,c.y);
    }
    const u=(x0+x1)/2,v=(z0+z1)/2;
    const size=Math.max(x1-x0,(z1-z0)*aspect)*.54/zoom;
    Object.assign(camera,{left:u-size,right:u+size,top:v+size/aspect,bottom:v-size/aspect});
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    annotate(w,h);
  }
  function selected(){
    const k=feature==='stack'?'W':feature;
    return current.unit.arms[current.side+k]||current.unit.arms[current.side+'B'];
  }
  function annotate(w,h){
    const labelsToDraw=[];
    const leader=(text,spot,at,level)=>{
      c.set(...spot).project(camera);
      const x=(1+c.x)*w/2,y=(1-c.y)*h/2;
      if(x<3||x>w-3||y<3||y>h-3||zoom>1.3)return;
      const ex=at*w, ey=level*h;
      if(Math.hypot(ex-x,ey-y)<41)return;
      const inward=at>.5?-1:1;
      const ink='#344757';
      labelsToDraw.push(`<path d="M${x},${y} L${ex+inward*18},${ey} H${ex}" stroke="${ink}" stroke-width="1" fill="none"/>
      <circle cx="${x}" cy="${y}" r="2.6" stroke="#fff9e6" fill="${ink}"/>
      <text x="${ex}" y="${ey-5}" text-anchor="${at>.5?'end':'start'}" fill="${ink}">${text}</text>`);
    };
    const unit=current.unit;
    if(feature==='break'){
      leader(current.sender.damaged.pin?'Pin removed':'Pin '+current.sender.i,[-187,current.sender.plate-27,24],.07,.75);
      if(!detail)leader('Wire '+current.recipient.i,[-1,22,-b.front*Math.sin(current.recipient.angle)],.95,.29);
      else leader('Sliding shoe',[-174+current.recipient.rear,-6,23.5],.92,.34);
    }else if(feature==='stack'){
      if(detail){
        const half=unit.rods[current.side+'U'];
        const direct=unit.route[0]===current.side+'H';
        const upper=direct && unit.arms[current.side+'D'] || selected();
        const pin=unit.rods[current.side+'H'];
        leader(direct?'Tall finger':'Lower wire',direct?[pin.xy[0],pin.z-24,pin.xy[1]]:
          [half.xy[0],half.z-24,half.xy[1]],.065,.8);
        leader('Upper wire',[upper.eye[0],36,upper.eye[1]],.94,.28);
      }else if(w>=460){
        leader('Plate',[96,131+unit.plate,259],.94,.13);
        leader('Units',[-43,-79,25],.055,.79);
        leader('Tens',[-43,38,25],.055,.23);
      }
    }else{
      const arm=selected(), p=arm.point;
      leader('Contact',[p[0],-4,p[1]],w<445?.08:.09,.16);
      if(!detail && w>=445)leader('Guide',[arm.eye[0],13,arm.eye[1]],.94,.46);
    }
    labels.innerHTML=labelsToDraw.length?`<svg viewBox="0 0 ${w} ${h}">${labelsToDraw.join('')}</svg>`:'';
  }
  function labelToggle(){
    document.getElementById('closeup').textContent=detail?'Whole view':
      feature==='stack'?'Wire ends':feature==='break'?'Pin & shoe':'Roller';

  }
  function fit(){
    points=[];
    const block=(x1,y1,z1,x2,y2,z2)=>{
      for(const x of [x1,x2])for(const y of [y1,y2])for(const z of [z1,z2])
        points.push(new T.Vector3(x,y,z));
    };
    if(detail){
      if(feature==='break') block(-199,-37,0,-140,50,37);
      else if(feature==='stack')block(57,-52,230,141,79,283);
      else {
        const a=selected().roller;
        block(a[0]-25,-14,a[1]-25,a[0]+25,17,a[1]+25);
      }
    }else if(feature==='stack'){
      block(-76,-112,-76,78,109,77);
      block(66,-198,215,193,179,308);
    }else if(feature==='break'){
      block(-200,-92,-10,-134,62,35);
      block(-20,-92,-30,19,106,13);
    }else{
      block(-78,-28,-78,91,23,85);
      block(18,-29,135,162,28,282);
    }
    look.set(0,0,0);
    for(const v of points)look.add(v);
    look.multiplyScalar(1/points.length);
  }
  function reset(close=false){
    detail=close;
    fit();
    labelToggle();
    phi=feature==='break'?-.23:feature==='stack'?-1.14:-1.43;
    elevation=feature==='break'?.39:feature==='stack'?.45:1.04;
    if(detail){
      if(feature==='break'){phi=-.45;elevation=.18;}
      else if(feature==='stack'){phi=current.side==='C'?-.54:-.44;elevation=.05;}
      else {const p=selected().roller;phi=Math.atan2(p[0],p[1])+.63;elevation=-.39;}
    }
    zoom=1;
    render();
  }
  function zoomBy(factor){
    zoom=clamp(zoom*factor,.55,2.8);
    render();
  }
  canvas.onpointerdown=e=>{
    drag={x:e.clientX,y:e.clientY,a:phi,b:elevation};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag)return;
    phi=drag.a-(e.clientX-drag.x)*.011;
    elevation=clamp(drag.b+(e.clientY-drag.y)*.009,-1.47,1.52);
    render();
  };
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=undefined;};
  canvas.onkeydown=e=>{
    switch(e.key){
      case '+':case '=':zoomBy(1.16);break;
      case '-':zoomBy(1/1.16);break;
      case 'ArrowLeft':phi-=.16;break;
      case 'ArrowRight':phi+=.16;break;
      case 'ArrowUp':elevation=clamp(elevation+.13,-1.47,1.52);break;
      case 'ArrowDown':elevation=clamp(elevation-.13,-1.47,1.52);break;
      case 'Home':reset();break;
      default:return;
    }
    e.preventDefault();render();
  };
  new ResizeObserver(()=>render()).observe(container);
  function draw(state,view){
    current=state;
    const id=[state.tag,state.side,state.layout,view].join('/');
    const followDetail=detail && feature===view && id!==previous;
    const orient=feature!==view || followDetail;
    if(id!==previous){
      if(assembly)scene.remove(assembly.root);
      previous=id;
      feature=view;
      assembly=view==='break'?interrupt(scene,metal):makeStation(scene,metal,state,view);
      canvas.setAttribute('aria-label',viewNames[view]+'. Rotate with arrow keys. Use plus or minus to zoom.');
      fit();
    }
    assembly.update(state);
    if(orient)reset(followDetail);else render();
  }
  return {draw,reset:()=>reset(),zoomBy,detail:()=>reset(!detail)};
}
