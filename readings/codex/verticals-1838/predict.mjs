import {direct,lengthSignals} from './directive.mjs';

// A bench giving the directive nothing from the worksheets. Retain the
// fraction across every move. Compare only the two leading figures in
// the common column positions. A deliberately excessive subtraction
// must signal a change of sign to the barrel before it can be repaired.
function units(s){return BigInt(s.replace('.',''))}
export function predict({R,P},options={}){
  const input=lengthSignals(R,P);
  const x=units(R),y=units(P);
  const scale=10n**BigInt(Math.max(0,input.p-1));
  let a=x,b=1n,power=0,quote=0n,held=null;
  const states=[];
  const trial=direct(input,instruction=>{
    const {turn,op,shift}=instruction;
    if(shift>0){a*=10n;power++}
    if(shift<0){b*=10n;power--}
    let pair=null;
    if(op==='subtract'){
      if(held!==null||a<0n||a>=10n*y*b)throw Error('Trial dividend outside the working interval');
      pair=Number(a/(scale*b));held=0;
      for(let k=1;k<=9;k++)if(BigInt(k)*y/scale<=pair)held=k;
      a-=BigInt(held)*y*b;
    }
    if(op==='correct'){
      if(a>=0n||!held)throw Error('Extra correction');
      a+=y*b;held--;
    }
    if(op==='enter'){
      if(held===null||a<0n||a>=(shift?10n:1n)*y*b)throw Error('Wrong balance at registration');
      quote=10n*quote+BigInt(held);held=null;
    }
    states.push({turn,power,pair,held,quote:quote.toString(),num:a.toString(),den:b.toString()});
    return a<0n;
  },options);
  const last=states.at(-1);
  return {...trial,input,states,quotient:last.quote,remainder:[last.num,last.den]};
}
