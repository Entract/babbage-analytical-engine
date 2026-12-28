// Common test fixture for separate wheel trains. Each uses the existing
// mill contacts. A connection between separate trains copies the CHANGE
// of angle from the instant of engagement. No digit sets a driven wheel.
import {build as transfer} from '../mill-1837/registers.mjs';
import {build as carriage} from '../mill-1837/carriage.mjs';
export function finish(strokes){for(const _ of strokes){}}
export function decimal(value,n){
  const s=String(value);
  if(!/^\d+$/.test(s)||s.length>30)throw RangeError('Give unsigned decimal digits');
  const v=s.replace(/^0+(?=\d)/,'');
  if(v.length>n)throw RangeError('Too many digits');
  return v;
}
export function train(m,n,inputs=[],step=.15,dz=.02){
  const start=Array.from({length:4},(_,j)=>[...decimal(inputs[j]??0,n).padStart(n,'0')].reverse().map(Number));
  return transfer(m,{start,record:false,coupled:true,step,dz});
}
export function read(train,row){return train.read(row).reverse().join('')}

// In the first connection (the source) S is the same body in both models.
// Later the pinion on a chosen T is connected by an assumed 1:1 drive.
export function accumulator(t,n,row='+'){
  let pinion,offset,drives,omit;
  function broadcast(i,delta){
    for(const drive of drives)drive(i,delta);
  }
  const coupling={
    lift:()=>pinion?.lift()??0,
    lead(i,s){
      const target=pinion.angle(i)+offset[i];
      if(target!==s)broadcast(i,target-s);
      return target;
    },
    back(i,s,last,stage){
      if(pinion)pinion.receive(i,s-offset[i]);
      if(!omit||stage!=='G turns')broadcast(i,s-last);
    }
  };
  const tower=carriage(t,{start:Array(n).fill(0),record:false,coupling,parkG:row==='+'?18:-18});
  function clear(){finish(tower.clear(row))}
  clear();
  function run(action,receivers,through){
    const open=receivers.map(r=>r.port.accept(1,through));
    drives=open.map(g=>{
      for(;;){
        const {value,done}=g.next();
        if(done)throw Error('Receiver did not engage');
        if(typeof value==='function')return value;
      }
    });
    try{finish(action)}
    finally{
      pinion=null;
      drives=[];
      for(const g of open)finish(g);
    }
    return tower.diagnostics.top;
  }
  function stroke(axis,ticks,op,receivers=[],noCarry=false){
    pinion=axis.port;
    const pose=tower.pose();
    offset=pose.storeys.map(({S},i)=>S[0]-pinion.angle(i));
    omit=noCarry;
    return run(tower.receive(ticks,op),receivers,'G');
  }
  // Zeroing the carriage turns S in the other direction. Receive via J.
  // Only after giving off can u select the other set of zero lugs.
  function change(spare){
    omit=false;
    run(tower.giveOff(row),[spare],'J');
    row=row==='+'?'-':'+';
    clear();
    stroke(spare,spare.port.give(1),'enter');
  }
  return {stroke,clear,change,read:(side=row)=>tower.read(side),pose:tower.pose};
}
