import {dimensions as D,evidence as archive} from './lifter-data.js';
import {divide,formatInput,put,lift} from './lifters.js';
import {clamp} from './rockers.js';
import {paintBank} from './engraving.js';
import {makeViewer} from './cutaway.js';

const by=id=>document.getElementById(id);
const say=(id,s)=>{if(by(id).textContent!==s)by(id).textContent=s;};
const signed=n=>String(n).replace('-','−');
const list=ks=>ks.length ? ks.join(', ') : 'None';
const number=x=>String(x).replace(/^0+(?=\d)/,'');
const examples={...archive.sheets,'209':{d:'011',v:'0209'},'500':{d:'080',v:'0500'}};
const prefers=window.matchMedia('(prefers-reduced-motion: reduce)');
let journey,caseId,cursor=1,arms,shot,focus=6,faults=[],fault=0,playing=null;
const row=()=>journey.rows[cursor];
const go=id=>by(id).scrollIntoView({block:'start'});
const viewer=makeViewer();
const preferred={'13':2,'14':3,'18':3,dec:22,'209':2,'500':2};

function stop(){
  if(playing!==null) cancelAnimationFrame(playing);
  playing=null;
  by('play').innerHTML='<span aria-hidden="true">▶</span> Play lift';
  say('wind','Turn & lift');
}
function animate(kind){
  if(playing!==null){stop();return;}
  if(prefers.matches){
    if(kind==='play'){
      height(([0,6,14,30].find(v=>v>+by('height').value)??0));
    }else{
      cycle(([0,50,100].find(v=>v>+by('cycle').value)??0));
    }
    return;
  }
  const bank=kind==='play', limit=bank?30:100;
  const start=+(bank?by('height'):by('cycle')).value;
  const offset=start===limit?0:start;
  const duration=bank?4200:6100;
  const t0=performance.now();
  let prev=-100;
  function tick(t){
    if(t-prev>1000/30){
      const x=Math.min(limit,offset+limit*(t-t0)/duration);
      if(bank)height(Math.max(0,x));else cycle(Math.max(0,x));
      prev=t;
      if(x>=limit){stop();return;}
    }
    playing=requestAnimationFrame(tick);
  }
  if(bank)by('play').innerHTML='<span aria-hidden="true">Ⅱ</span> Pause';
  else say('wind','Pause');
  playing=requestAnimationFrame(tick);
}

function started(place){
  const n=journey.rows.length;
  cursor=clamp(place-1,0,n-1);
  by('prev').disabled=!cursor;
  by('next').disabled=cursor===n-1;
  say('place','Place '+(cursor+1)+' of '+n);
  const r=row();
  arms=put(journey.table,...r.drive);
  const control=by('fault');
  control.replaceChildren();
  fault=0;
  faults=[];
  function choice(key,label,desc){
    const button=document.createElement('button');
    button.type='button';
    button.title=desc;
    button.textContent=label;
    button.id='fault-'+key;
    button.setAttribute('aria-pressed',String(key===0));
    button.onclick=()=>faultsChanged(key);
    control.append(button);
  }
  choice(0,'Intact','Restore all the connections');
  faults.push({});
  if(r.first.length>1){
    const donor=r.first.at(r.first.length>2?-2:-1);
    faults.push({k:donor,pin:true});
    choice(faults.length-1,'No link '+donor,'Remove the interrupting pin on '+donor);
  }
  shot=lift(arms,r.side,D.stroke,journey.layout);
  if(r.k){
    const foot=shot.bank[r.k-1].route[0][1];
    faults.push({k:r.k,foot});
    choice(faults.length-1,'No lift '+r.k,'Remove the '+(foot==='H'?'tall':'low')+' lifting pin at '+r.k);
  }
  if(r.first.length<=1)choice('example','Break a link · 13 July','Return to the first example and remove the pin on 5');
  const line=by('digits');
  line.replaceChildren();
  line.classList.toggle('long',r.display.length>8);
  const prefix=document.createElement('b'), sign=document.createElement('small');
  prefix.textContent=r.display.slice(0,2);
  sign.textContent=r.negative?(r.nines?'Turn to nines':'Complement'):'Number';
  line.append(prefix,r.display.slice(2),sign);
  const which=by('which');
  which.replaceChildren(...journey.tags.map((t,i)=>new Option(
    (journey.divisor.length>11?'Station '+(i+1):(i+1)+' × '+journey.d)+' · pair '+String(t).padStart(2,'0'),String(i+1))));
  focus=r.k||1;
  which.value=String(focus);
  for(const node of by('lines').rows){
    const sel=node.rowIndex===cursor+1;
    if(sel)node.setAttribute('aria-current','step');
    else node.removeAttribute('aria-current');
  }
  say('inspect','See place '+(cursor+1)+' ↑');
  say('running','At place '+r.place+' the signed quotient so far is '+signed(r.q)+
    ' and the balance is '+signed(r.r)+'.'+(r.down!==undefined?' Bring down '+r.down+' next.':''));
  by('layout').value=journey.layout;
  height(30);
  showPaths();
  showCurrent();
}

function showPaths(){
  // Describe a completed lift. The grouping here never selects any parts.
  const r=row(), bias=r.side==='C'?1:0, edge=+r.reading;
  const start=Math.floor((edge-bias)/10)*10+bias;
  const ink=x=>String(x).padStart(2,'0');
  const older=start<10?'':(' The whole group just below, '+ink(start-10)+'–'+ink(start-1)+', gets a direct lift. Earlier groups are out of reach.');
  say('groups','Here we compare against '+r.reading+'. The cams work in groups of ten. '+
    (bias?'On the Complement side a group runs from 01 to 10, then 11 to 20 and so on. ':'')+
    'In the group '+ink(start)+'–'+ink(start+9)+', the units arm admits pairs up to '+r.reading+'.'+older);
  const a=shot.first, z=shot.drives;
  const report=z.length>1?'Two drives would engage. The engine must stop.':
    !z.length?'No drive engages. The selector reads zero.':
    'Station '+z[0]+' engages.'+(z[0]===r.k?'':' An intact set would give '+r.k+'.');
  say('outcome',(a.length>1?a.length+' plates rise. ':a.length?'One plate rises. ':'No plate rises. ')+report);
  by('routes').replaceChildren(...shot.bank.map((part,i)=>{
    const line=document.createElement('tr');
    line.dataset.slot=String(part.i);
    const button=document.createElement('button');
    button.setAttribute('aria-label','Look inside station '+part.i);
    button.textContent=String(part.i);
    line.insertCell().append(button);
    const route=part.route[0];
    const moved=part.rear>1e-8?String(part.i+1):'–';
    const means=part.damaged.foot?'Missing':!route?'–':route[1]==='H'?'Tall':'Short';
    for(const text of [ink(journey.tags[i]),means,moved,part.useful?'In':'–'])line.insertCell().textContent=text;
    if(part.useful)line.className='chosen';
    return line;
  }));
}
function showCurrent(){
  const cell=by('lines').rows[cursor];
  const box=cell.closest('.ledger');
  box.scrollTop+=cell.getBoundingClientRect().top-box.getBoundingClientRect().top-(box.clientHeight-cell.offsetHeight)/2;
}

function read(frame,defect){
  const r=row(), z=frame.z;
  const chosen=frame.drives[0]||0;
  const first=frame.first;
  const active=frame.bank.filter(p=>p.rear>1e-8 && p.plate>0);
  const zed=r.reading;
  const from=r.display.slice(0,2);
  const action=r.negative?' + ':' − ';
  const intro=r.negative ? (r.nines?'99 − ':'100 − ')+from+' gives '+zed+'. ':
    'The leading pair is '+zed+'. ';
  let heading='',prose='',math='';
  if(z===0){
    heading='Set the wires';
    prose=intro+'The cams have moved the arms and the locks can enter. The fingers are still down.';
    math='Tens '+signed(r.drive[0])+'  ·  Units '+signed(r.drive[1]);
  }else if(z<4.5){
    heading='Taking up the slack';
    prose='The fingers have to close the small gaps between the parts before a rise can reach a plate.';
  }else if(!first.length){
    heading=defect.foot?'The choice has gone':'No wire gets through';
    prose=defect.foot?'With the lifting pin missing, no station can register. The mechanism will silently read zero.':
      intro+'Even the first multiple begins with '+String(journey.tags[0]).padStart(2,'0')+'. No plate rises. The digit is '+(r.negative?'−0':'+0')+'.';
    math=defect.foot?'Intact choice '+r.k:'The balance stays at '+signed(r.p)+'.';
  }else if(z<8){
    heading=first.length===1?'One plate rises':'Several plates rise';
    prose='The bronze parts are transmitting the lift. The short wires can meet end to end. A tall finger can also reach the upper wire by itself.';
    math='Plates in motion  ·  '+list(first);
  }else if(z<17.5){
    heading=active.length?'The lower wires move aside':'A clear path';
    prose=active.length?'A pin on each moving plate acts on the next lower wire. Even a wire that has moved aside can still interrupt its neighbour.':'No neighbouring rise has moved this receiver out of the way.';
    math=active.length?'Moving aside  ·  '+list(active.map(p=>p.i)):'The stem approaches the receiver.';
  }else if(z<30){
    heading=frame.moving.length?'The gap has closed':'Almost in contact';
    prose=frame.moving.length?'The surviving stems can now raise the receivers. The teeth of our test coupling need enough overlap to take a load.':'A stem must first close the gap beneath its receiver.';
    math='Receivers rising  ·  '+list(frame.moving);
  }else if(frame.drives.length>1){
    heading='Two drives engage';
    prose='The missing pin on '+defect.k+' lets station '+(defect.k-1)+' stay in line. Its own lift still goes through the first stage. The mechanism can no longer make one choice.';
    math='Stop at '+list(frame.drives)+'.';
  }else if(defect.foot){
    heading='A convincing wrong answer';
    prose='With the '+(defect.foot==='H'?'tall':'low')+' pin gone at '+defect.k+', the wire below it can finish rising. Only one drive engages. The fault could pass unnoticed.';
    math='Got '+chosen+' instead of '+r.k+'.';
  }else{
    heading='Wire '+chosen+' takes the load';
    const current=String(journey.tags[chosen-1]).padStart(2,'0');
    const next=String(journey.tags[chosen]).padStart(2,'0');
    prose=intro+'Station '+chosen+' holds '+current+'. '+(chosen<9?'The next holds '+next+', too high. ':'It is the last in the table. ')+
      (first.length>1?'The lower wires have moved aside.': 'Only one plate rose.');
    math=signed(r.p)+action+chosen+' × '+journey.d+' = '+signed(r.r);
  }
  say('phase',heading);
  say('explain',prose);
  say('math',math);
  say('active',list(first));
  say('through',list(frame.drives));
  by('through').parentElement.classList.toggle('bad',!!defect.k);
  by('liveText').classList.toggle('bad',!!defect.k);
  say('picture',heading+'. Rising plates '+list(first)+'. Taking the load '+list(frame.drives)+'.');
}

function height(value){
  const z=Math.round(value*10)/10;
  by('height').value=String(z);
  const defect=faults[fault]||{};
  shot=lift(arms,row().side,z,journey.layout,defect);
  paintBank(by('bank'),shot,journey.tags,!!defect.k);
  read(shot,defect);
  document.querySelectorAll('[data-z]').forEach(x=>{
    if(+x.dataset.z===z)x.setAttribute('aria-current','step');
    else x.removeAttribute('aria-current');
  });
  by('cycle').value=String(50+z*50/D.stroke);
  updateView(1);
}

function cycle(value){
  const t=+value.toFixed(1);
  if(t>=50)height((t-50)*D.stroke/50);
  else{
    by('cycle').value=String(t);
    if(shot.z!==0){
      height(0);
      by('cycle').value=String(t);
    }
    updateView(t/50);
  }
}
function updateView(fraction=clamp(+by('cycle').value/50,0,1)){
  const r=row();
  const pair=r.drive.map(x=>fraction*x);
  const arr=fraction===1?arms:put(journey.table,...pair);
  const frame=fraction===1?shot:lift(arr,r.side,0,journey.layout,faults[fault]);
  const letter=r.side==='N'?'Number':'Complement';
  const state=frame.bank[focus-1];
  const route=state.route;
  const q=route.length ? (route[0][1]==='H'?'The tall pin reaches the upper wire directly.':
         'The low pin lifts the lower wire. The two halves meet.') :
         fraction<1?'The rollers turn the arms as the shafts move.':
         frame.z===0?'The wires are still. Try the second half of the stroke.':
         'The fingers have no path to this plate.';
  const verdict=state.useful?' The receiver takes the load.':state.plate>0 && state.miss>0?' The next plate has moved this receiver clear.':'';
  say('finding',letter+' side. '+q+verdict);
  say('shape',{
    split:'Two upper wires take different routes. Our gentlest arrangement needs extra space for the arms.',
    compact:'One upper wire has three positions. A steep part of the cam needs a smaller roller.',
    twice:'We recut the cam for twice the travel per figure. The steeper of the two tens cams now reaches about 43° instead of 61°.'
  }[journey.layout]);
  const pairs=[['Shaft steps',pair.map(n=>signed(n.toFixed(1))).join(' / ')],
    ['Plate rise',state.plate.toFixed(1)],['Arm swing',(state.angle*180/Math.PI).toFixed(2)+'°'],
    ['Receiver rise',state.w.toFixed(1)]];
  by('gauges').innerHTML=pairs.map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('');
  viewer.paint({unit:state,side:r.side,table:journey.table[focus-1],layout:journey.layout,
    tag:journey.tags[focus-1],fraction,angles:pair,
    sender:frame.bank[Math.max(1,focus-1)], recipient:frame.bank[Math.max(0,focus-2)]});
}

function working(){
  const item=examples[caseId], seq=journey.rows;
  const nines=journey.rule==='nines';
  say('lead',caseId==='13'?'How does a machine choose six lots of 4321? Four wires begin to rise. The trick is in the first part of the lift.':
    caseId==='209'?'How can a machine divide 209 by 11 and leave 11 over? Compare two ways of reading a negative balance.':
    caseId==='dec'?'Two different endings give the same answer. What happened at the twenty-second place?':
    caseId==='500'?'Two wires can be ready at once. Is there room for both? See what happens at station five.':
    'How does the engine choose between nine multiples? Follow one place in the division and see what happens if a pin goes missing.');
  say('plateTitle',journey.divisor.length>11?'Nine multiples':'Multiples of '+journey.d);
  say('question',number(journey.dividend)+' ÷ '+journey.d+'. Start with a leading zero. Subtract the chosen multiple, bring down one figure and try again. A trial can go past zero.');
  say('method',nines?
    'When the balance is negative, take each of the two leading figures up to nine. The Number mechanism can now read the difference. Add the chosen multiple back.':
    'For a negative balance the display wraps round. Subtract the first pair from 100. The Complement side tries that number. Add the chosen multiple back.');
  const correct=journey.exact;
  const answer=journey.complete?'Quotient '+journey.quotient+' with '+journey.remainder+' over.':'The working stops at place '+seq.length+'.';
  say('result',answer);
  say('verdict',!correct?journey.reason+' This version fails the remainder check.':
    journey.correction?'The last balance is '+signed(seq.at(-1).r)+'. Add one divisor and reduce the quotient by one. The corrected result checks.':
    'The quotient times the divisor plus the remainder gives the starting number. The remainder is smaller than the divisor.');
  by('result').classList.toggle('bad',!correct);
  const mismatch=seq.filter((r,i)=>item.print && item.print[i]!==r.trial).map(r=>r.place);
  by('paperHead').hidden=!item.print;
  by('lines').replaceChildren(...seq.map((r,j)=>{
    const line=document.createElement('tr');
    line.dataset.line=String(j+1);
    const button=document.createElement('button');
    button.setAttribute('aria-label','Inspect place '+(j+1));
    button.textContent=String(j+1);
    line.insertCell().append(button);
    for(const entry of [r.display,r.reading,signed(r.trial)])line.insertCell().textContent=entry;
    if(item.print){
      const witness=line.insertCell();
      witness.textContent=signed(item.print[j])+(item.print[j]!==r.trial?' *':'');
      witness.classList.toggle('bad',item.print[j]!==r.trial);
    }
    return line;
  }));
  let note='';
  if(caseId==='dec' && nines){
    note='At place 22 Babbage writes 08 beside 92204. Turning 92 up to 99 gives 07. He ends with −2, +2. We get −1, −8. Both endings contribute −18. We still cannot explain the 08.';
  }else if(mismatch.length)note='This reading differs from the written trials at places '+mismatch.join(', ')+'. The changed choices are marked with an asterisk.';
  else if(item.print){
    note='All '+seq.length+' choices used in the written quotient agree.';
    if(caseId==='18')note+=' After the last place there is one more mark. We get −0 beside what looks like −1. It is not used in the quotient.';
  }else if(caseId==='209')note='The second display reads 989. Comparing 98 against 100 admits 22. Comparing against 99 admits only 11. One unit in the comparison changes the answer.';
  else if(caseId==='500')note='At station 5 both direct wires can be in line at once. Large guide collars can meet. Their precise thickness matters.';
  say('mismatch',note);
  by('mismatch').hidden=!note;
  say('alternative',nines?'Compare against 100 instead':'Try turning up to nines');
  by('paper').replaceChildren();
  if(item.reference){
    const link=document.createElement('a');
    link.href=item.source;
    link.textContent=item.reference+' · view '+item.view;
    by('paper').append(link);
  }else say('paper','Our test case');
  by('turns').hidden=caseId!=='13' || nines;
  if(!by('turns').hidden)turn();
}

function turn(){
  const rows=archive.timing;
  const i=+by('turn').value;
  let elapsed=0,place=0,held=0;
  let t,u,load,use;
  for([t,u,load,use] of rows){
    if(use!=='-')place++;
    if(load!=='-')held=+load;
    elapsed+=+u;
    if(+t===i)break;
  }
  say('turnNumber','Turn '+i+' · '+u+' units');
  say('turnText',use==='-' ? load==='-'?'Transfer and step up. Nothing registers. Set '+held+' keeps the two movements for place '+(place+1)+'.':
    'Set 1 takes the first comparison. The first quotient digit will register on the next turn.':
    'Set '+use+' gives '+signed(journey.rows[place-1].trial)+' at place '+place+'. Return that set to table zero while set '+held+' prepares the next comparison.');
  say('holding','Set '+held+' holds · '+elapsed+' units elapsed');
  by('prior').disabled=i===16;
  by('later').disabled=i===33;
  by('showTurn').dataset.place=String(place+1);
  say('showTurn','Examine the held setting for place '+(place+1)+' ↑');
}
function jumpPlace(index,scroll=false){
  stop();
  started(index);
  if(scroll)go('experiment');
}
function begin(id,place,rule,layout='split'){
  stop();
  const ex=examples[id];
  const mode=rule || (id==='dec'?'nines':'july');
  journey=divide(ex.d,ex.v,mode,layout);
  caseId=id;
  by('rule').value=mode;
  by('example').value=id;
  working();
  started(place || preferred[id] || 1);
}
function alter(mode){
  begin(caseId,cursor+1,mode,journey.layout);
}
function faultsChanged(key){
  stop();
  if(key==='example'){
    begin('13',2,'july',journey.layout);
    key=1;
  }
  fault=key;
  for(const item of by('fault').children)item.setAttribute('aria-pressed',String(item.id==='fault-'+key));
  const changed=faults[fault];
  focus=changed.k||row().k||1;
  by('which').value=String(focus);
  height(30);
  showPaths();
}

by('prev').onclick=()=>jumpPlace(cursor);
by('next').onclick=()=>jumpPlace(cursor+2);
by('play').onclick=()=>animate('play');
by('wind').onclick=()=>animate('wind');
by('height').oninput=e=>{stop();height(+e.target.value);};
by('cycle').oninput=e=>{stop();cycle(+e.target.value);};
for(const btn of document.querySelectorAll('[data-z]'))btn.onclick=()=>{stop();height(+btn.dataset.z);};
for(const btn of document.querySelectorAll('[data-pos]'))btn.onclick=()=>{stop();cycle(+btn.dataset.pos);};
by('example').onchange=e=>begin(e.target.value);
by('rule').onchange=e=>alter(e.target.value);
by('alternative').onclick=()=>alter(journey.rule==='july'?'nines':'july');
by('turn').oninput=turn;
for(const [id,delta] of [['prior',-1],['later',1]])by(id).onclick=()=>{by('turn').value=+by('turn').value+delta;turn();};
by('showTurn').onclick=()=>jumpPlace(+by('showTurn').dataset.place,true);
by('current').onclick=showCurrent;
by('lines').onclick=e=>{
  const line=e.target.closest('tr');
  if(line)jumpPlace(+line.dataset.line,true);
};
by('routes').onclick=e=>{
  const slot=e.target.closest('tr')?.dataset.slot;
  if(!slot)return;
  stop();
  focus=+slot;
  by('which').value=slot;
  document.querySelector('[data-view="stack"]').click();
  height(30);
  go('cutaway');
};
by('inspect').onclick=()=>go('experiment');
by('back').onclick=()=>go('experiment');
by('layout').onchange=e=>{
  stop();
  const old=focus;
  const z=by('cycle').value;
  const savedFault=fault;
  begin(caseId,cursor+1,journey.rule,e.target.value);
  if(savedFault)faultsChanged(savedFault);
  focus=old;
  by('which').value=String(focus);
  cycle(+z);
};
by('which').onchange=e=>{focus=+e.target.value;updateView();};
by('custom').onsubmit=e=>{
  e.preventDefault();
  const form=new FormData(e.target);
  try{
    const values=formatInput(form.get('dividend'),form.get('divisor'));
    examples.mine=values;
    by('example').querySelector('[value=mine]').hidden=false;
    begin('mine',2,journey.rule,journey.layout);
    say('error','');
    go('experiment');
  }catch(error){say('error',error.message);}
};
document.querySelector('a[href="#paths"]').onclick=()=>{by('paths').open=true;};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
try{
  const args=new URLSearchParams(location.search);
  const example=args.get('case');
  const id=Object.hasOwn(examples,example)?example:'13';
  const place=/^\d{1,2}$/.test(args.get('place'))?Number(args.get('place')):0;
  const rule=['nines','july'].includes(args.get('rule'))?args.get('rule'):null;
  const layout=Object.hasOwn(D.layouts,args.get('layout'))?args.get('layout'):'split';
  by('experiment').hidden=false;
  begin(id,place,rule,layout);
  if(args.get('fault')==='5' && id==='13' && cursor===1){
    faultsChanged(1);
  }
  by('status').hidden=true;
  const fragment=location.hash.slice(1);
  if(fragment==='paths' || fragment==='turns')by(fragment).open=true;
  if(['working','experiment','cutaway','sources','turns','own','paths'].includes(fragment))go(fragment);
}catch(e){
  by('status').hidden=false;
  say('status','The experiment could not start. '+e.message);
  console.error(e);
}
