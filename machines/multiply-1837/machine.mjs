// Two independent trains and a common stroke. The strip of orders is
// external to the machines. No value is sent from a digit to an axle.
import {build as transfer} from '../transfer-1837/machine.mjs';
import {build as carriage} from '../carriage-1836/machine.mjs';
import {pair,placement,missing} from './contact.mjs';

const places=(s,n)=>[...s.padStart(n,'0')].reverse().map(Number);
function decimal(x,n){
  const s=String(x);
  if(!/^\d+$/.test(s)||s.length>30)throw RangeError('Give unsigned decimal digits');
  const v=s.replace(/^0+(?=\d)/,'');
  if(v.length>n)throw RangeError('Number does not fit '+n+' storeys');
  return v;
}
// The order reader supplies counted strokes from left to right. A step
// takes place on the final stroke in each column except the units.
export function* orders(b){
  let from=1;
  for(let col=0;col<b.length;col++){
    const n=Number(b[col]),next=col+1<b.length;
    for(let i=0;i<n||(!n&&next&&i===0);i++){
      const to=3-from;
      yield {from,to,down:next&&i+1>=n,through:'J',op:n?'+':'idle',col};
      from=to;
    }
  }
}

export function build(t,w,{levels=30,registers=5,record=true,damage={},distance=3.81,
                            bearing=-5.774,back=101,step=.15,dz=.02,start='81726',
                            samples=720}={}){
  if(!w.cage)throw TypeError('The complete frame is required');
  if(!Number.isInteger(levels)||!Number.isInteger(registers)||registers<5||
      registers>10||levels<registers||levels>30)throw RangeError('Need 5–10 transfer levels and up to 30 carriage levels');
  const at=placement(t,w,distance,bearing,back);
  if(!(step>0&&dz>0&&Number.isFinite(step+dz)))throw RangeError('Bad stroke increments');
  const level=damage.level??0;
  for(const [x,n] of [[level,registers],[damage.cutS,32],[damage.cutL,28]])
    if(x!=null&&(!Number.isInteger(x)||x<0||x>=n))throw RangeError('Unknown storey or tooth');
  const intact=pair(t,w,at,{samples});
  const cut=damage.cutS!=null?missing(t,damage.cutS):null;
  const altered=(cut||damage.cutL!=null)?pair(cut??t,w,at,damage):null;
  const mesh=i=>i===level&&altered?altered:intact;
  let active=false;
  function* run(seed,op,strip){
    if(active)throw Error('Finish the previous calculation first');
    active=true;
    try{
      const row=op==='-'?'-':'+';
      const machine=transfer(w,{start:seed,step,dz,record:false,coupled:true,
        pegging:!damage.noPegs,damage:{stay:damage.stay,cutL:damage.cutL,level}});
      const port=machine.port;
      const previous=new Float64Array(registers);
      let moves,returned,carried;
      const coupling={
        altered:i=>i===level?cut:null,
        lead(i,s){
          if(i>=registers)return s;
          const l=port.angle(i),last=previous[i];
          if(l===last)return s;
          previous[i]=l;
          moves[i]+=l-last;
          return mesh(i).S(l,s,last);
        },
        back(i,s,last,stage){
          if(stage==='G turns')carried.add(i);
          if(i>=registers)return;
          const l=port.angle(i),x=mesh(i).L(s,l,last);
          if(Math.abs(x-l)<1e-9)return;
          port.receive(i,x);
          previous[i]=x;
          returned[i]+=x-l;
        }
      };
      const tower=carriage(t,{start:places(decimal(start,levels),levels),record,coupling,
        damage:damage.carriage??null});
      let pass=0,summary;
      const pose=(stage,unitBlock,order,extra)=>({pass,stage,unitBlock,order,
        tower:tower.pose(),wheels:machine.pose(),...extra});
      for(const order of [{op:'clear'},...strip]){
        moves=new Float64Array(registers);returned=new Float64Array(registers);carried=new Set();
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
            if(stage==='E rises')block=3;
            if(stage==='G turns')block=4;
            prev=stage;
          }
          yield {pass,stage,unitBlock:block,order,tower:frame,wheels:machine.pose()};
        }
        summary={pass,order,read:tower.read(row),
          sets:[1,2,3,4].map(i=>machine.read(i).reverse().join('')),
          L:[...moves],back:[...returned],net:Array.from(moves,(x,i)=>x+returned[i]),
          carried:[...carried]};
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
    return yield* run([places(decimal(shifted,registers),registers),empty,empty,empty],'+',orders(y));
  }
  function* takeAway(a,b,count=1){
    if(!Number.isInteger(count)||count<0||count>999)throw RangeError('Bad repeat count');
    const x=decimal(a,registers),y=decimal(b,registers),empty=places('',registers);
    const strip=[{op:'enter',from:3,to:4,through:'J'}];
    for(let i=0;i<count;i++)strip.push({op:'-',from:i%2?2:1,to:i%2?1:2,through:'G'});
    return yield* run([places(y,registers),empty,places(x,registers),empty],'-',strip);
  }
  return {multiply,takeAway,placement:at,levels,registers};
}
