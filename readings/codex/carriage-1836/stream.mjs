// Supply only poses and the local openings of the spring leaves. No contact
// or state of engagement is exported to the independent Python reader.
import {model} from './common.mjs';
import {build,springTips} from '../../../machines/carriage-1836/machine.mjs';
const op=process.argv[2];
const data={
  plus:[[7,3,0,9,2,5],'+',[9,9,9,9,9,0]],
  minus:[[0,7,9,2,5,0,1],'-',[0,0,0,0,0,0,1]],
  other:[[9,8,7,6,5,4,3],'-',[0,0,0,0,0,0,1]]
};
const [start,row,first]=data[op];
const m=build(model,{start});
const one=start.map((_,i)=>Number(!i));
const cache=new Map();
for(const g of [m.clear(row),m.enter(first),(row==='+'?m.add:m.takeAway)(one)]){
  for(const p of g){
    const leaves=p.storeys.map(s=>{
      const e=s.E[0];
      if(!cache.has(e))cache.set(e,springTips(model,e).map(t=>t.angle));
      return cache.get(e);
    });
    console.log(JSON.stringify({...p,leaves}));
  }
}
