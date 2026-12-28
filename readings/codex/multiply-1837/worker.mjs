import {model as t} from '../carriage-1836/common.mjs';
import {framed,random} from '../transfer-1837/common.mjs';
import {build} from '../../../machines/multiply-1837/machine.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const w=framed();
function save(file,r){
  fs.writeFileSync(new URL(file,import.meta.url),JSON.stringify(r,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2)+'\n');
}
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {once} from 'node:events';
import {orders} from '../../../machines/multiply-1837/machine.mjs';

if(!isMainThread){
  globalThis.self=globalThis;
  globalThis.postMessage=(m,b)=>parentPort.postMessage(m,b);
  await import('../../../machines/multiply-1837/worker.mjs');
  parentPort.on('message',data=>{
    if(data===null)return parentPort.close();
    self.onmessage({data});
  });
}else await test();

function flatten({tower:T,wheels:W}){
  // Independent layout of the two published arrays, degrees then inches.
  const tower=new Float32Array([...T.storeys.flatMap(q=>
    [q.D,q.pin0,q.pin1,q.W,q.E,q.N,q.M,q.S,q.P].flat()),
    ...['E','G','K','D'].flatMap(k=>T.shafts[k])]);
  const s=W.shafts;
  const wheels=new Float32Array([...W.storeys.flatMap(p=>[
    ...p.A.flatMap(a=>[a,0]),p.G,s.G,p.J,s.J,p.S,s.S,p.L,0]),
    ...s.inner,0,s.S,0,s.pegs,0,(1-s.hold)*(w.wedge.outside-w.wedge.root),
    0,s.G,0,s.J,W.cap,0].map(x=>x+0));
  return {tower,wheels};
}
async function test(){
  const worker=new Worker(new URL(import.meta.url));
  let id=0;
  async function send(req){
    const packets=[];
    const done=new Promise((resolve,reject)=>{
      function receive(p){
        assert.equal(p.id,id);
        if(p.type==='pass'){packets.push(p);return;}
        worker.off('message',receive);
        worker.off('error',reject);
        resolve({packets,end:p});
      }
      worker.on('message',receive);
      worker.once('error',reject);
    });
    worker.postMessage({id:++id,...req});
    return done;
  }
  const tests=[],times=[];
  let total=0,poses=0;
  try{
    const {cage,...wheels}=w;
    for(const [a,b,op,count,expected] of [
      ['473','23','*',1,'10879'],['23','101','*',1,'2323'],['99999','9','*',1,'899991'],
      ['0','1','-',1,'9'.repeat(30)],['10000','1','-',2,'9998'],['123','0','*',1,'0'],
      ['9','90009','*',1,'810081']]){
      const req={a,b,op,count};
      const {packets,end}=await send(id?req:{...req,models:{tower:t,wheels,cage}});
      assert.equal(end.type,'done',end.message);
      assert.equal(end.passes,op==='*'?[...orders(b)].length+1:2+count);
      const ms=packets.map(p=>+p.ms.toFixed(2));
      times.push(...ms);
      console.log(a,op,b,'times ms',ms.join(' '));
      const c=build(t,w);
      let i=0,prev;
      for(const f of op==='*'?c.multiply(a,b):c.takeAway(a,b,count)){
        const q=packets[f.pass];
        assert.equal(q.pass,f.pass);
        if(!i&&prev)assert.deepEqual(flatten(f),flatten(prev));
        if(!i){
          assert.equal(q.n,q.tower.n);assert.equal(q.n,q.wheels.n);
          assert.equal(q.tower.wide,548);assert.equal(q.wheels.wide,94);
          assert.equal(q.indices.length,q.n);assert.equal(q.indices[0],0);
          assert.equal(q.indices.at(-1),q.steps-1);
          assert.equal(q.n,1+60*q.seconds);
          assert.equal(q.seconds,['idle','clear','enter'].includes(q.order.op)?6:8);
          let end=0;
          for(const [pass,name,s,e] of q.stages){
            assert.equal(pass,f.pass);assert.equal(s,end);assert(e>s);
            if(name==='sweep'){assert.equal(s,1.2);assert.equal(e,4.8);}
            if(name==='E rises')assert.equal(s,6);
            if(name==='G turns')assert.equal(s,6.8);
            end=e;
          }
          assert.equal(end,q.seconds);
        }
        let row=q.row??0;
        while(q.indices[row]===i){
          for(const [k,v] of Object.entries(flatten(f))){
            const {data,wide}=q[k],start=row*wide;
            assert.deepEqual(data.subarray(start,start+wide),v);
          }
          total++;row++;
        }
        q.row=row;
        i++;poses++;
        if(f.summary){
          assert.equal(row,q.n);assert.equal(i,q.steps);
          for(const key of Object.keys(f.summary))assert.deepEqual(q[key],f.summary[key]);
          prev=f;i=0;
        }
      }
      assert.equal(packets.at(-1).read,expected.padStart(30,'0'));
      tests.push({...req,ms,read:packets.at(-1).read,setupMs:packets[0].setupMs,
        rows:packets.map(p=>p.n),passCount:packets.length});
    }
    const stop=await send({a:9,b:2,damage:{stay:true}});
    assert.equal(stop.end.type,'stop');assert.match(stop.end.message,/against the peg/);
    assert.equal(stop.end.pass,2);assert.equal(stop.packets.length,2);
    const bad=await send({a:10000,b:10});
    assert.equal(bad.end.type,'stop');assert.equal(bad.end.pass,0);
    const retry=await send({a:3,b:3,levels:5});
    assert.equal(Number(retry.packets.at(-1).read),9);
    assert.equal(retry.packets[0].tower.wide,98);
    const report={tests,stop:stop.end,poses,rows:total,worst:Math.max(...times),warm:Math.max(...times.slice(1))};
    console.log(poses,'raw,',total,'pairs of rows, longest',report.worst,'ms, warm',report.warm);
    save('worker.json',report);
    assert(report.worst<1000,'long pass');
  }finally{worker.postMessage(null);await once(worker,'exit');}
}
