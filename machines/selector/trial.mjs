// A trial of one or more quotient places with the existing contact machines.
// Selection reads two aligned places. Only the top wire sees the full comparison.
import {layout} from '../mill-1837/layout.mjs';
import {train,accumulator,decimal} from '../table-1837/bench.mjs';
import {makeTable} from '../table-1837/table.mjs';
import {divisionSelector,only,register} from './selector.mjs';

function run(m,t,table,a,levels,shifts,{force,fault={}}){
  const input=train(m,levels,[a],.15,.005);
  const spare=train(m,levels,[],.15,.005);
  const carriage=accumulator(t,levels,'-');
  carriage.stroke(input,input.port.give(1),'enter');
  const passes=[];
  for(let i=0;i<=shifts;i++){
    // The aligned divisor has one place of headroom. All nine multiples
    // step together. The retaining row changes on every delivery.
    const before=table.snapshot();
    const prefix=s=>s.slice(i,i+2);
    const choice=divisionSelector(before.map(prefix),prefix(carriage.read()),fault);
    const station=force??only(choice.lifted);
    const top=station ? table.deliver(station,carriage,'-') : 0;
    const after=carriage.read();
    const runUp=top>0;
    const count=register(station,runUp,fault);
    let returned=0;
    if(runUp){
      carriage.change(spare);
      returned=table.deliver(1,carriage,'+');
      if(!(returned>0))throw Error('Restoration did not cross zero');
      if(i<shifts)carriage.change(spare);
    }
    const final=table.snapshot();
    if(final.some((s,j)=>s!==before[j])||table.unused().some(v=>Number(v)!==0))
      throw Error('A table number was lost');
    passes.push({place:shifts-i,choice,forced:force!==undefined,station,top,after,runUp,returned,
      count,remainder:carriage.read()});
    if(i<shifts)table.shiftDown();
  }
  return passes;
}

export function setupTrial(model,original,divisor,{dz=.005}={}) {
  const b=decimal(divisor,9);
  if(b==='0')throw RangeError('Use a positive divisor');
  const levels=b.length+1;
  const {m,t}=layout(model,original);
  const table=makeTable(model,original,b,{levels,dz});
  return function trial(dividend,options={}){
    const a=decimal(dividend,levels);
    if(Number(a)>=10*Number(b))throw RangeError('Dividend outside a single quotient place');
    return {a,b,...run(m,t,table,a,levels,0,options)[0]};
  };
}

export function divideSelected(model,original,dividend,divisor){
  const a=decimal(dividend,9), b=decimal(divisor,9);
  if(b==='0')throw RangeError('Use a positive divisor');
  const shifts=Math.max(0,a.length-b.length),levels=b.length+shifts+1;
  const {m,t}=layout(model,original);
  // Input alignment and the assembly of the result string are external.
  const table=makeTable(model,original,b+'0'.repeat(shifts),{levels,dz:.005});
  const passes=run(m,t,table,a,levels,shifts,{});
  const compact=s=>s.replace(/^0+(?=\d)/,'');
  return {a,b,passes,quotient:compact(passes.map(p=>p.count.quotient).join('')),
    remainder:compact(passes.at(-1).remainder)};
}
