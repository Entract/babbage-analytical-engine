// The flat drawing and the 3D cut use the same metal and pose.
import {dimensions as D} from './lifter-data.js';

const by=id=>document.getElementById(id);
const degrees=a=>a*180/Math.PI;
const pos=(x,y)=>'translate('+x+' '+y+')';
function circle(x,y,r,colour,stroke='#263541',width=.65){
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${colour}" stroke="${stroke}" stroke-width="${width}"/>`;
}
const planCache=new Map();
function wheel(disk){
  if(planCache.has(disk))return planCache.get(disk);
  let marks='';
  const m=Math.round(2*Math.PI/disk.pitch);
  for(let i=0;i<m;i++){
    marks+=`<g transform="rotate(${i*360/m})">
      <path d="M0 -58v${i%5?2.4:5}" stroke="#52320d" stroke-width=".58"/>
      <text x="0" y="-45" text-anchor="middle" fill="#362714" font-size="${m===40?7.2:9}">${i%10}</text></g>`;
  }
  const metal=`<polygon points="${disk.points.map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' ')}" fill="#bb873f" stroke="#483623" stroke-width=".85"/>
    ${circle(0,0,59,'#ebc882')}${circle(0,0,42,'#bd8e47','#4c3216')}
    ${marks}${[0,60,120,180,240,300].map(a=>'<g transform="rotate('+a+')">'+circle(0,30,8,'#dcdcd3','#684b24')+'</g>').join('')}`;
  planCache.set(disk,metal);
  return metal;
}
function drawing(arm,mount,x,y,caption,font){
  const disk=mount.disk;
  const [a,c]=arm.roller;
  const point=arm.point;
  const tooth=arm.web.map(p=>p.join(',')).join(' ');
  return `<g transform="${pos(x,y)}">
   <path d="M-89 0H93 M0 -98V286" stroke="#98a1a0" stroke-dasharray="6 3 1 3" stroke-width=".75"/>
   <g transform="rotate(${degrees(arm.angle)})">${wheel(disk)}</g>
   ${circle(0,0,17,'#7f9096')}${circle(0,0,12,'#bec9c8')}
   <path d="M0 -80l-3 -7h6Z" fill="#182a33"/>
   <polyline points="${tooth}" fill="none" stroke="#233f54" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
   <polyline points="${tooth}" fill="none" stroke="#8aabab" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
   ${circle(...arm.pivot,11,'#899fa1')}${circle(...arm.pivot,7,'#e1e4d7')}
   ${circle(...arm.eye,8.5,'#72848b')}${circle(...arm.eye,6.5,'#f1e7c7')}
   ${circle(a,c,disk.radius,'white','#122534',.5)}
   ${circle(...point,.9,'#a43d22','#a43d22',.18)}
   <text x="-73" y="158" font-size="${font}" font-weight="bold" fill="#293d4b">${caption}</text>
   <text x="-73" y="${160+font}" font-size="${font*.93}" fill="#344551">${arm.pressure.toFixed(1)}°</text>
  </g>`;
}

function flat(state,view){
  if(view==='break'){
    const {sender,recipient:r}=state, d=D.links;
    const h=(rise)=>160-rise;
    const y=125-1.6*d.front*Math.sin(r.angle);
    by('fallback').innerHTML=`<svg role="img" aria-label="The stem and the wire beside it" viewBox="0 0 310 203">
      <g fill="#283442" font-size="12">
       <text x="10" y="24">Pin on ${sender.i}</text><text x="226" y="24">Wire ${r.i}</text>
       <text x="10" y="188">Arm ${(r.angle*180/Math.PI).toFixed(2)}°</text>
       <text x="180" y="188">Rise of w   ${r.w.toFixed(1)}</text>
      </g>
      <path d="M37 43V161M273 43V161" fill="none" stroke="#8c948d" stroke-dasharray="4 3"/>
      <path d="M37 125H72L273 ${y}" stroke="#2b3843" stroke-width="8" fill="none"/>
      ${circle(72,125,13,'#c3964a')}${circle(72,125,7,'#f1deb6')}
      <rect x="30" y="${h(sender.plate)-42}" height="43" width="14" fill="#9b6424" stroke="#53411d"/>
      ${sender.damaged.pin?'':circle(42,h(sender.plate)-31,5,'#f6dda0')}
      ${circle(273,125,9,'#b68440')}${circle(273,y,12,'#829599')}${circle(273,y,7,'#f8f3cb')}
    </svg>`;
    return;
  }
  const {side,table,unit}=state;
  const pieces=table.filter(x=>x.key[0]===side);
  const named=key=>({W:'Tens',B:'Tens',D:'Direct',U:'Units'}[key[1]]);
  const rows=view==='stack'?pieces:pieces.filter(m=>m.key[1]===view || (m.key[1]==='B' && view==='W'));
  const font=Math.min(33,Math.max(15,13*261*rows.length/by('model').clientWidth));
  const all=rows.map(({key},i)=>{
    const x=91+i*261;
    return drawing(unit.arms[key],rows[i],x,95,named(key),font);
  }).join('');
  by('fallback').innerHTML=`<svg role="img" aria-label="Cam outlines, rollers and swinging arms in plan" viewBox="-4 -2 ${rows.length*261} 391">${all}</svg>`;
}

export function makeViewer(){
  const target=by('stage'), figure=by('model');
  let view='stack',last=null,render=null,plan=true,visible=false;
  function refresh(){
    if(!last)return;
    const compact=last.layout!=='split';
    if(compact && view==='D')view='W';
    for(const button of document.querySelectorAll('[data-view]')){
      button.hidden=compact&&button.dataset.view==='D';
      button.setAttribute('aria-pressed',String(button.dataset.view===view));
    }
    if(!visible)return;
    target.hidden=plan;
    by('home').hidden=plan;
    by('closeup').hidden=plan;
    target.parentElement.querySelector('.labels').hidden=plan;
    target.parentElement.querySelector('.zoom').hidden=plan;
    by('breakText').hidden=view!=='break';
    by('finding').hidden=view==='break';
    by('breakText').textContent='The pin on '+last.sender.i+' can move the wire on '+last.recipient.i+' aside. '+
      (last.sender.damaged.pin?'The pin is missing in this test.':last.recipient.miss>0?'The gap between the ends is '+last.recipient.miss.toFixed(2)+' drawing units.':'The ends still overlap in plan.')+
      ' The readings below are for the station you selected.';
    by('fallback').hidden=!plan;
    by('plan').hidden=!render;
    by('direction').textContent=plan?(view==='break'?'Diagram · two adjacent stems':'Plan · pressure angle at the roller'):'Drag to turn · use + and − to zoom';
    by('plan').textContent=plan?'Model in 3D':'Plan view';
    if(plan)flat(last,view);else render.draw(last,view);
  }
  let attempted=false;
  async function load(){
    if(attempted || new URLSearchParams(location.search).has('flat'))return;
    attempted=true;
    try{
      const ctx=document.createElement('canvas').getContext('webgl2',{alpha:true,antialias:true});
      if(!ctx)return;
      const module=await import('./divide-model.js');
      render=module.workshop(ctx,target,()=>{plan=true;render=null;refresh();});
      plan=false;
      refresh();
    }catch(error){
      plan=true;render=null;refresh();
      console.warn('Using the engraved plan.',error);
    }
  }
  for(const button of document.querySelectorAll('[data-view]')){
    button.onclick=()=>{view=button.dataset.view;refresh();};
  }
  by('plan').onclick=()=>{plan=!plan;refresh();};
  by('home').onclick=()=>render?.reset();
  by('closeup').onclick=()=>render?.detail();
  by('minus').onclick=()=>render?.zoomBy(1/1.2);
  by('plus').onclick=()=>render?.zoomBy(1.2);
  new ResizeObserver(()=>{if(visible && plan && last)flat(last,view);}).observe(figure);
  new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    if(visible){refresh(); load();}
  },{rootMargin:'170px'}).observe(figure);
  return {paint(value){last=value;refresh();}};
}
