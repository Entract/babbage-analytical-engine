// A trial of the table schedule on the earlier mill's wheel trains.
import {multiplicationSelector,only} from '../selector/selector.mjs';
import {layout} from '../mill-1837/layout.mjs';
import {train,accumulator,decimal,finish,read} from './bench.mjs';

export function makeTable(source,original,value,{levels=5,count=9,noCarry=false,step=.15,dz=.02}={}){
  if(!Number.isInteger(levels)||levels<2||levels>10||!Number.isInteger(count)||count<1||count>9)
    throw RangeError('Use 2 to 10 levels and 1 to 9 axes');
  const {m,t}=layout(source,original);
  const x=decimal(value,levels-1);
  const Q=train(m,levels,[x],step,dz),F=accumulator(t,levels);
  const axes=Array.from({length:count},()=>train(m,levels,[],step,dz));
  const history=[];
  let row=1;
  const snapshot=()=>axes.map(a=>read(a,row));
  for(let k=0;k<count;k++){
    const from=k%2+1;
    const input=k+1===count?Q.port.give(from):Q.move(from,3-from,{through:'J'});
    const top=F.stroke(Q,input,'+',axes.slice(k),noCarry);
    history.push({turn:4+k,top,multiple:F.read(),rows:[read(Q,1),read(Q,2)],table:snapshot()});
  }
  F.clear();
  function advance(up){
    for(const axis of axes)finish(axis.move(row,3-row,{up}));
    row=3-row;
  }
  function destroy(){
    for(const axis of axes)for(const r of [1,2])finish(axis.clear(r));
  }
  // A common stroke. The selected train drives the receiver. The others
  // change rows too, but do not communicate with the carriage.
  function deliver(station,carriage,op){
    if(!Number.isInteger(station)||station<1||station>count)throw RangeError('No such axis');
    const a=axes[station-1];
    const top=carriage.stroke(a,a.move(row,3-row,{through:op==='-'?'G':'J'}),op);
    for(const b of axes)if(b!==a)finish(b.move(row,3-row,{through:'J'}));
    row=3-row;
    return top;
  }
  function multiply(by,{fault={},trace=false}={}){
    const digits=[...decimal(by,levels-x.length)].reverse().map(Number);
    if(digits.some(d=>d>count))throw RangeError('Multiple absent on this bench');
    const product=accumulator(t,levels),passes=[];
    let previous=0;
    const select=multiplicationSelector(count,fault);
    for(const [place,digit] of digits.entries()){
      const diff=(10+digit-previous)%10;
      previous=digit;
      const motion=select(diff), selected=only(motion.lifted);
      if(selected)deliver(selected,product,'+');
      passes.push({place,diff,selected,sum:product.read(),...(trace?motion:{})});
      if(place+1<digits.length)advance(1);
    }
    const result=product.read();
    for(let i=1;i<digits.length;i++)advance(-1);
    return {result,passes};
  }
  return {history,snapshot,multiply,deliver,shiftDown:()=>advance(-1),destroy,
    source:()=>[read(Q,1),read(Q,2),F.read()],unused:()=>axes.map(a=>read(a,3-row))};
}
