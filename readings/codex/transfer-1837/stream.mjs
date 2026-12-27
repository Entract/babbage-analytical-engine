import {model,framed,input} from './common.mjs';
import {build} from '../../../machines/transfer-1837/machine.mjs';
import {pieces,place} from '../../../machines/transfer-1837/pieces.mjs';
const m=process.argv.includes('framed')?framed():model;
const cut=process.argv.includes('cut'),challenge=process.argv.includes('challenge');
const damage=cut?{tooth:0}:null;
const a=pieces(m,5,{damage});
console.log(JSON.stringify({parts:a,model:m}));
for(const [kind,f,b,up] of [['clear',2],['move',1,4,0],['up',3,2,1],['down',4,1,-1]]){
  if(cut&&kind!=='move'||challenge&&kind!=='clear')continue;
  const start=input(29037,81495,50926,67318);
  if(b)start[b-1].fill(0);
  if(cut)start[0][0]=9;
  const t=build(m,{start,damage}), run=b?t.move(f,b,{up}):t.clear(f);
  let tick=0;
  for(const p of run){
    if(challenge&&++tick===3)p.storeys[0].L+=1;
    const tr={};
    for(const q of a){
      const key=q.body+':'+q.i;
      if(tr[key])continue;
      const {centre,angle,z}=place(m,q,p);
      tr[key]=[angle,z[0]-q.z[0],...centre];
    }
    console.log(JSON.stringify({kind,stage:p.stage,tr}));
  }
}
