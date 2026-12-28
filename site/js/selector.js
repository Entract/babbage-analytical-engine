import {pose,explain} from './selector-steps.js';

const by=id=>document.getElementById(id);
const put=(id,value)=>{by(id).textContent=value;};
const steps=[...document.querySelectorAll('.steps button')];
const picks=[by('a'),by('b')], faults=[...document.querySelectorAll('[data-fault]')];
const ink='#cedae2', brass='#ffda8b', bad='#ffaf90', sky='#263642';
let current;

// The diagram illustrates measured outcomes and logical steps. Its short
// vertical lifts, lateral spread and scale divisions are not dimensions.
function draw(p) {
  const {run,step,up,stopped}=p;
  const first=run.choice.first, parts=by('parts');
  parts.replaceChildren();
  function svg(tag, attrs, parent=parts){
    const node=document.createElementNS(parts.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    parent.append(node);
    return node;
  }
  function line(parent,d,stroke,width=2){
    svg('path',{d,stroke,'stroke-width':width,fill:'none'},parent);
  }
  const dot=(g,x,y,r,fill,stroke=sky,width=1)=>svg('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':width},g);
  const slab=(g,x,y,w,h,fill,stroke=sky)=>svg('rect',{x,y,width:w,height:h,rx:1.75,fill,stroke},g);
  const tag=(g,y,text,colour=ink,size=27)=>{
    svg('text',{y,fill:colour,'font-size':size,'text-anchor':'middle'},g).textContent=text;
  };
  for(const y of [122,238]){
    slab(parts,3,y,714,7,'#526776');
    line(parts,'M3 '+y+'h714','#8399a2',1);
  }
  for(const {station:n,text} of run.choice.stations){
    const active=up.includes(n), blocked=first.includes(n)&&!active;
    const colour=active?(stopped?bad:brass):ink;
    const g=svg('g',{transform:'translate('+(80*n-40)+' 0)'});
    tag(g,27,n+'×',colour,25);
    const ring=svg('g',{opacity:first.includes(n)?1:.72},g);
    dot(ring,0,78,35,sky,colour,active?2.3:1.25);
    dot(ring,0,78,27,active?'#4a4435':sky,colour,.72);
    for(let j=0;j<20;j++){
      svg('path',{d:'M0 44V'+(j%2?47:50),stroke:colour,'stroke-width':j%2?.8:1.7,
        transform:'rotate('+(18*j)+' 0 78)'},ring);
    }
    tag(g,89,text,colour,32);
    const rise=active?(step?38:14):0;
    const y=225-rise, x=blocked?-19:0;
    slab(g,x-4,120,8,45,blocked?ink:colour);
    slab(g,x-8,120,16,12,colour);
    slab(g,x-9,131,18,3,sky,colour);
    slab(g,x-6,159,12,7,colour);
    slab(g,-4,182-(active&&step?16:active?6:0),8,y-182+(active&&step?16:active?6:0),colour);
    slab(g,-21,y-5,42,11,colour);
    slab(g,-8,y+6,16,256-y,colour);
    slab(g,-13,233,26,17,sky,colour);
    for(const h of [236,247])line(g,'M-13 '+h+'H13',colour,1);
    dot(g,0,242,3,colour,sky);
    if(active)line(g,'M-27 228V'+(y+12)+'m-7 7l7-7 7 7',colour,2.4);
    if(blocked){
      line(g,'M-19 149H49L76 182',brass,2.4);
      dot(g,-19,149,4.7,brass);
      dot(g,49,149,2.8,brass);
    }
    if(stopped && n===3){
      line(g,'M15 149H50L65 166',bad,1.8);
      line(g,'M55 165l12 12m0-12l-12 12',bad,3.8);
    }
    tag(g,299,Number(run.b)*n,colour,27.5);
  }
  const names=up.join(' · ');
  put('lift',!step?'Responding  '+names:stopped?'Conflict  '+names:'Chosen  '+names);
  put('picture','First two figures of the multiples, in order, '+
      run.choice.stations.map(s=>s.text).join(', ')+'. '+by('lift').textContent+'.');
}

function show(sample,step,fault){
  const p=pose(sample,step,fault);
  current=p;
  const {run,state,stopped,check}=p;
  draw(p);
  put('wheels',p.wheels);
  put('station',state.stationWheel);
  put('receive',state.receiver);
  put('digit',state.quotient);
  const height=p.step<2?null:run.top;
  put('height',height===null?'To come':height>0?height.toFixed(3)+' in':'No rise');
  by('pin').setAttribute('transform',height>0?'translate(0 -8)':'translate(0 7)');
  by('pin').setAttribute('fill',height>0?brass:ink);
  const [title,why,equation]=explain(p);
  put('moment',['First response','After interruption','Trial subtraction','Same turn','Following turn'][p.step]+
    (p.fault==='sound'?'':' · fault'));
  put('stage',title);put('why',why);put('equation',equation);
  by('caption').classList.toggle('bad',!!(stopped || check&&(!check.arithmetic||!check.restored)));
  by('digit').classList.toggle('wrong',!!(check&&!check.arithmetic));
  by('station').classList.toggle('wrong',!!(check&&!check.restored));
  steps.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(i===p.step));
    b.disabled=p.fault==='broken' && i>1;
  });
  picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===p.sample)));
  faults.forEach(b=>b.setAttribute('aria-pressed',String(p.fault===b.dataset.fault)));
  by('back').disabled=!p.step;
  put('advance',p.step===4 || stopped?'Start again ↺':'Next step →');
}
picks.forEach((b,i)=>b.onclick=()=>show(i,current.step,
  i===1 && current.fault!=='broken'?'sound':current.fault));
steps.forEach((b,i)=>b.onclick=()=>show(current.sample,i,current.fault));
faults.forEach(b=>b.onclick=()=>{
  const mode=b.dataset.fault;
  show(current.sample,mode==='broken'?1:mode==='sound'?current.step:4,mode);
});
by('back').onclick=()=>show(current.sample,Math.max(0,current.step-1),current.fault);
by('advance').onclick=()=>show(current.sample,current.stopped?0:(current.step+1)%5,current.fault);
const args=new URLSearchParams(location.search);
const fault=faults.find(b=>b.dataset.fault===args.get('fault'))?.dataset.fault||'sound';
const step=/^[0-4]$/.test(args.get('step'))?Number(args.get('step')):fault==='broken'?1:fault==='sound'?0:4;
show(Number(args.get('case')==='516'),step,fault);
by('example').hidden=false;
if(location.hash==='#example')by('example').scrollIntoView();
