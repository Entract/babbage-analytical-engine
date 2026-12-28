import {dividend,intervals} from './selector-check.js';
const by=id=>document.getElementById(id);
const put=(id,t)=>{by(id).textContent=t;};
const sequences=intervals();
const MARK=new URL(import.meta.url).search;
const input=by('amount');
let solver=null,running=false;

function write(run){
  const {a,b,top,station,choice,count,runUp,after,remainder}=run;
  const r=Number(remainder);
  put('record','Fresh calculation   ·   '+a+' ÷ '+b);
  put('answer',count.quotient+' with '+r+' left over');
  const log=by('observations');
  log.replaceChildren();
  const lines=[
    ['Leading pair',choice.dividendPair],
    ['First response',choice.first.length>5?'1 to '+choice.first.at(-1):choice.first.length?choice.first.join(' · '):'None'],
    ['Multiple chosen',station?station+' × 129':'None'],
    ['Wheels after trial',after],
    ['Peak at last wire',top>0?top.toFixed(3)+' in':'No rise'],
    ['Receiver',count.trace.map(t=>t.receiver).join(' → ')]
  ];
  for(const [k,v] of lines){
    const t=document.createElement('dt'),d=document.createElement('dd');
    t.textContent=k;d.textContent=v;
    log.append(t,d);
  }
  let text;
  if(runUp){
    const c=sequences[station-1];
    text='The engine tries '+c.full+' as soon as it sees '+String(choice.dividendPair)+
      '. It passes zero by '+(c.full-Number(a))+'. The receiver gives one back. Adding 129 leaves '+r+'.';
  }else if(!station)text='No plate answers. The receiver stays at zero. The original number is already less than the divisor.';
  else text='The multiple fits. The last wire stays down. The receiver can give the full count to the quotient.';
  put('account',text);
  put('audit',count.quotient+' × 129 + '+r+' = '+a+'. The answer and the counter reset both check.');
  by('ready').hidden=true;
  by('report').hidden=false;
}

function status(message,failed=false){
  put('progress',message);
  by('progress').classList.toggle('bad',failed);
}
function lock(value){
  running=value;
  input.readOnly=value;
  for(const el of document.querySelectorAll('#run,[data-try]'))el.disabled=value;
  put('run',value?'Turning…':'Run');
  by('desk').setAttribute('aria-busy',String(value));
}
function reset(){
  by('ready').hidden=false;
  by('report').hidden=true;
}
function fail(message){
  reset();
  lock(false);
  status(message,true);
  solver?.terminate();
  solver=null;
}
function start(value,scroll=false){
  if(running)return;
  let a;
  try{a=dividend(value);}
  catch(error){
    input.setAttribute('aria-invalid','true');
    input.focus();reset();status(error.message,true);return;
  }
  input.removeAttribute('aria-invalid');
  input.value=String(a);
  reset();
  if(scroll)by('lab').scrollIntoView();
  lock(true);
  status('Preparing the wheels…');
  const missing='The wheel program did not load. The two recorded trials above are still available.';
  try{
    if(!solver){
      solver=new Worker(new URL('./selector-live.js'+MARK,import.meta.url),{type:'module'});
      solver.onerror=()=>fail(missing);
      solver.onmessageerror=()=>fail('The wheel readings could not be received.');
      solver.onmessage=({data})=>{
        if(data.error){fail(data.error);return;}
        if(data.stage){status(data.stage);return;}
        if(!data.run || data.run.a!==input.value){fail('The dividend differs from the wheel reading. Try again.');return;}
        write(data.run);
        lock(false);
        status('Checked on your device. Quotient '+data.run.count.quotient+', remainder '+Number(data.run.remainder)+'.');
      };
    }
    solver.postMessage(a);
  }catch{fail(missing);}
}
by('trial').onsubmit=e=>{e.preventDefault();start(input.value);};
for(const el of document.querySelectorAll('[data-try]'))el.onclick=()=>start(el.dataset.try);
input.oninput=()=>{
  input.removeAttribute('aria-invalid');
  reset();
  status('Press Run to start a new trial.');
};
for(const {multiple,from,until,full,tooMany} of sequences){
  const row=by('ranges').insertRow(),button=document.createElement('button');
  row.insertCell().textContent=multiple;
  row.insertCell().textContent=full;
  button.textContent=from+'–'+until;
  button.title='Run '+from+' ÷ 129';
  button.setAttribute('aria-label','Try '+from+', first of '+from+' to '+until);
  button.dataset.try=String(from);
  row.insertCell().append(button);
  row.insertCell().textContent=tooMany;
  row.onclick=()=>start(from,true);
}
by('lab').hidden=false;
by('tryIt').hidden=false;
by('tails').hidden=false;
if(location.hash==='#tails')by('tails').open=true;
if(['#lab','#tails','#proof'].includes(location.hash))by(location.hash.slice(1)).scrollIntoView();
