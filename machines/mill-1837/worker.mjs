// Module worker. Inputs are the two original models and the separate cage.
// Output rows are native poses, uniformly subsampled within each stroke.
import {build} from './machine.mjs';
const HZ=60, ticks=[3,9,3,2,3], perUnit=24;
function flatten(f,w,T,W){
  const u=f.tower.shafts, s=f.wheels.shafts;
  let i=0;
  for(const q of f.tower.storeys){
    T.set([q.D[0],0,q.D[0],q.pin0[1],q.D[0],q.pin1[1],0,q.W[1],
      q.E[0],u.E[1],q.N[0],u.N[1],u.G[0],q.M[1],...q.S,...q.P],i);
    i+=18;
  }
  T.set([0,u.E[1],...u.G,u.K[0],0,...u.D],i);
  i=0;
  const put=(a,z=0)=>{W[i++]=a+0;W[i++]=z+0;};
  for(const q of f.wheels.storeys){
    for(const a of q.A)put(a);
    put(q.G,s.G);put(q.J,s.J);put(q.S,s.S);put(q.L);
  }
  put(...s.inner);put(0,s.S);put(0,s.pegs);
  put(0,(1-s.hold)*(w.wedge.outside-w.wedge.root));
  put(0,s.G);put(0,s.J);put(f.wheels.cap);
}
// Give every stage an endpoint, including very short releases. Round
// cumulative times inside a block, never the positions themselves.
function pack(frames,end,wide,raw){
  const stages=[],indices=[0];
  const blocks=Array.from(ticks,()=>[]);
  for(let i=1;i<frames.length-1;i++){
    const {unitBlock,stage}=frames[i],b=blocks[unitBlock];
    if(b.at(-1)?.name===stage)b.at(-1).last=i;
    else b.push({name:stage,first:i,last:i});
  }
  for(const [j,block] of blocks.entries()){
    if(!block.length)continue;
    const steps=ticks[j]*perUnit,begin=block[0].first,total=block.at(-1).last+1-begin;
    let used=0;
    for(const [k,{name,first,last}] of block.entries()){
      const n=Math.max(1,Math.min(steps-used-(block.length-1-k),
        Math.round(steps*(last+1-begin)/total)-used));
      const start=indices.length-1;
      for(let b=1;b<=n;b++)indices.push(first+Math.ceil((last-first+1)*b/n)-1);
      stages.push([end.pass,name,start/HZ,(start+n)/HZ]);
      used+=n;
    }
  }
  indices[indices.length-1]=frames.length-1; // rest at precisely the last angle
  const n=indices.length,seconds=(n-1)/HZ;
  const table=wide=>({wide,n,data:new Float32Array(wide*n)});
  const tower=table(wide-94),wheels=table(94);
  for(const [i,index] of indices.entries()){
    const base=index*wide,split=base+tower.wide;
    tower.data.set(raw.subarray(base,split),i*tower.wide);
    wheels.data.set(raw.subarray(split,base+wide),i*wheels.wide);
  }
  return {...end.summary,tower,wheels,n,seconds,stages,indices,steps:frames.length};
}
export function* passes(t,w,{op='*',a,b,count=1,levels=30,start,damage,distance}){
  if(op!=='*'&&op!=='-')throw RangeError('Choose * or -');
  let now=performance.now();
  const c=build(t,w,{levels,start,damage,distance});
  const setupMs=performance.now()-now;
  // Keep the pass as contiguous numbers. Retaining thousands of complete
  // pose trees to discard most of them caused long pauses on a busy PC.
  const wide=18*levels+8+94;
  let frames=[],raw=new Float32Array(wide*4096);
  for(const frame of op==='*'?c.multiply(a,b):c.takeAway(a,b,count)){
    const base=frames.length*wide,split=base+wide-94;
    if(base===raw.length){
      const larger=new Float32Array(2*raw.length);
      larger.set(raw);raw=larger;
    }
    flatten(frame,w,raw.subarray(base,split),raw.subarray(split,base+wide));
    frames.push({stage:frame.stage,unitBlock:frame.unitBlock});
    if(frame.summary){
      const packet=pack(frames,frame,wide,raw);
      packet.ms=performance.now()-now;
      packet.setupMs=frame.pass===0?setupMs:0;
      if(frame.pass===0)packet.placement=c.placement;
      frames=[];
      yield packet;
      now=performance.now();
    }
  }
}
export function serve(send){
  let t,w;
  return ({data:req})=>{
    const {id,models}=req;
    let next=0;
    try{
      if(models){
        const {tower,wheels,cage}=models;
        if(!tower||!wheels||!cage)throw Error('Supply tower, wheels and cage');
        t=tower;w={...wheels,cage};
      }
      if(!t)throw Error('Send the three models with the first request');
      for(const q of passes(t,w,req)){
        send({id,type:'pass',...q},[q.tower.data.buffer,q.wheels.data.buffer]);
        next++;
      }
      send({id,type:'done',passes:next});
    }catch(error){send({id,type:'stop',pass:next,message:error.message});}
  };
}
if(typeof self!=='undefined'&&typeof document==='undefined')
  self.onmessage=serve((v,b)=>self.postMessage(v,b));
