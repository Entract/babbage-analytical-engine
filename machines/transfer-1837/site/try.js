// Standalone check with the same unpacker, axes and units as the carriage.
import * as T from '../../../site/vendor/three.module.min.js';
import {unpack} from '../../../site/js/machine.js';
const $=q=>document.querySelector(q), sets=$('#sets'), state=$('#state'), clock=$('#time');
const registers=['A₁','A₂','A₃','A₄'];
const initial=['29037','81495','50926','00000'];
const query=new URL(location.href).searchParams;
const shade=query.has('ao');
if(Array.from($('#change').options).some(o=>o.value===query.get('change')))
  $('#change').value=query.get('change');
for(let i=0;i<4;i++){
  const name=registers[i], opt=new Option(name,i+1);
  $('#give').add(opt);$('#to').add(opt.cloneNode(true));
  sets.insertAdjacentHTML('beforeend','<label for="r'+i+'">'+name+'</label><input id="r'+i+
    '" required inputmode="numeric" pattern="[0-9]{1,5}" maxlength="5" value="'+initial[i]+
    '"><output id="v'+i+'" aria-label="Reading '+name+'">·····</output>');
}
$('#to').value='4';
const canvas=$('canvas'), scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,5);
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio));
scene.add(new T.HemisphereLight(0xfff9ea,0xd3dce3,1.35));
for(const [x,y,z,c,intensity] of [[-4,6,-3,0xfff2d4,2.1],[2,1,-4,0xdbe5ff,1],[1,4,4,0xffefc9,2.4]]){
  const sun=new T.DirectionalLight(c,intensity);sun.position.set(x,y,z);scene.add(sun);
}
const draw=()=>renderer.render(scene,camera);
const target=new T.Vector3(0,.239,.062);
let yaw,pitch,zoom,ao=shade;
function view(){
  const {clientWidth:w,clientHeight:h}=canvas;
  renderer.setSize(w,h,false);
  const c=Math.cos(pitch), d=Math.sin(pitch);
  camera.position.set(Math.sin(yaw)*c,d,-Math.cos(yaw)*c).add(target);
  camera.up.set(-Math.sin(yaw)*d,c,Math.cos(yaw)*d);
  camera.lookAt(target);
  const half=Math.max(.31*Math.abs(c)+.139*Math.abs(d),.157*h/w)/zoom;
  camera.top=half;camera.bottom=-half;camera.right=half*w/h;camera.left=-camera.right;
  camera.updateProjectionMatrix();draw();
}
function reset(plan){
  yaw=plan?Math.PI:.65;pitch=plan?Math.PI/2:.23;zoom=plan?1.12:1;
  target.x=plan?-.009:0;target.z=plan ? .052 : .062;
  $('#plan').setAttribute('aria-pressed',plan);
  $('#side').setAttribute('aria-pressed',!plan);view();
}
$('#side').onclick=()=>reset(false);$('#plan').onclick=()=>reset(true);
$('#fit').onclick=()=>{zoom=1;view();};
reset(false);
new ResizeObserver(view).observe($('main'));
let startDrag;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);startDrag=[e.clientX,e.clientY,yaw,pitch];};
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  const [x,y,a,b]=startDrag;
  yaw=a+(e.clientX-x)*.009;
  pitch=T.MathUtils.clamp(b+(e.clientY-y)*.008,-Math.PI/2,Math.PI/2);view();
};
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.65,7);view();};

function make([[H,at],rest]){
  const R=H.run, S=H.solids, N=R.storeys, inch=.0254, base=at(Float32Array,S.at);
  const shapes=at(Uint16Array,S.geo),mats=at(Uint8Array,S.mat);
  const cache=new Map(),plain=new T.MeshBasicMaterial({vertexColors:true});
  const lit=H.mats.map(([r,g,b])=>new T.MeshStandardMaterial({
    vertexColors:true,color:new T.Color(r,g,b),roughness:.43,metalness:.27}));
  function geometry(id){
    if(cache.has(id))return cache.get(id);
    const g=H.geo[id],p=at(Int16Array,g.pos),o=at(Int8Array,g.nor),a=at(Uint8Array,g.ao);
    const P=new Float32Array(3*g.v), nor=new Float32Array(P.length),colors=new Float32Array(P.length);
    for(let i=0;i<g.v;i++){
      let x=o[2*i]/127,y=o[2*i+1]/127,z=1-Math.abs(x)-Math.abs(y);
      if(z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)];
      const l=Math.hypot(x,y,z)||1;
      nor.set([x/l,y/l,z/l],3*i);
      for(let j=0;j<3;j++){
        P[3*i+j]=p[3*i+j]*g.unit+g.mid[j];
        colors[3*i+j]=.04+.96*(a[i]/255)**1.62;
      }
    }
    const mesh=new T.BufferGeometry();
    for(const [name,arr] of Object.entries({position:P,normal:nor,color:colors}))
      mesh.setAttribute(name,new T.BufferAttribute(arr,3));
    const lod=['1','2'].includes(query.get('lod'))?Number(query.get('lod')):0;
    mesh.setIndex(new T.BufferAttribute(at(Uint16Array,g.lod[lod]),1));cache.set(id,mesh);
    return mesh;
  }
  const slots=Array.from({length:S.n},(_,i)=>{
    const b=R.bodies[Math.floor(i/N)], j=i%N, k=R.each.indexOf(b);
    const slot=k>=0?j*R.each.length+k:R.all.includes(b)?N*R.each.length+R.all.indexOf(b):-1;
    const mesh=new T.Mesh(geometry(shapes[i]),lit[mats[i]]);
    const [x,z]=R.axis[b];
    mesh.matrixAutoUpdate=false;scene.add(mesh);
    const M=new T.Matrix4(),e=M.elements;
    for(let u=0;u<12;u++)e[4*Math.floor(u/3)+u%3]=base[12*i+u];
    return {b,mesh,M,x:x*inch,z:z*inch,k:slot*2};
  });
  return (v,change)=>{
    for(const [i,{b,mesh,M,x,z,k}] of slots.entries()){
      mesh.visible=!(change==='frame'&&b==='frame'
        ||(change==='wedges'||change==='both')&&b==='wedge');
      const bare=(change==='pegs'||change==='both')&&b==='pegs';
      mesh.geometry=geometry(bare?R.bare[i%N]:change==='lug'&&i===0?R.filed:shapes[i]);
      mesh.material=ao?plain:lit[mats[i]];
      const m=mesh.matrix;
      if(k<0)m.copy(M);
      else{
        const a=-(v[k]-rest[k])*Math.PI/180,d=(v[k+1]-rest[k+1])*inch;
        const s=Math.sin(a),c=Math.cos(a),r=R.slide[b];
        m.makeRotationY(a);
        if(r)m.setPosition(d*r[0],0,d*r[1]);
        else m.setPosition(x-x*c-z*s,d,z+x*s-z*c);
        m.multiply(M);
      }
      mesh.matrixWorldNeedsUpdate=true;
    }
    draw();
  };
}

let set,film,row=0,running=false,then,requested=0;
const busy=b=>{for(const e of document.querySelectorAll('form button,#play,#end,#time'))e.disabled=b;};
function show(i){
  if(!film)return;
  clock.value=row=i;
  const v=film.data.subarray(i*film.wide,(i+1)*film.wide);
  set(v,film.change);
  const stage=film.stages.find(q=>q[3]>=i/60);
  state.textContent=i===film.n-1?(film.stop?'Stopped · '+film.stop:'At rest · '+film.read.join('  ')):
    (stage?.[1]||'At rest')+' · '+(i/60).toFixed(2)+' s';
  for(let k=0;k<4;k++){
    const digits=Array.from({length:5},(_,j)=>(Math.round(-v[2*(8*j+k)]/18)%10+10)%10);
    $('#v'+k).value=digits.reverse().join('');
  }
}
function pause(){running=false;$('#play').textContent='Play';}
function tick(){
  if(!running)return;
  const i=Math.min(film.n-1,Math.floor((performance.now()-then)*.06));
  if(i!==row)show(i);
  if(i===film.n-1)pause();else requestAnimationFrame(tick);
}
function play(){
  if(running){pause();return;}
  if(row===film.n-1)show(0);
  then=performance.now()-row/.06;running=true;$('#play').textContent='Pause';tick();
}
$('#play').onclick=play;
clock.oninput=()=>{pause();show(+clock.value);};
$('#end').onclick=()=>{pause();show(film.n-1);};
$('#light').setAttribute('aria-pressed',ao);
$('#light').onclick=()=>{ao=!ao;$('#light').setAttribute('aria-pressed',ao);show(row);};
const t0=performance.now(),worker=new Worker('./wheels-worker.js',{type:'module'});
function send(fresh,empty=false){
  pause();busy(true);
  const from=+$('#give').value,to=+$('#to').value,shift=$('#shift').value;
  const change=$('#change').value;
  const start=fresh?initial.map((_,i)=>$('#r'+i).value):null;
  const order=shift==='clear'?{clear:from}:{from,to,up:+shift};
  worker.postMessage({id:++requested,start,change,do:empty?[]:[order]});
}
const failure=e=>{state.textContent=e.message||(typeof e==='string'?e:'Worker unavailable. Use the local preview server.');busy(false);};
worker.onerror=failure;
const ready=Promise.all([unpack('./wheels.pack'),fetch('./rest.json').then(r=>r.json())]).then(make);
worker.onmessage=async({data:f})=>{
  if(f.id!==requested)return;
  if(f.failed){failure(f.failed);return;}
  if(f.part!=null){state.textContent='Working · '+Math.round(100*f.part)+'%';return;}
  const ms=()=>Math.round(performance.now()-t0),first=ms();
  try{
    set=await ready;film=f;clock.max=f.n-1;show(0);
    if(f.id===1){
      // One synchronous pixel read, only for this check, so the first
      // image time includes rasterization, even in a throttled preview.
      const gl=renderer.getContext();
      gl.readPixels(gl.drawingBufferWidth>>1,gl.drawingBufferHeight>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      $('#timing').textContent='Worker '+first+' ms · first image '+Math.round(performance.now())+' ms';
    }
    busy(false);
    if(f.n>1)play();
  }catch(e){failure(e);}
};
$('form').onsubmit=e=>{e.preventDefault();send(true);};
$('#again').onclick=()=>send(false);
send(true,true);
