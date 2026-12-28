// Two independent trains and a common stroke. The strip of orders is
// external to the machines. No value is sent from a digit to an axle.
import {build as transfer} from './registers.mjs';
import {build as carriage} from './carriage.mjs';
import {layout} from './layout.mjs';
import {missing} from '../multiply-1837/contact.mjs';

const places=(s,n)=>[...s.padStart(n,'0')].reverse().map(Number);
function decimal(x,n){
  const s=String(x);
  if(!/^\d+$/.test(s)||s.length>30)throw RangeError('Give unsigned decimal digits');
  const v=s.replace(/^0+(?=\d)/,'');
  if(v.length>n)throw RangeError('Number does not fit '+n+' storeys');
  return v;
}
// The lower wheel receives on the first pass of each new column.
export function* orders(b,old=false){
  let from=1;
  for(let col=0;col<b.length;col++){
    const n=Number(b[col]);
    for(let i=0;i<Math.max(n,1);i++){
      if(!n&&b.length===1)break;
      const to=3-from,down=old?col+1<b.length&&i+1>=n:col>0&&i===0;
      yield {from,to,down,through:'J',op:n?'+':'idle',col};
      from=to;
    }
  }
}

export function build(source,original,{levels=30,registers=5,record=true,damage={},step=.15,
          dz=.02,start='81726',retreat=18,entryG=0,...mount}={}){
  const {m:w,t,at}=layout(source,original,mount);
  if(!w.cage)throw TypeError('The complete frame is required');
  if(!Number.isInteger(levels)||!Number.isInteger(registers)||registers<5||
      registers>10||levels<registers||levels>30)throw RangeError('Need 5–10 transfer levels and up to 30 carriage levels');
  if(!(step>0&&dz>0&&Number.isFinite(step+dz)))throw RangeError('Bad stroke increments');
  const level=damage.level??0;
  for(const [x,n] of [[level,registers],[damage.cutS,32],[damage.cutL,32]])
    if(x!=null&&(!Number.isInteger(x)||x<0||x>=n))throw RangeError('Unknown storey or tooth');
  const cut=damage.cutS!=null?missing(t,damage.cutS):null;
  let active=false;
  function* run(seed,op,strip){
    if(active)throw Error('Finish the previous calculation first');
    active=true;
    try{
      const row=op==='-'?'-':'+';
      const machine=transfer(w,{start:seed,step,dz,record:false,coupled:true,
        pegging:!damage.noPegs,damage:{stay:damage.stay,cutL:damage.cutL,cutS:damage.cutS,level}});
      const port=machine.port;
      const previous=new Float64Array(registers);
      let moves,returned,carried,shared;
      const coupling={
        altered:i=>i===level?cut:null,
        lift:()=>port.lift(),
        lead(i,s){
          if(i>=registers)return s;
          const l=port.L(i);
          moves[i]+=l-previous[i];previous[i]=l;
          const target=port.angle(i);
          shared[i]+=target-s;
          return target;
        },
        back(i,s,last,stage){
          if(stage==='G turns')carried.add(i);
          if(i>=registers)return;
          const l=port.L(i);
          port.receive(i,s);
          previous[i]=port.L(i);returned[i]+=previous[i]-l;
        }
      };
      const tower=carriage(t,{start:places(decimal(start,levels),levels),record,coupling,
        damage:damage.carriage??null,retreat,entryG,parkG:row==="+"?retreat:-retreat});
      let pass=0,summary;
      const pose=(stage,unitBlock,order,extra)=>({pass,stage,unitBlock,order,
        tower:tower.pose(),wheels:machine.pose(),...extra});
      for(const order of [{op:'clear'},...strip]){
        shared=new Float64Array(registers);moves=new Float64Array(registers);returned=new Float64Array(registers);carried=new Set();
        const clear=order.op==='clear',idle=order.op==='idle'&&!damage.countZero;
        const giving=damage.wrongWay&&order.through==='J'?'G':order.through;
        const strokes=clear?tower.clear(row):tower.receive(
          machine.move(order.from,order.to,{up:order.down?-1:0,through:giving}),
          idle?'idle':order.op==='idle'?'+':order.op);
        let block=0,prev;
        if(record)yield pose('rest',0,order);
        for(const frame of strokes){
          const stage=frame.stage;
          if(stage==='rest')continue;
          if(stage!==prev){
            if(stage==='sweep'||stage==='u turns')block=1;
            if(block===1&&!['sweep','u turns'].includes(stage))block=2;
            if(stage==='E rises'||stage==='G clears h')block=3;
            if(stage==='G turns')block=4;
            prev=stage;
          }
          yield {pass,stage,unitBlock:block,order,tower:frame,wheels:machine.pose()};
        }
        summary={pass,order,read:tower.read(row),
          sets:[1,2,3,4].map(i=>machine.read(i).reverse().join('')),
          L:[...moves],back:[...returned],net:Array.from(moves,(x,i)=>x+returned[i]),
          S:[...shared],carried:[...carried],top:tower.diagnostics.top};
        if(record)yield pose('rest',block,order,{summary});
        else yield {pass,summary};
        pass++;
      }
      return summary;
    }finally{active=false;}
  }
  function* multiply(a,b){
    const y=decimal(b,registers),x=decimal(a,registers);
    const shifted=x==='0'?x:x.padEnd(x.length+y.length-1,'0');
    const empty=places('',registers);
    return yield* run([places(decimal(shifted,registers),registers),empty,empty,empty],'+',orders(y,damage.old));
  }
  function* takeAway(a,b,count=1){
    if(!Number.isInteger(count)||count<0||count>999)throw RangeError('Bad repeat count');
    const x=decimal(a,registers),y=decimal(b,registers),empty=places('',registers);
    const strip=[{op:'enter',from:3,to:4,through:'J'}];
    for(let i=0;i<count;i++)strip.push({op:'-',from:i%2?2:1,to:i%2?1:2,through:'G'});
    return yield* run([places(y,registers),empty,places(x,registers),empty],'-',strip);
  }
  return {multiply,takeAway,placement:at,levels,registers,models:{t,w}};
}
