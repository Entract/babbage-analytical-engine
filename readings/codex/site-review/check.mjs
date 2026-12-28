// Run the actual site worker in a fresh JS context without a browser.
// Read files directly. The only arithmetic here is in assertions.
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const dir=pathToFileURL(path.resolve(process.argv[2])+path.sep);
globalThis.onmessage=null;
globalThis.fetch=async url=>{
  assert.equal(url.protocol,'file:');
  const data=await fs.readFile(url);
  return {ok:true,json:async()=>JSON.parse(data)};
};
const packets=[];
globalThis.postMessage=packet=>packets.push(packet);
await import(new URL('js/multiply-worker.js',dir));
let id=0;
async function run(a,op,b,change=''){
  packets.length=0;
  await onmessage({data:{id:++id,a,b,op,change,start:'0'}});
  const end=packets.pop();
  assert.ok(end.done,end.failed);
  for(const p of packets){
    assert.equal(p.id,id);
    assert.equal(p.tower.length,p.n*548);
    assert.equal(p.wheels.length,p.n*94);
    if(p.stop)continue;
    const c=p.tower.subarray((p.n-1)*548);
    const digits=Array.from({length:30},(_,j)=>
      (Math.round(-c[18*j]/18)+(op==='-'?0:9)+1000)%10).reverse().join('');
    assert.equal(digits,p.read);
  }
  return packets.map(p=>p.stop?'jam':Number(BigInt(p.read)-(op==='-'&&p.top>.1?10n**30n:0n)));
}
assert.deepEqual(await run('473','x','23'),[4730,9460,9933,10406,10879]);
assert.deepEqual(await run('23','x','101'),[2300,2300,2323]);
assert.equal((await run('12345','x','0')).at(-1),0);
assert.equal((await run('99999','x','9')).at(-1),899991);
assert.equal((await run('10000','-','1')).at(-1),9999);
assert.equal((await run('0','-','1')).at(-1),-1);
assert.equal((await run('9','x','1','tooth')).at(-1),9);
assert.equal((await run('9','x','2','pegs')).at(-1),'jam');
assert.equal((await run('23','x','101','nought')).at(-1),2553);
assert.equal((await run('473','x','23','apart')).at(-1),0);
console.log(id,'trials with the page worker passed');
