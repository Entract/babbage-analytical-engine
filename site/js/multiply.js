// The page reads the turns of the two trains. Only the closing check
// compares their answer with an arithmetic expression.
import { orders } from '../machine/both.js';
const $=s=>document.querySelector(s), many=s=>[...document.querySelectorAll(s)];
const form=$('#hand'), op=$('#op'), a=$('#a'), b=$('#b'), floor=$('#floor');
const MARK=new URL(import.meta.url).search, unit=.0254, T=548, W=94;
const sharing=new URLSearchParams(location.search).has('share');
if(sharing){document.body.classList.add('share');$('#card').hidden=false;}
const calm=new URLSearchParams(location.search).has('still')||matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=s=>String(s).replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const digit=x=>(Math.round(-x/18)%10+10)%10;
const trials={
  tooth:['9','1','A broad tooth of L is gone. Its neighbour can still pass the turn on.'],
  nought:['23','101','The middle pass should move the number down without adding it. P stays up and counts it.'],
  pegs:['9','2','The pegs hold L when the carriage needs to turn it back.'],
  apart:['473','23','L and S now stand 4.2 inches apart. Their teeth can no longer reach each other.']
};
let S,M,visual=false,plain=false,view='both',dirty=true,pendingPack=false;
let config,worker,id=0,packets=[],all=false,playing=false,time=0,length=0,rows=[],ended=false,request=0;
const labels=Array.from({length:6},()=>[0,1].map(()=>{
  const e=document.createElement('span'); $('#beside').append(e);return e;
}));
const fail3d=()=>{
  plain=true;visual=false;pendingPack=false;$('#plain').hidden=false;$('#beside').hidden=true;
  $('.views').hidden=true;floor.querySelector('canvas')?.setAttribute('hidden','');
  $('#loading').textContent='The calculation still works without the 3D view.';
  dirty=true;
};
function camera(){
  if(!visual)return;
  const [w,h]=S.size,up=getComputedStyle($('.panel')).position==='relative';
  const left=up?0:$('.panel').getBoundingClientRect().right;
  const top=$('.top').getBoundingClientRect().bottom+6;
  const bottom=Math.min(h,$('.deck').getBoundingClientRect().top)-5;
  const wide=Math.max(120,w-left-14),high=Math.max(90,bottom-top);
  const above=view==='above',joint=view==='joint';
  const fov=above?5:19;
  const width=above?.52:joint?.29:.6,height=above?.325:joint?.26:.635;
  const d=Math.max(width*h/wide,height*h/high)/(2*Math.tan(fov*Math.PI/360));
  const cut=sharing?.195:above?.086:joint?.195:.517;
  Object.assign(S.P,{x:joint?.191:.102,y:above?.06:joint?.115:.245,z:joint?.032:0,
    sx:left/(2*w),sy:(1-(top+bottom)/h)/2,d,fov,az:joint?.11:above?0:-.065,po:above?.0001:joint?1.06:1.415,
    cut,plan:above?.2:.4,sheet:.05});
  if(sharing) Object.assign(S.P,{x:.163,y:.102,z:.015,d:1.04,fov:15,po:.99,az:-.12,sx:.22,sy:0,plan:.26});
  M.cut.value=cut; M.stale=true;S.touch();dirty=true;
  // Reproject only after the stage has updated the camera matrix.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{dirty=true;}));
}
function selected(){return config?.trial==='apart'?'apart':'mill';}
async function choosePack(){
  if(!S||!S.machine||plain)return;
  const name=selected(),ticket=++request;
  if(!S.here[name])pendingPack=true;
  try{
    const pack=S.here[name]||await loadPack(name);
    if(ticket!==request){if(pack!==M)pack.group.visible=false;M?.activate();return;}
    if(M&&M!==pack)M.group.visible=false;
    M=pack; M.activate();M.without(null,null,config?.trial==='tooth'?'filed':'');
    pendingPack=false;visual=true;camera();dirty=true;floor.classList.add('up');
    if(!packets.length&&!playing)$('#loading').textContent='';
  }catch{fail3d();}
}
const pending=new Map();
function loadPack(name){
  if(!pending.has(name))pending.set(name,S.bring(name));
  return pending.get(name);
}
async function startView(){
  try{
    if(new URLSearchParams(location.search).has('flat')||!window.WebGL2RenderingContext)return fail3d();
    const [{stage},mounts]=await Promise.all([import('./stage.js'),fetch('data/mill-mounts.json'+MARK).then(r=>r.json())]);
    const at=p=>({x:p.origin[0]*unit,z:p.origin[1]*unit,turned:-p.angle*Math.PI/180});
    S=await stage(floor,{at:{tower:{through:6,sharedS:true},mill:at(mounts[0]),apart:at(mounts[1])}});
    S.canvas.addEventListener('webglcontextlost',fail3d);
    await Promise.all([S.ready,S.stands]);
    // The bottom five S bodies and their bridges belong to the new pack.
    // Keep the carriage spindle and the wheels above it.
    S.day(.77);
    await choosePack();
    new ResizeObserver(camera).observe(floor);
    new ResizeObserver(camera).observe($('.deck'));
  }catch{fail3d();}
}
for(const button of many('[data-view]'))button.onclick=()=>{
  view=button.dataset.view;
  for(const other of many('[data-view]'))other.setAttribute('aria-pressed',String(other===button));
  camera();
};

function orderList(c){
  if(c.minus)return [{op:'clear'},{op:'enter'},{op:'-'}];
  return c.y==='0'?[{op:'clear'}]:[...orders(c.y)];
}
function initial(c){
  const tower=new Float32Array(T),wheels=new Float32Array(W);
  const sets=c.minus?[c.y,'0',c.x,'0']:[c.x.padEnd(c.x.length+c.y.length-1,'0'),'0','0','0'];
  for(let i=0;i<30;i++){
    for(let k=0;k<3;k++)tower[18*i+2*k]=162;
    tower[18*i+12]=c.minus?-18:18;
    if(i<5)sets.forEach((v,j)=>wheels[16*i+2*j]=-18*Number(v.at(-i-1)||0));
  }
  tower[542]=c.minus?-18:18; tower[546]=-.5;wheels[80]=.65;
  return {tower,wheels,n:1,seconds:0,stages:[],first:true,pass:0,order:{op:'rest'}};
}
function ledger(c){
  many('#account tbody').forEach(t=>t.remove());
  let body,col;
  rows=orderList(c).map((o,i)=>{
    if(!body||col!==o.col){
      body=$('#account').createTBody(); col=o.col;
      body.setAttribute('aria-label',col==null?'Setting the carriage':['Units','Tens','Hundreds','Thousands','Ten thousands'][c.y.length-col-1]);
    }
    const row=body.insertRow(),label=document.createElement('th');
    label.scope='row';label.textContent=i+1;row.append(label);
    const given=row.insertCell(),value=row.insertCell();
    const shift=c.y.length-1-col;
    given.textContent=o.op==='clear'?'Clear':o.op==='enter'?fmt(c.x):o.op==='-'?'− '+fmt(c.y):
      o.op==='idle'?'One place down':'+ '+fmt(c.x.padEnd(c.x.length+shift,'0'));
    value.className='sum'; value.textContent='—';row.className='wait';
    return {row,value};
  });
}
function pause(on){
  playing=!on; $('#play').textContent=playing?'Pause':ended?'Replay':'Play';
}
function reset(c){
  config=c;id++;all=false;ended=false;packets=[];time=length=0;pause(true);
  c.rest=initial(c);ledger(c);dirty=true;
  $('#go').textContent=c.minus?'Take away':'Multiply';
  $('#play').disabled=$('#scrub').disabled=true;$('#scrub').value=0;
  $('#scrub').style.setProperty('--at','0%');
  $('#verdict').textContent=$('#wrong').textContent='';
  $('#stroke').textContent=c.minus?'The first number goes in. The second turns the carriage the other way.':
    c.y==='0'?'With a multiplier of nought the carriage only needs clearing.':
    'The number passes between two sets of wheels. The carriage adds it as it goes.';
  $('#passes').scrollTop=0;$('#restore').hidden=!c.trial;$('#trial').textContent=trials[c.trial]?.[2]||'';
  many('[data-trial]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.trial===c.trial)));
  if(visual||pendingPack)choosePack();
}
function inputs(){
  const x=a.value.trim(),y=b.value.trim(),minus=op.value==='-';
  for(const e of [a,b])e.removeAttribute('aria-invalid');
  const error=[a,b].find(e=>!/^\d{1,5}$/.test(e.value.trim()));
  if(error||(!minus&&x.length+y.length>6)){
    $('#wrong').textContent=error?'Give each number one to five digits, with no signs or spaces.':'Use at most six digits between the two numbers.';
    (error||b).setAttribute('aria-invalid','true');return;
  }
  return {x:String(+x),y:String(+y),minus};
}
function hash(){
  const m=/^#(\d{1,5})(x|-)(\d{1,5})$/.exec(location.hash);
  if(m&&(m[2]==='-'||m[1].length+m[3].length<=6)){a.value=m[1];b.value=m[3];op.value=m[2];}
  else {a.value='473';b.value='23';op.value='x';}
  reset(inputs());
}
function finish(){
  const q=packets.at(-1),c=config;
  ended=true;pause(true);
  if(q.stop){$('#stroke').textContent='The reading is the last one before the parts stuck.';$('#verdict').textContent='The mill stopped. '+(c.trial==='pegs'?'The pegs are holding L.':q.stop);return;}
  const value=c.minus?+c.x-Number(c.y):+c.x*Number(c.y);
  const actual=c.minus&&q.top>.1?Number(BigInt(q.read)-10n**BigInt(q.read.length)):Number(q.read);
  const sign=c.minus?' − ':' × ';
  const line=fmt(c.x)+sign+fmt(c.y);
  const checked=actual===value;
  $('#verdict').textContent=checked?line+' = '+fmt(actual)+(c.trial==='tooth'?'. The missing tooth delays S by a fraction of a degree.':''):
    'The carriage shows '+fmt(actual)+'. '+line+' should give '+fmt(value)+'.';
  if(actual<0)$('#stroke').textContent='The pin above the last wheel rose. The thirty wheels show the complement, ending in '+q.read.slice(-6)+'.';
}
function receive({data:q}){
  if(q.id!==id)return;
  if(q.failed){$('#loading').textContent=q.failed;pause(true);return;}
  if(q.done){
    all=true;
    if(calm||time>=length){time=length;dirty=true;}
    $('#loading').textContent=plain?'Showing the readings without 3D.':'';return;
  }
  q.start=length;length+=q.seconds;packets.push(q);
  if(q.first){$('#loading').textContent='';$('#play').disabled=$('#scrub').disabled=false;}
  dirty=true;
}
function run(trial=''){
  const c=inputs();if(!c)return;
  reset({...c,trial});
  const panel=$('.panel');
  if(getComputedStyle(panel).position==='relative'){
    if(trial||scrollY>0)form.scrollIntoView({block:'start'});
  }else panel.scrollTop=innerHeight<600?form.offsetTop-70:0;
  history.replaceState(null,'','#'+c.x+op.value+c.y);
  if(!worker){
    worker=new Worker('js/multiply-worker.js'+MARK,{type:'module'});
    worker.onmessage=receive;
    worker.onerror=()=>{pause(true);$('#loading').textContent='The mill could not load. Reload the page to try again.';worker=null;};
  }
  $('#loading').textContent='Setting the wheels…';
  pause(calm);
  worker.postMessage({id,a:c.x,b:c.y,change:trial,start:'0',op:op.value});
}
form.onsubmit=e=>{e.preventDefault();run();};
form.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&(e.target===a||e.target===b)){
    e.preventDefault();
    if(!e.repeat)form.requestSubmit();
  }
});
for(const e of [a,b,op])e.oninput=()=>{
  $('#go').textContent=op.value==='-'?'Take away':'Multiply';
  const c=inputs();if(c)reset(c);else pause(true);
};
$('#any').onclick=()=>{
  const n=1+Math.floor(Math.random()*3);
  a.value=String(1+Math.floor(Math.random()*(10**(6-n)-1)));
  b.value=String(1+Math.floor(Math.random()*(10**n-1)));
  reset(inputs());
};
many('[data-trial]').forEach(e=>e.onclick=()=>{
  [a.value,b.value]=trials[e.dataset.trial];op.value='x';run(e.dataset.trial);
});
$('#restore').onclick=()=>run();
$('#play').onclick=()=>{
  if(ended){ended=false;time=0;$('#verdict').textContent='';dirty=true;}
  pause(playing);
};
$('#scrub').oninput=e=>{
  time=length*e.target.value/1000;ended=false;pause(true);dirty=true;$('#verdict').textContent='';
};
window.addEventListener('hashchange',()=>{if(location.hash!=='#hand')hash();});

function exhibit(p,seconds){
  const pos=Math.min(p.n-1,seconds*60),i=Math.floor(pos),j=Math.min(i+1,p.n-1),u=pos-i;
  const turn=(v,w,k)=>v[i*w+k]*(1-u)+v[j*w+k]*u;
  const k=packets.indexOf(p);
  const carriage=[],sets=Array.from({length:4},()=>[]);
  for(let n=0;n<6;n++){
    const offset=config.minus&&p.order?.op!=='rest'?0:9;
    carriage.push((digit(turn(p.tower,T,18*n))+offset)%10);
    if(n<5)for(let l=0;l<4;l++)sets[l].push(digit(turn(p.wheels,W,16*n+2*l)));
  }
  const setsShown=config.minus&&p.pass<2?[2,3]:[0,1];
  const reading=carriage.slice().reverse().join('');
  if(visual){
    S.pose(p.tower,i*T,j*T,u); M.pose(p.wheels,i*W,j*W,u);M.stale=true;
    const [width,height]=S.size,project=(x,y,z)=>S.spot(unit*x,unit*y,unit*z);
    const small=width<620;
    labels.forEach(([left,right],n)=>{
      const h=3.697*n;
      const l=project(0,h+1.9,0),r=project(9.63,h+1.68,-2.81);
      l[0]=project(-3.9,h,3.6)[0]-14;
      r[0]=project(12.8,h,-2.1)[0]+15;
      for(const [e,[x,y],isRight] of [[left,l,false],[right,r,true]]){
        e.hidden=view!=='both'||y<$('.top').getBoundingClientRect().bottom||y>height-10||(isRight&&n===5);
        if(e.hidden)continue;
        const text=isRight?setsShown.map(a=>sets[a][n]).join(small?' ':'  '):String(carriage[n]);
        e.className=e.textContent!==text?'turn':'';
        e.textContent=text;e.style.transform='translate('+x+'px,'+y+'px) translate('+(isRight?'0':'-100%')+',-50%)';
      }
    });
  }
  $('#total').textContent=reading;
  $('#sets').textContent=setsShown.map(a=>sets[a].slice().reverse().join('')).join('   ');
  if(k<0)return;
  rows.forEach(({row,value},n)=>{
    const earlier=n<k,current=n===k;
    row.className=earlier?'':current?'live':'wait';
    const result=packets[n]?.read;
    value.textContent=earlier&&result?fmt(result.slice(-6)):current?fmt(reading):'—';
    if(current&&config.minus&&p.order?.op==='clear'&&seconds<p.seconds)value.textContent='…';
  });
  const box=$('#passes'),line=rows[k]?.row;
  if(line&&playing&&line.offsetTop+line.offsetHeight>box.scrollTop+box.clientHeight)
    box.scrollTop=line.offsetTop+line.offsetHeight-box.clientHeight;
  const stage=p.stages.find(([,a,b])=>seconds>=a&&seconds<b)?.[0]||'';
  const o=p.order||{},caption=o.op==='clear'?'The arms bring the carriage to nought.':
    o.op==='enter'?'The first number goes through J and onto the carriage.':
    o.op==='-'?'G gives the second number, turning the carriage backwards.':
    o.op==='idle'?(config.trial==='nought'?'P stays up and counts the shift.':'P is down. The number moves one place without being added.'):
    o.down?'S rises. The carriage gets the number one place lower.':
    'Set '+o.from+' gives the number. Set '+o.to+' keeps it.';
  const words=config.trial==='apart'?'The gap between L and S breaks the train.':stage==='E rises'?'The wires lift the sectors wherever a ten is due.':
    stage==='G turns'?(p.carried.length?'The raised sectors turn the next wheels together.':'No sector needs to turn a wheel this time.'):
    stage==='G clears h'?'The carrying shaft turns back to clear its stop.':
    stage==='insert pegs'?'The pointed pegs line up the long wheels.':caption;
  $('#stroke').textContent='Pass '+(k+1)+' of '+rows.length+'. '+words;
  if(ended)finish();
  const progress=length?time/length:0;
  $('#scrub').value=1000*progress;$('#scrub').style.setProperty('--at',(100*progress)+'%');
}
let last=0;
function tick(now){
  const dt=Math.min(.65,(now-last)/1000);last=now;
  if(playing&&time<length&&!pendingPack&&!document.hidden){
    time=Math.min(length,time+dt*($('#slow').checked?.33:1));dirty=true;
  }
  if(dirty&&config){
    dirty=false;
    const p=packets.find(q=>q.start+q.seconds>time)||packets.at(-1);
    exhibit(p||config.rest,p?time-p.start:0);
    if(p&&all&&time>=length)finish();
  }
  requestAnimationFrame(tick);
}
if(form.touched){
  const c=inputs();if(c)reset(c);
}else hash();
startView();requestAnimationFrame(tick);
if(form.early)run();
