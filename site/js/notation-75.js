// The site steps through measured states. No subtraction here sets a wheel.
import {sheets,other,rejected} from './turn-data.js';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const group=s=>Number(s).toLocaleString('en-GB');
const index=Number(query.get('sheet'))===2?1:0;
const nines=s=>s.top>0?group(10**s.after.length-Number(s.after)):null;
const dec=x=>{
  const [whole,fraction]=x.split('.');
  return group(whole)+'.'+fraction;
};
const clear=el=>el.replaceChildren();
function svg(kind,attr,text){
  const el=document.createElementNS('http://www.w3.org/2000/svg',kind);
  for(const [k,v] of Object.entries(attr))el.setAttribute(k,v);
  if(text!=null)el.textContent=text;
  $('machine').append(el);
}
function row(x,y,label,value,mark=-1,span=1){
  const space=300/value.length;
  svg('text',{x:x+2,y:y-14,fill:'#e8edf0','font-size':24},label);
  for(const [i,d] of [...value].entries()){
    const origin=x+i*space,lit=i>=mark&&i<mark+span&&mark>=0;
    svg('rect',{x:origin+1,y,width:space-3,height:54,rx:3,fill:lit?'url(#brass)':'url(#ivory)'});
    svg('text',{x:origin+space/2-1,y:y+38,'text-anchor':'middle','font-size':34,fill:'#152531'},d);
  }
}
function draw(caseData,s,type){
  clear($('machine'));
  const paid=type==='register',debt=type==='correct',repaired=paid||debt;
  const result=repaired?s.restored:s.after;
  const position=s.head.length-caseData.plan.divisor.length-1;
  const decimal=paid?s.quotient:s.shifted;
  const title=paid?(s.advance?'After stepping up':'Remainder held'):debt?'After putting one back':'After the trial';
  const low=paid?s.rest:s.tail;
  const high=paid?s.next:result;
  const qTitle=paid?'Quotient entered':'Quotient waiting';
  row(4,43,'Head at the start',s.head,position,2);
  row(336,43,'Tail at the start',s.tail,paid&&s.advance?0:-1);
  row(4,196,title,high,paid&&s.advance?high.length-1:-1);
  row(336,196,qTitle,decimal,paid?decimal.length-1:-1);
  const mid=debt?'Return one lot':paid?(s.advance?'Bring down '+s.tail[0]+' from the tail':'Leave the remainder in place'):
    'Pair '+s.pair+'   ·   '+(s.station?'Try '+s.station+' × '+group(caseData.plan.divisor):'No multiple answers');
  svg('path',{d:'M 4 131 H 97 M 543 131 H 636',stroke:'#9ba7ae'});
  svg('text',{x:320,y:139,'text-anchor':'middle','font-size':25,fill:'#ffda8b'},mid);
  $('wheelTitle').textContent='Starting head '+s.head+', tail '+s.tail+'. '+mid+'. '+title+' '+high+'. '+qTitle+' '+decimal+'.';
  $('reading').textContent='Pair '+s.pair+'  ·  Trial '+s.station+'  ·  '+(paid?'New tail '+low:debt?'Return wire up':s.top>0?'Last wire up':'Last wire down');
}

function caption(data,s,type){
  const p=group(data.plan.divisor),excess=nines(s);
  if(type==='try'){
    if(s.station===0)return ['A place for zero',group(s.head)+' is less than '+p+'.',
      s.advance?'No station rises. The remainder will still move up on the next turn.':'No station rises. The step of the quotient has already put a zero at the end.'];
    const ink=data===sheets[0]&&s.attempt===30;
    return [
      excess?'One lot too many':ink?'Which pair does it see?':'The trial fits',
      group(s.head)+' − '+s.station+' × '+p+' = '+(excess?'−'+excess:group(s.after)),
      excess?'The wheels pass through zero and show '+s.after+'. The top wire rises. Take one off the waiting count of '+s.station+' and return one divisor on the extra turn.':
      ink?'The small entry looks like 06. The full head gives 36. Only the latter selects eight lots as the next line requires.':
      'The first two figures in use are '+s.pair+'. The selector chooses '+s.station+'. The last wire stays down. The answer can be entered on the next turn.'
    ];
  }
  if(type==='correct')return ['Put one back','−'+excess+' + '+p+' = '+group(s.restored),
    'The divisor comes back from the first station. The count has fallen from '+s.station+' to '+s.pending+'. The quotient wheels will receive '+s.pending+' on the next turn.'];
  return [
    s.advance?'Enter '+s.pending+' and step up':'Enter the last digit',
    s.advance?'Head '+group(s.restored)+' becomes '+group(s.next)+'.':'The head stays at '+group(s.restored)+'.',
    s.advance?'The count runs back to zero, entering '+s.pending+' in the quotient. The head moves up one place. The first figure of the tail, '+s.tail[0]+', fills the gap.':
    'The count returns to zero. The turn that would normally move the remainder is suppressed. The quotient is '+dec(data.quotient)+' after placing the decimal point.'
  ];
}
let data,rows;
function arrange(d){
  data=d;
  rows=[];
  for(const [i,s] of data.stages.entries()){
    rows.push({s,i,turn:s.attempt,type:'try'});
    if(s.correct)rows.push({s,i,turn:s.correct,type:'correct'});
    rows.push({s,i,turn:s.receipt,type:'register'});
  }
}
function choose(d,at=0,type='try'){
  arrange(d);
  show(Math.max(0,rows.findIndex(x=>x.i===at&&x.type===type)));
}

let here=0,last,ready=false;
function show(at){
  const selection=rows[at];
  here=at;
  const {s,i,turn,type}=selection;
  const later=data===sheets[1];
  const rival=data===other;
  const nav=$('sequence');
  if(last!==data){
    clear(nav);
    for(const [j,row] of rows.entries()){
      const button=document.createElement('button');
      button.type='button';
      button.className=row.type;
      button.textContent=row.turn;
      const name={try:'Subtract',correct:'Correct',register:'Register'}[row.type];
      button.setAttribute('aria-label',name+' on turn '+row.turn);
      button.addEventListener('click',()=>show(j));
      nav.append(button);
    }
    last=data;
  }
  Array.from(nav.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(j===at)));
  for(const [id,on] of [['early',!later],['late',later],['three',!rival],['five',rival]])
    $(id).setAttribute('aria-pressed',String(on));
  $('alternate').hidden=later;
  $('when').textContent=rival?'Alternative reading':'Sheet '+(later?2:1)+'  ·  1837';
  $('operands').textContent=dec(data.problem.R)+' ÷ '+(later?'120,000':data.problem.P);
  draw(data,s,type);
  const [action,equation,why]=caption(data,s,type);
  $('action').textContent=action;
  $('equation').textContent=equation;
  $('why').textContent=why;
  $('turn').textContent=(rival?'Trial ':'Turn ')+turn;
  $('finish').textContent=(rival?'With a 5, ':'')+dec(data.quotient)+' with '+
    data.remainder.replace(/0+$/,'')+' left over. '+(data.n?'Two extra turns.':'No extra turns.');
  $('back').disabled=at===0;
  $('forward').textContent=at===rows.length-1?'Start again':'Next turn →';
  if(ready){
    const path=new URL(location.href);
    path.searchParams.set('sheet',later?'2':'1');
    if(rival)path.searchParams.set('digit','5');
    else path.searchParams.delete('digit');
    path.searchParams.set('turn',String(turn));
    path.hash='example';
    history.replaceState(null,'',path);
  }
}
function compare(d){
  const {i,type}=rows[here];
  choose(d,i,type==='correct'?'try':type);
}
$('three').onclick=()=>compare(sheets[0]);
$('five').onclick=()=>compare(other);
$('early').onclick=()=>choose(sheets[0]);
$('late').onclick=()=>choose(sheets[1]);
$('back').onclick=()=>show(Math.max(0,here-1));
$('forward').onclick=()=>show((here+1)%rows.length);
arrange(!index&&query.get('digit')==='5'?other:sheets[index]);
const at=rows.findIndex(x=>x.turn===Number(query.get('turn')??(index?23:25)));
show(at<0?0:at);
$('example').hidden=false;
ready=true;

// The first (rejected) arrangement is another recording of the same
// wheel trial. Only the order of its shifts differs.
function earlyTurn(i,save=false){
  const turn=17+i;
  const panel=$('openRows');
  clear(panel);
  const names=['Before the moves','÷ 10','÷ 100','÷ 1,000','÷ 10,000','÷ 1,000'];
  function windows(state,label,chance){
    const title=document.createElement('div'),digits=document.createElement('div');
    title.className='opening-read';
    title.append(label);
    const scale=document.createElement('b');
    scale.textContent=chance;
    title.append(scale);
    digits.className='number-row';
    digits.setAttribute('aria-hidden','true');
    const words=document.createElement('span');
    words.className='for-reader';
    words.textContent=(state.guard?' Spare '+state.guard+'.':'')+' Head '+state.head+', tail '+state.tail+'.';
    title.append(words);
    for(const n of (state.guard||' ')+state.head+state.tail){
      const cell=document.createElement('span');
      if(n==='8')cell.classList.add('first-figure');
      if(n===' ')cell.classList.add('absent');
      cell.textContent=n;
      digits.append(cell);
    }
    panel.append(title,digits);
  }
  windows(sheets[0].entry[i],'On the sheet',names[i]);
  windows(rejected[i],'Our first trial',[names[0],'× 10','Original value',names[1],names[2],names[3]][i]);
  const note=document.createElement('div');
  note.className='opening-note';
  note.textContent=[
    'Both trials start with the same dividend. The first model has an extra wheel at the left.',
    'The sheet has a small 1 over 10. Our first trial carries the 8 on to the extra wheel.',
    'The first model has just returned to the starting number.',
    'The sheet already has the number we need. One more downward step is still to come.',
    'The 9 is waiting in the tail. It will come back on the next turn.',
    'Both heads now read 87,309. Even checking every turn from here on would miss the error.'
  ][i];
  panel.append(note);
  [...$('openings').children].forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
  if(save){
    const url=new URL(location.href);
    url.searchParams.set('opening',turn);
    url.hash='alignment';
    history.replaceState(null,'',url);
  }
}
for(let i=0;i<6;i++){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=17+i;
  button.setAttribute('aria-label','Compare turn '+(17+i));
  button.addEventListener('click',()=>earlyTurn(i,true));
  $('openings').append(button);
}
const start=Number(query.get('opening'));
earlyTurn(Number.isInteger(start)&&start>=17&&start<=22?start-17:1);
$('compareEntry').hidden=false;
