// A single transfer machine per module worker. The only digit conversions
// are the input to build() and the four readings at the end of a request.
import {build} from '../machine/wheels.js';

const N=5, HZ=60;
export const each=['A0','A1','A2','A3','G','J','S','L'];
export const all=['inner','c','pegs','wedge','Gshaft','Jshaft','cap'];
const wide=2*(N*each.length+all.length);
export function flat(p,m){
  const s=p.shafts, row=new Float32Array(wide);
  let i=0;
  function put(a,z=0){row[i++]=a+0; row[i++]=z+0;}
  for(const q of p.storeys){
    for(const a of q.A)put(a);
    put(q.G,s.G); put(q.J,s.J); put(q.S,s.S); put(q.L);
  }
  put(...s.inner); put(0,s.S); put(0,s.pegs);
  // Second coordinate here is travel outwards along run.slide.wedge.
  put(0,(1-s.hold)*(m.wedge.outside-m.wedge.root));
  put(0,s.G); put(0,s.J); put(p.cap);
  return row;
}
const durations={'sweep':3.7,'free turn':.55,'select arms':.52,'withdraw arms':.52,
  'open wedges':.4,'close wedges':.4,'select wheels':.66,'withdraw wheels':.66,
  'insert pegs':.32,'release pegs':.32,'raise S':.56,'lower S':.56};
function film(rows,segments){
  const frames=[rows[0]], stages=[];
  for(const group of segments){
    const total=group.reduce((sum,s)=>sum+durations[s.name],0);
    for(const s of group){
      const first=frames.length-1;
      const count=Math.round(durations[s.name]*(group.stopped?HZ:450/total));
      for(let j=1;j<=count;j++){
        // Keep both ends and only use poses the contact solver reached.
        // Mixing through the end of the square mesh can put metal in metal.
        frames.push(rows[s.a+Math.round(j*(s.b-s.a)/count)]);
      }
      stages.push([s.move,s.name,first/HZ,(first+count)/HZ]);
    }
  }
  const n=frames.length,data=new Float32Array(n*wide);
  frames.forEach((v,i)=>data.set(v,i*wide));
  return {data,n,wide,seconds:(n-1)/HZ,stages};
}
const zeros=()=>Array(4).fill('00000');
function digits(r){
  if(typeof r!=='string'||!/^\d{1,5}$/.test(r))throw Error('Use one to five digits per wheel set');
  return Array.from(r.padStart(N,'0')).reverse().map(Number);
}
function bearings(p){
  const a={L5:p.cap};
  p.storeys.forEach((q,i)=>{
    q.A.forEach((v,j)=>a['A'+(j+1)+'/'+i]=v);
    for(const k of ['G','J','S','L'])a[k+i]=q[k];
  });
  return a;
}
async function load(file){
  const r=await fetch(new URL('../'+file+new URL(import.meta.url).search,import.meta.url));
  if(!r.ok)throw Error('Cannot load '+file+' ('+r.status+')');
  return r.json();
}

if(typeof self!=='undefined' && typeof document==='undefined'){
  let model,machine,hardware='',jam,damage,held;
  async function run({id,start,do:orders=[],change}){
    if(!model)model={...await load('data/wheels-model.json'),cage:await load('data/wheels-cage.json')};
    const mode=change===undefined&&start==null?hardware:change??'';
    if(!['','pegs','wedges','both','lug','frame'].includes(mode))throw Error('Unknown change');
    const valid=v=>Number.isInteger(v)&&v>=1&&v<=4;
    if(!Array.isArray(orders)||orders.some(o=>o==null||(o.clear!=null?!valid(o.clear):
        !valid(o.from)||!valid(o.to)||o.from===o.to||![-1,0,1].includes(o.up??0))))throw Error('Bad selection');
    if(start!=null&&(!Array.isArray(start)||start.length!==4))throw Error('Give four registers');
    postMessage({id,part:0});
    if(!machine||start!=null||mode!==hardware){
      if(start==null&&jam)throw Error('Give fresh numbers after a jam');
      const p=start==null&&machine?machine.pose():null;
      const d={level:0}, open=mode==='wedges'||mode==='both';
      // A change of hardware at rest keeps real angles, including backlash.
      // Continue with the same half-turn of the arm shaft as well.
      machine=build(p?{...model,inner:{...model.inner,park:p.shafts.inner[0]}}:model,{
        start:(start??zeros()).map(digits),initial:p?bearings(p):null,damage:d,
        hold:open?'none':'ours',pegging:mode!=='pegs'&&mode!=='both'
      });
      hardware=mode;damage=d;jam=null;held=null;
    }
    const rows=[held??flat(machine.pose(),model)], segments=[];
    for(const [move,o] of orders.entries()){
      if(jam)break;
      // Only the selected register can meet a finger during the sweep.
      damage.lug=mode==='lug'&&(o.clear??o.from)===1?0:undefined;
      const group=[];
      segments.push(group);
      try{
        const stroke=o.clear!=null?machine.clear(o.clear):machine.move(o.from,o.to,{up:o.up});
        for(const p of stroke){
          if(p.stage==='rest')continue;
          const name=p.stage,a=rows.length-1;
          if(name!==group.at(-1)?.name)group.push({move,name,a});
          group.at(-1).b=a+1;
          rows.push(flat(p,model));
        }
      }catch(e){
        // The rejected stroke can already have moved a shaft internally.
        // Freeze the last admissible pose even for a repeated request.
        jam=e.message;held=rows.at(-1).slice();group.stopped=true;break;
      }
      postMessage({id,part:.98*(move+1)/orders.length});
    }
    const read=[1,2,3,4].map(i=>machine.read(i).reverse().join(''));
    const res=film(rows,segments);
    postMessage({id,...res,read,stop:jam,change:hardware},[res.data.buffer]);
  }
  // Serialize continuations sent before the first fetch settles.
  let queue=Promise.resolve();
  self.onmessage=({data})=>{
    queue=queue.then(()=>run(data)).catch(e=>postMessage({id:data.id,failed:String(e.message||e)}));
  };
}
