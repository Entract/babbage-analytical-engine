// No candidate from the oracle is used to turn a wheel.
export function dividend(text){
  const v=String(text).trim();
  if(!/^[0-9]{1,4}$/.test(v) || +v>=1290)
    throw RangeError('Use a whole number from 0 to 1289.');
  return +v;
}

// Check a new display only AFTER setupTrial has made the entire pass.
// Inspect the count and the wheel result separately.
export function verify(run,a){
  const {count,choice,station,top,runUp,returned}=run;
  const n=Number(run.remainder),k=count.quotient;
  const check=(test,label)=>{
    if(!test)throw Error('The '+label+' check failed. The trial has stopped.');
  };
  check(run.a===String(a)&&run.b==='129'&&!run.forced,'input');
  check(choice.dividendPair===String(a).padStart(4,'0').slice(0,2),'alignment');
  check(choice.stations.length===9&&choice.stations.every((p,i)=>
    p.text===String(129*(i+1)).padStart(4,'0').slice(0,2)),'table');
  check(choice.lifted.length<=1&&station===(choice.lifted[0]??0),'choice');
  check(Number(run.after)===(a-129*station+10000)%10000,'subtraction');
  check([top,returned].every(v=>Number.isFinite(v)&&v>=0) && runUp===(top>0) &&
    runUp===(a<129*station) && (returned>0)===runUp,'wire');
  check(k===station-Number(runUp) && k*129+n===a && n>=0 && n<129,'answer');
  const end=count.trace.at(-1);
  check(end.phase==='reset'&&end.receiver===0&&end.quotient===k&&count.table.length===9&&
    count.table.every((v,i)=>v===i+1),'counter reset');
  return run;
}

export function intervals(){
  return Array.from({length:9},(_,i)=>{
    const multiple=i+1, full=multiple*129, tooMany=full%100;
    return {multiple,full,from:full-tooMany,until:full-1,tooMany};
  });
}
