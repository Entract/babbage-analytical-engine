// A trial of the table schedule on the earlier mill's wheel trains.
import {layout} from '../mill-1837/layout.mjs';
import {train,accumulator,decimal,finish,read} from './bench.mjs';

export function makeTable(source,original,value,{levels=5,count=9,noCarry=false,step=.15}={}){
  if(!Number.isInteger(levels)||levels<2||levels>10||!Number.isInteger(count)||count<1||count>9)
    throw RangeError('Use 2 to 10 levels and 1 to 9 axes');
  const {m,t}=layout(source,original);
  const x=decimal(value,levels-1);
  const Q=train(m,levels,[x],step),F=accumulator(t,levels);
  const axes=Array.from({length:count},()=>train(m,levels,[],step));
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
  // An external order selects a train by successive differences without
  // borrow. Its delivery is a separate stroke before the common shift.
  function multiply(by){
    const digits=[...decimal(by,levels-x.length)].reverse().map(Number);
    if(digits.some(d=>d>count))throw RangeError('Multiple absent on this bench');
    const product=accumulator(t,levels),passes=[];
    let previous=0;
    const labels=axes.map((_,k)=>k+1);
    for(const [place,digit] of digits.entries()){
      const diff=(10+digit-previous)%10;
      previous=digit;
      for(let j=0;j<count;j++)labels[j]=(labels[j]+10-diff)%10;
      const k=labels.indexOf(0);
      if(k>=0){
        const a=axes[k];
        product.stroke(a,a.move(row,3-row,{through:'J'}),'+');
        // Keep the other axes in the same row for the next shift.
        for(const b of axes)if(b!==a)finish(b.move(row,3-row,{through:'J'}));
        row=3-row;
      }
      passes.push({place,diff,selected:k+1,sum:product.read()});
      if(place+1<digits.length)advance(1);
    }
    const result=product.read();
    for(let i=1;i<digits.length;i++)advance(-1);
    return {result,passes};
  }
  return {history,snapshot,multiply,destroy,
    source:()=>[read(Q,1),read(Q,2),F.read()],unused:()=>axes.map(a=>read(a,3-row))};
}
