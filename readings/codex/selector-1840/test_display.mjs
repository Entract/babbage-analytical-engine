// Measure the meshes used by the visitor, including the metal hidden by a
// guide. Run with Node >=22.15. No headless GL implementation is needed.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const root=process.argv[2]?resolve(process.argv[2]):resolve(here,'../../../site');
const local=resolve(root,'vendor/three.module.min.js');
const three=pathToFileURL(local).href;
const T=await import(three);
const page=file=>import(pathToFileURL(resolve(root,'js',file+'.js')));
const {fittings}=await page('lifter-metal');
const {interrupt,makeStation}=await page('divide-model');
const {lift,put,receiver,setup}=await page('lifters');
const {dimensions:D}=await page('lifter-data');
const metal=fittings(), b=D.links;
const point=()=>new T.Vector3();
const centre=o=>o.getWorldPosition(point());
const limits=o=>new T.Box3().setFromObject(o,true);
const close=(a,v,eps=1e-6)=>assert.ok(Math.abs(a-v)<eps,'expected '+v+', found '+a);
const v2=o=>[centre(o).x,centre(o).z];
const sep=(a,c)=>Math.hypot(a[0]-c[0],a[1]-c[1]);
const proj=(a,p,c)=>{
  const d=[c[0]-a[0],c[1]-a[1]];
  const u=Math.min(1,Math.max(0,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]**2+d[1]**2)));
  return sep(p,[a[0]+u*d[0],a[1]+u*d[1]]);
};
const find=(o,n)=>{const a=o.getObjectByName(n);assert.ok(a,n);return a;};
const cyl=o=>{
  const p=o.geometry.getAttribute('position');
  let r=0,inner=Infinity,low=Infinity,high=-Infinity;
  for(let i=0;i<p.count;i++){
    const radial=Math.hypot(p.getX(i),p.getZ(i)), y=p.getY(i);
    r=Math.max(radial,r);inner=Math.min(inner,radial);
    low=Math.min(low,y);high=Math.max(high,y);
  }
  return {r,inner,low,high};
};
const ball=(g,y)=>g.children.find(o=>o.geometry?.type==='LatheGeometry'&&Math.abs(o.position.y-y)<1e-7);

// Measure the actual shoe outline, stem lengths, collar travel, pin
// fit, contact height and exit of w. Do this before, during and after
// the ramp. The shot supplies the applied lift, never an output target.
const cut=interrupt(new T.Scene(),metal), g=cut.root;
const stem=find(g,'recipient'), donor=find(g,'donor'), pin=find(g,'pin');
const w=find(g,'w'), lever=find(g,'bell-crank'), shoe=find(g,'shoe');
const load=find(g,'plunger'), pinTip=pin.children.at(-1), round=cyl(pinTip);
const fore=cyl(w.children[0]), stub=cyl(stem.children[0]), back=ball(lever,20);
const stroke=cyl(back);
const contour=shoe.children[0].children[0];
const cheeks=shoe.children.filter(o=>o.isMesh&&o.position.y===25);
assert.equal(cheeks.length,2);
const bushes=g.children.filter(o=>o.isMesh&&o.position.y===-61);
assert.equal(bushes.length,2);
g.updateMatrixWorld(true);
const seat=limits(bushes[0]), bearing=limits(bushes[1]);
const range=limits(cheeks[0]), flank=limits(contour), cap=limits(pinTip);
assert.ok(flank.min.z<cap.min.z && flank.max.z>cap.max.z);
assert.ok(centre(back).y<range.max.y && centre(back).y+stroke.high>range.min.y);
assert.ok(cyl(bushes[0]).inner>stub.r);
close(b.wire,fore.r);close(b.wire,stub.r);close(b.pin,round.r);
const backRadius=stroke.r;
let free=Infinity,strokeCheck=0,crankArc=0,travel=0,edge=Infinity,rest=0;
const fixed=contour.geometry.parameters.shapes.getPoints();
const path=fixed.slice(0,4);
for(const [high,low,absent] of [[4,4,false],[4.5,4,false],[4,4.5,false],[4,99,false],[4,4,true],[99,4,false]]){
  for(let i=0;i<=300;i++){
    const donorLift=Math.max(0,i/10-high), recipientLift=Math.max(0,i/10-low);
    const sender={plate:donorLift,damaged:{pin:absent}};
    const r={plate:recipientLift,...receiver(recipientLift,absent?0:donorLift)};
    cut.update({sender,recipient:r});
    g.updateMatrixWorld(true);
    assert.ok(!r.collision);
    assert.equal(pin.visible,!absent);
    for(const [part,support] of [[stem,bearing],[donor,seat]]){
      const xy=centre(part);
      assert.ok(xy.y+part.children[0].position.y<support.min.y);
      assert.ok(xy.y+part.children[1].position.y>support.max.y);
    }
    const p=centre(back), [A,B]=cheeks.map(limits);
    close(A.max.x,p.x-backRadius);close(B.min.x,p.x+backRadius);
    free=Math.min(free,p.z-backRadius-A.min.z,A.max.z-p.z-backRadius);
    crankArc=Math.max(crankArc,b.rear-p.z);
    const head=centre(w.children[0]), shift=Math.hypot(head.x,head.z);
    travel=Math.max(travel,shift);
    const stemGap=shift-stub.r-fore.r;
    close(stemGap,r.miss,2e-6);
    if(stemGap<0) assert.ok(head.y>=recipientLift-1e-8);
    if(r.w>0) close(head.y,recipientLift);
    const clearance=centre(load.children[0]).y-(centre(w.children[1]).y+4);
    assert.ok(clearance>=-1e-9);
    if(r.slide>0) close(clearance,0);
    if(!absent){
      const q=centre(pinTip),d=centre(contour);
      const points=path.map(v=>[v.x+d.x,v.y+d.y]);
      const distance=Math.min(...points.slice(1).map((v,j)=>proj(points[j],[q.x,q.y],v)));
      const gap=distance-round.r;
      if(r.rear>1e-9)close(gap,0,1e-6);
      if(!i)rest=gap;
      edge=Math.min(edge,gap);
    }
    strokeCheck++;
  }
}
assert.ok(free>3 && edge> -1e-6);
close(rest,b.slack);
console.log(strokeCheck+' break poses. Slot end clearance '+free.toFixed(3)+', radial slip '+crankArc.toFixed(3)+', full swing '+travel.toFixed(3)+'.');

// Measure the polygon in world coordinates after turning the shaft.
// Locate the nearest actual edge to the roller centre. Its contact must
// agree with the overlay, including a non-integral step and a reversal.
function rimGap(cam,roller,check){
  const ring=cam.children[0], attr=ring.geometry.attributes.position;
  const r=cyl(roller), p=v2(roller);
  const a=point(), axis=centre(roller);
  close(axis.y+(r.low+r.high)/2,centre(cam).y);
  let nearest=Infinity,match=Infinity,prev;
  for(let i=0;i<=attr.count;i+=6){
    a.fromBufferAttribute(attr,i%attr.count).applyMatrix4(ring.matrixWorld);
    const v=[a.x,a.z];
    if(prev){
      nearest=Math.min(nearest,proj(prev,p,v));
      match=Math.min(match,proj(prev,check,v));
    }
    prev=v;
  }
  close(nearest,r.r,.00002);close(match,0,.00002);
  return Math.abs(nearest-r.r);
}

let stops=0, contacts=0, tight=Infinity, worst=0,paths=new Set();
for(const layout of ['split','compact','twice']){
  const {table}=setup('04321',layout);
  for(const side of ['N','C'])for(const i of [0,4,5,8]){
    const mounts=table[i].filter(m=>m.key[0]===side);
    const pose=(h,l,z,fraction=1,damage={})=>({unit:lift(put(table,h,l),side,z,layout,damage).bank[i],
      side,layout,table:table[i],fraction});
    const group=makeStation(new T.Scene(),metal,pose(0,0,0),'stack');
    const root=group.root;
    const plate=find(root,'plate').children[0];
    const pins=['H','L'].map(k=>find(root,'finger-'+k));
    for(let n=0;n<100;n++){
      const sign=side==='N'?-1:1;
      const h=sign*Math.floor(n/10),l=sign*(n%10);
      for(const [turn,z] of [[.6621,0],[1,0],[1,3.8],[1,14],[1,30]]){
        const shot=pose(h*turn,l*turn,z,turn);
        group.update(shot);
        root.updateMatrixWorld(true);
        const {rods,arms,route}=shot.unit;
        const pad=limits(plate);
        close(pad.min.y,125+shot.unit.plate);
        const ledges={};
        for(const pin of pins){
          const id=side+pin.name.at(-1), foot=rods[id];
          close(sep(v2(pin),foot.xy),0);
          const hi=limits(pin).max.y;
          const isHigh=id[1]==='H';
          close(hi,(isHigh?-D.gaps.direct:-170-D.gaps.foot)+foot.z);
          ledges[id]=[hi,hi];
        }
        for(const {key} of mounts){
          const arm=find(root,'arm-'+key), cam=find(root,'cam-'+key);
          const sleeve=find(arm,'sleeve'), roll=find(arm,'roller');
          const rod=find(root,'wire-'+key), wire=rod.children[0];
          const stem=cyl(wire), bush=cyl(sleeve), p=centre(wire);
          close(sep(v2(sleeve),v2(wire)),0);
          close(sep(v2(roll),arms[key].roller),0);
          assert.ok(bush.inner>stem.r);
          const a=centre(sleeve).y;
          const top=p.y+stem.high;
          assert.ok(p.y<a && top-5>a+bush.high);
          const high=key[1]!=='U';
          ledges[key]=[p.y,top];
          if(z===0){
            worst=Math.max(worst,rimGap(cam,roll,arms[key].point));
            contacts++;
          }
          if(high){
            assert.ok(p.x>pad.min.x && p.x<pad.max.x && p.z>pad.min.z && p.z<pad.max.z);
            assert.ok(top<=pad.min.y+1e-8);
          }
          for(const [id,body] of Object.entries(rods)){
            if(id[0]!==side || key===id || !arms[id]) continue;
            const tier=id[1]!=='U';
            if(tier===high){
              const gap=sep(v2(wire),body.xy)-2*D.layouts[layout].sleeve;
              tight=Math.min(gap,tight);
              assert.ok(gap>=0);
            }
          }
        }
        if(route.length){
          close(ledges[route.at(-1)][1],pad.min.y);
          for(let j=1;j<route.length;++j){
            const r=route[j],q=route[j-1];
            close(ledges[r][0],ledges[q][1]);
          }
          paths.add(side+route[0][1]);
        }
        stops++;
      }
    }
    for(const foot of ['H','L']){
      group.update(pose(0,0,30,1,{k:i+1,foot}));
      assert.equal(find(root,'finger-'+foot).visible,false);
      assert.equal(find(root,'finger-'+(foot==='H'?'L':'H')).visible,true);
    }
  }
}
assert.deepEqual([...paths].sort(),['CH','CL','NH','NL']);
console.log(stops+' lifting poses, '+contacts+' roller and rim contacts on 3D meshes, error at most '+worst.toExponential(3)+'.');
console.log('All four paths, all three layouts, minimum same-side sleeve gap '+tight.toFixed(3)+'.');
metal.dispose();
