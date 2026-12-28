// A section opened out for the eye. y-travel is to a common scale. Plan
// offsets and the receiver's swing in depth are spread across the paper.
import {dimensions as D} from './lifter-data.js';

const dark='#1a2c39', gold='#94540e', red='#9d291c', blue='#436074';
const w=990, k=1.55, pitch=103;
const xy=(x,y)=>'translate('+x+' '+y+')';
const paint=(kind)=>'url(#'+kind+')';
function cylinder(x,y,width,height,finish='steel',r=1,edge='#253442'){
  return `<rect x="${x-width/2}" y="${y}" width="${width}" height="${height}" rx="${r}" fill="${paint(finish)}" stroke="${edge}" stroke-width="1"/>`;
}
function screw(x,y,r,turn=30){
  return `<g transform="${xy(x,y)} rotate(${turn})"><circle r="${r}" fill="url(#pin)" stroke="#4c4031" stroke-width=".8"/><path d="M${-r+.9} 0H${r-.9}" stroke="#3a3934" stroke-width="1.1"/></g>`;
}
function rim(){
  const points=[];
  for(let i=0;i<32;i++) for(const [phase,r] of [[-.5,30.4],[-.32,30.4],[-.22,33.2],[.22,33.2],[.32,30.4]]){
    const t=(i+phase)*Math.PI/16;
    points.push((r*Math.cos(t)).toFixed(2)+','+(r*Math.sin(t)).toFixed(2));
  }
  return points.join(' ');
}
function gradient(id,col,h=false){
  return '<linearGradient id="'+id+'" '+(h?'x1="0" x2="0" y1="0" y2="1"':'')+'>'+
    col.map((tone,i)=>'<stop offset="'+i/(col.length-1)+'" stop-color="'+tone+'"/>').join('')+'</linearGradient>';
}
const defs=`<defs>
${gradient('steel',['#354954','#88979a','#ebeee3','#afb9b5','#68808b','#364655'])}
${gradient('warm',['#724117','#c58839','#ffe3a0','#fff0b5','#e7b85a','#905213'])}
${gradient('deep',['#17222a','#35434a','#60707a','#303f4b','#152334'])}
${gradient('lip',['#ffe3a3','#e2b363','#b27728','#72451c'],true)}
${gradient('rail',['#abb1ac','#f1f0df','#98a29f','#768585','#606e73'],true)}
${gradient('edge',['#4d5861','#344654','#233542','#142633'],true)}
${gradient('face',['#eee9d9','#d0cebf','#c4c0af'],true)}
<radialGradient id="pin" fx="35%" fy="22%"><stop stop-color="#fff3cd"/><stop offset="1" stop-color="#aa915d"/></radialGradient>
<pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0M-1 1L1 -1M3 5L5 3" stroke="#1b2532" stroke-opacity=".22" stroke-width=".9"/></pattern>
<g id="post">
 ${cylinder(0,59,15,279,'deep',1)}
 ${cylinder(0,74,19,12,'warm',2)}
 ${cylinder(0,298,19,16,'warm',2)}
 ${cylinder(0,42,22,28,'steel',3)}
 ${cylinder(0,326,22,29,'steel',3)}
 ${cylinder(0,38,26,6,'lip',1)}
 ${cylinder(0,353,26,6,'lip',1)}
 ${screw(0,54,5)}
 ${screw(0,341,5,-30)}
</g>
<g id="wheel">
 <polygon points="${rim()}" fill="url(#lip)" stroke="#55381c" stroke-width=".95"/>
 <circle r="28.4" fill="url(#deep)" stroke="#543519" stroke-width="1.2"/>
 <circle r="25" fill="url(#pin)" stroke="#f8df95"/>
 <circle r="22.7" fill="#efe9d4" stroke="#705837" stroke-width="1.25"/>
 <circle r="20.7" fill="none" stroke="#97815b" stroke-width=".6"/>
</g>
<g id="lock">
 <path d="M-26 0H26L22 7H-22Z" stroke="#333f47" fill="url(#rail)"/>
 ${cylinder(0,6,36,13,'deep',1)}
 ${cylinder(0,19,40,4,'lip',1)}
 ${screw(-12,10,3,-20)}${screw(12,10,3,40)}
</g>
</defs>`;

const xAt=i=>83+pitch*i;
const bar=(y,h,material='rail')=>`<rect x="14" y="${y+4}" width="961" height="${h+2}" rx="2" fill="#293340" opacity=".14"/>
<rect x="12" y="${y}" width="966" height="${h}" rx="2" fill="${paint(material)}" stroke="#2b3841"/>
<path d="M13 ${y+h-2}h964M13 ${y+2}h964" stroke="#f4e4c2" stroke-opacity=".66" stroke-width="1"/>`;

function front(p,focus){
  const {arms,i,head,route,rods,plate,angle,donor}=p;
  const side=focus.side;
  const pos=key=>arms[side+key]?.position;
  const split=pos('D')!==undefined;
  const dx=key=>-5+21*pos(key);
  const ahead=split?'W':'B', step=dx(ahead), base=dx('U');
  const drive=split?dx('D'):step;
  const active=plate>1e-8, hit=p.useful, moving=p.w>1e-8;
  const abnormal=focus.bad && (hit || p.damaged.pin || p.damaged.foot);
  const travels=key=>k*rods[side+key].z;
  const sprung=k*p.z, lift=k*plate;
  const crown=151-k*p.w;
  const off=D.links.front*Math.sin(angle)*1.24;
  const mark=hit?(abnormal?red:'#885115'):active?dark:'#7a807d';
  const face=moving?'warm':'steel';
  const hi=route[0]===side+'H',lo=route[0]===side+'L';
  function rod(x,code,t,b,width=10){
    const y=t-travels(code);
    const working=route.includes(side+code), material=working?'warm':'steel';
    return cylinder(x,y,width,b-t,material,1)+cylinder(x,y+3,width+3,4,working?'lip':'rail',.7);
  }
  const stationTop=`
  <g transform="${xy(0,23)}">
   ${active?`<circle r="18" fill="${mark}" stroke="${mark}" stroke-width="1"/><circle r="15.8" fill="none" stroke="#ede9d9" stroke-width=".65"/>`:
      '<circle r="16" stroke="#acac9d" fill="none" stroke-width=".8"/>'}
   <text y="8" class="engraved-index" text-anchor="middle" fill="${active?'#fff5d8':dark}">${i}</text>
  </g>
  <path d="M0 43V348" stroke="#687278" stroke-dasharray="7 3 1 3" opacity=".66"/>
  <g transform="${xy(0,151-59-k*D.links.spring-25-k*p.slide)}">
    ${cylinder(0,0,14,24,face)}
    ${cylinder(0,20,20,5,face)}
  </g>
  <use href="#lock" y="46"/>
  <g transform="${xy(-off,crown)}">
    ${cylinder(0,-54,11,54,face,1)}
    ${cylinder(0,-59,18,8,face,1.5)}
    ${cylinder(0,-4,12,4,face)}
  </g>
  <g transform="${xy(-off,117)}">
    ${cylinder(0,-6,20,17,donor>1.9?'warm':'deep',2)}
    ${cylinder(0,-8,24,4,donor>1.9?'lip':'rail',1)}
    ${screw(0,2,4.3,25-angle*180/Math.PI)}
  </g>
  ${p.miss>0 && active?'<path d="M-7 130V151" stroke="#6b7172" stroke-width=".9" stroke-dasharray="2 2"/>':''}`;
  const edge=283+D.gaps.split*k;
  const feet=`
  <g transform="${xy(0,-sprung)}">
    ${rods[side+'L']?cylinder(-5,320+D.gaps.foot*k,11,335-320-D.gaps.foot*k,lo?'warm':'steel'):
       '<path d="M-10 324H0v11h-10Z" fill="none" stroke="#a12c1e" stroke-width="2" stroke-dasharray="3 2"/>'}
    ${rods[side+'H']?cylinder(16,283+D.gaps.direct*k,11,335-283-D.gaps.direct*k,hi?'warm':'steel'):
       '<path d="M11 288H21v47H11Z" fill="none" stroke="#a12c1e" stroke-width="2" stroke-dasharray="3 2"/>'}
    ${cylinder(6,333,45,9,'rail',1)}
    ${cylinder(6,342,17,40,'deep')}
    ${screw(6,337,3)}
  </g>
  ${rod(base,'U',edge,320)}
  ${rod(step,ahead,220+k,283)}
  ${split?rod(drive,'D',220+k,283):''}
  <g transform="${xy(0,-lift)}">
    ${cylinder(0,151+D.links.gap*k,11,220-151-D.links.gap*k,active?'warm':'steel')}
    ${cylinder(0,203,19,11,active?'warm':'deep',2)}
    ${cylinder(0,211,79,9,active?'lip':'rail',1.3)}
    ${cylinder(0,208,74,3,active?'warm':'steel',1)}
    ${screw(-30,215,3)}${screw(30,215,3,-30)}
  </g>
  <g transform="${xy(0,365)}">
    <use href="#wheel"/>
    <text text-anchor="middle" class="dial-text" y="8" fill="${dark}">${String(focus.tags[i-1]).padStart(2,'0')}</text>
  </g>`;
  return `<g transform="${xy(xAt(i-1),0)}">${stationTop}${feet}</g>`;
}

// The small links are explanatory leaders. The driven dotted line follows
// the recipient guide, never the height of the donor's interrupted output.
function link(frame,i){
  const to=frame[i-1], from=frame[i];
  const cut=from.damaged.pin;
  const ink=cut?red:to.rear>0?'#8a5717':'#63727a';
  const x=xAt(i)-9, y=190-k*from.plate;
  const ex=xAt(i-1)-D.links.front*Math.sin(to.angle)*1.24+10;
  return `<g>
    <path d="M${x} ${y}H${x-13}L${x-44} 119H${ex}"
      fill="none" stroke="${ink}" stroke-width="${to.rear>0?2.45:1.15}" stroke-dasharray="${to.rear>0&&!cut?'none':'4 4'}"/>
    ${cut?
      `<circle cx="${x}" cy="${y}" r="9" stroke="${ink}" fill="#f3e7d5" stroke-width="2"/>
       <path d="M${x-4} ${y-4}l8 8m-8 0l8 -8" fill="none" stroke="${ink}" stroke-width="2.1"/>`:
      cylinder(x+3,y-3,13,6,'lip',1)+screw(x-3,y,4.8)}
  </g>`;
}

export function paintBank(svg,frame,tags,damaged=false){
  const inputs={side:frame.side,bad:damaged,tags};
  if(!svg.querySelector('.rise')){
    svg.setAttribute('viewBox','0 0 '+w+' 405');
    svg.insertAdjacentHTML('beforeend',defs+`
      <g>${bar(52,12,'edge')}${bar(231,9)}${bar(297,7)}
      ${bar(341,16,'edge')}
      <use href="#post" x="23"/><use href="#post" x="967"/>
      ${[3,257].map(y=>'<path d="M0 '+y+'h8m974 0h8" stroke="#85877e"/>').join('')}</g>
      <g class="rise"></g>`);
  }
  svg.querySelector('.rise').innerHTML=frame.bank.map(item=>front(item,inputs)).join('')+
    frame.bank.slice(1).map((_,i)=>link(frame.bank,i+1)).join('');
}
