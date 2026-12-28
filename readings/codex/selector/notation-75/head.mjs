// Independent of the paper observations. Form a table once. Shift R rather
// than shifting the table after each digit. Angles in degrees, lengths in inches.
import {train,accumulator,read,finish} from '../../../../machines/table-1837/bench.mjs';
import {layout} from '../../../../machines/mill-1837/layout.mjs';
import {makeTable} from '../../../../machines/table-1837/table.mjs';
import {divisionSelector, only, register} from '../../../../machines/selector/selector.mjs';

const integer = (s,d) => {
  if(typeof s!=='string'||!/^\d+(?:\.\d+)?$/.test(s)|| (s.split('.')[1]?.length??0)!==d)
    throw RangeError('Give positive decimal strings of the same precision');
  const v=s.replace('.','').replace(/^0+/,'');
  if(!v)throw RangeError('Use positive R and P');
  return v;
};

export function settings({R,P,head,tail,omit,places},{upFirst=false,shortRow=false}={}){
  const d=R.split('.')[1]?.length??0;
  const a=integer(R,d),b=integer(P,d);
  if(![head,tail,omit,places].every(Number.isInteger)||head<2||head>10||
    tail<1||head+tail>28||omit<0||omit>tail||omit>=b.length||
    !b.endsWith('0'.repeat(omit)))throw RangeError('Unsuitable working width');
  const p=b.length, r=a.length, step=p-r-1, q=d-step;
  const divisor=b.slice(0,p-omit), load=a+'0'.repeat(tail-omit);
  if(divisor.length+1>head||q<=0||q>places||places>12||places<d)throw RangeError('Insufficient cages');
  // Keep the entire dividend during the deepest DOWN step. An upper
  // spare cannot save a digit that has fallen off the other end.
  const guard=Math.max(0,load.length+Number(upFirst)-head-tail);
  const zeros=load.length-load.replace(/0+$/,'').length;
  const foot=shortRow?0:Math.max(0,-step-zeros-Number(upFirst));
  if(guard+head+tail+foot>30)throw RangeError('Overlong input');
  return {d,p,r,step,b:Math.abs(step),q,divisor,load,guard,foot};
}

// Use the actual S pinions of the head. All of the low wheels participate
// in transfers. Only the head is connected to the arithmetic mechanism.
// Between trains the travel ratio is prescribed, including during carries.
function window(axis,offset,readRow){
  const p=axis.port;
  return {port:{
    angle:i=>p.angle(i+offset),lift:p.lift,receive:(i,a)=>p.receive(i+offset,a),
    *accept(_,through){
      for(const act of p.accept(readRow(),through)){
        if(typeof act==='function')yield (i,delta)=>act(i+offset,delta);
        else yield act;
      }
    }
  }};
}

function rows(m,n,value,step,dz,first=1){
  const inputs=[];
  inputs[first-1]=value;
  const axis=train(m,n,inputs,step,dz);
  let live=first;
  function show(){
    if(!/^0+$/.test(read(axis,3-live)))throw Error('A vacated row retained a figure');
    return read(axis,live);
  }
  function move(up=0,via){
    const action=axis.move(live,3-live,via?{through:'J'}:{up});
    if(via)via(action);
    else finish(action);
    live=3-live;
    return show();
  }
  return {axis,move,show,row:()=>live};
}

// The little receiver is discrete. Use its travel *on returning to zero*
// to drive a real figure-wheel through G. No quotient digit is written.
function put(m,Q,counter,step){
  const pitch=360*m.rows.A.count/m.rows.lock.count/m.rows['S-fine'].count;
  const ticks=Math.ceil(pitch/step);
  let remaining=counter.trace.at(-2).receiver;
  for(const drive of Q.axis.port.accept(Q.row(),'G')){
    if(typeof drive==='function'){
      while(remaining>0){
        for(let i=0;i<ticks;i++)drive(0,-pitch/ticks);
        --remaining;
      }
    }
  }
  if(remaining)throw Error('Counter still engaged');
  return Q.show();
}

// A separate reconstruction may present its output pinion to this port.
// Engage once and pass only its actual motion, including any lost travel.
function gearedPut(Q,receiver){
  let count;
  for(const drive of Q.axis.port.accept(Q.row(),'G')){
    if(typeof drive==='function'){
      if(count)throw Error('Two outlet strokes in one registration');
      count=receiver.send(delta=>drive(0,delta));
    }
  }
  if(!count)throw Error('No contact with the quotient register');
  return count;
}

export function work(model,original,problem,{fault=null,step=.15,dz=.005,receiver=null}={}){
  if(![null,'upFirst','shortRow','omitTen','noReverse','stepLast','dropCarry','read06'].includes(fault))throw RangeError('Unknown alteration');
  const {head,tail,places}=problem;
  const upFirst=fault==='upFirst';
  const plan=settings(problem,{upFirst,shortRow:fault==='shortRow'});
  const {q,guard,foot,load,divisor}=plan;
  const {m,t}=layout(model,original);
  const prefix=s=>s.slice(head-divisor.length-1,head-divisor.length+1);
  const table=makeTable(model,original,divisor,{levels:head,dz,step});
  const firstTable=table.snapshot();
  if(receiver)receiver.setup();
  const R=rows(m,head+tail+guard+foot,load+'0'.repeat(foot),step,dz);
  const Q=rows(m,places,'0',step,dz,2);
  const A=window(R.axis,tail+foot,R.row);
  const spare=train(m,head,[],step,dz);
  const F=accumulator(t,head,'-');
  const inspect=()=>{
    const s=R.show();
    return {guard:s.slice(0,guard),head:s.slice(guard,guard+head),tail:s.slice(guard+head,guard+head+tail),foot:s.slice(guard+head+tail)};
  };
  const entry=[inspect()];
  function shift(amount){R.move(amount);entry.push(inspect())}
  if(upFirst)shift(1);
  for(let i=0;i<plan.b;i++)shift(Math.sign(plan.step));
  if(!upFirst&&fault!=='omitTen')shift(1);
  const driver={stroke:(a,ticks,op)=>F.stroke(a,ticks,op,[A],fault==='dropCarry')};
  function agree(){
    const {guard:extra,head:current}=inspect();
    if(/[^0]/.test(extra))throw Error('A spare high position is still in use');
    if(current!==F.read())throw Error('The receiver lost the carriage movement, '+current+' for '+F.read());
    return current;
  }
  const stages=[];
  let turn=18+plan.b;
  for(let i=0;i<q;i++){
    const before=inspect();
    R.move(0,ticks=>F.stroke(A,ticks,'enter'));
    const measured=agree();
    if(before.tail!==inspect().tail||before.foot!==inspect().foot||before.head!==measured)throw Error('The transfer changed the source');
    const pairs=table.snapshot().map(prefix);
    if(+measured>=10*Number(divisor))throw Error('Head out of range at turn '+turn+': '+measured);
    const supplied=fault==='read06'&&turn===29?'06':prefix(measured);
    const choice=divisionSelector(pairs,supplied);
    const station=only(choice.lifted);
    const attempt=++turn;
    // The first step of an all-zero Q is struck out on both sheets.
    const shifted=i?Q.move(1):Q.show();
    if(receiver)receiver.pick(station);
    const top=station?table.deliver(station,driver,'-'):0;
    const after=agree();
    let count;
    if(receiver)receiver.sense(fault==='noReverse'?0:top);
    else count=register(station,top>0,{noCorrection:fault==='noReverse'});
    let returned=0,correct=null;
    if(top>0){
      correct=++turn;
      F.change(spare);
      returned=table.deliver(1,driver,'+');
      if(!(returned>0))throw Error('Restoration did not raise the last wire');
      if(i+1<q)F.change(spare);
      if(!/^0+$/.test(read(spare,1)))throw Error('Spare still occupied');
    }
    const restored=agree();
    if(before.tail!==inspect().tail||before.foot!==inspect().foot)throw Error('An operation on the head changed the tail');
    if(table.snapshot().some((s,j)=>s!==firstTable[j])||table.unused().some(v=>/[^0]/.test(v)))
      throw Error('A table number was lost');
    const receipt=++turn;
    if(receiver)count=gearedPut(Q,receiver);
    const quotient=receiver?Q.show():put(m,Q,count,step);
    if(count.table.some((v,j)=>v!==j+1))throw Error('A small counter did not come home');
    const advance=i+1<q||fault==='stepLast';
    if(advance)R.move(1);
    stages.push({attempt,correct,receipt,head:before.head,tail:before.tail,pair:choice.dividendPair,
      lifted:choice.first,station,after,top,returned,restored,shifted,quotient,
      pending:receiver?count.pending:count.trace.at(-2).receiver,running:(100-q+i+1)%100,
      advance,next:inspect().head,rest:inspect().tail,...(foot?{low:before.foot,lowNext:inspect().foot}:{}),...(receiver?{counter:count}:{})});
    if(i+1<q)F.clear();
  }
  const final=inspect();
  return {plan,entry,table:firstTable,pairs:firstTable.map(prefix),stages,
    quotient:Q.show(),head:final.head,tail:final.tail,...(foot?{foot:final.foot}:{})};
}
