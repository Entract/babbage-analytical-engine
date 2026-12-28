// Machined solids in drawing coordinates. Plan (x,y) on the sheet is (x,z)
// in this right-handed scene. True vertical excursions are in world y.
import * as T from '../vendor/three.module.min.js';

export function light(renderer,scene){
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const w=256, h=128, pixels=new Uint8Array(w*h*4);
  // A pair of tall windows and dark mullions in a diffuse workshop.
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const u=i/w, v=j/h;
    const daylight=v>.34 && v<.83;
    const window=daylight && ((u>.035 && u<.12)||(u>.125 && u<.17)||
        (u>.51 && u<.57)||(u>.58 && u<.74)||(u>.89 && u<.94));
    const a=window?252:v>.83?204:v<.34?148:62;
    const off=4*(i+w*j);
    pixels.set([a,a+(window?0:-3),Math.min(255,a+(v<.35?-16:6)),255],off);
  }
  const env=new T.DataTexture(pixels,w,h);
  env.colorSpace=T.SRGBColorSpace;
  env.mapping=T.EquirectangularReflectionMapping;
  env.needsUpdate=true;
  scene.environment=env;
  scene.environmentIntensity=1.25;
  const key=new T.DirectionalLight(0xfff0d1,2.1);
  key.position.set(-210,370,230);
  key.castShadow=true;
  const f=350;
  Object.assign(key.shadow.camera,{left:-f,right:f,top:f,bottom:-f,near:1,far:1150});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias=.22;
  key.shadow.bias=-.0002;
  key.shadow.mapSize.set(1024,1024);
  scene.add(key);
  scene.add(new T.HemisphereLight(0xfffcf6,0xcac1ab,1.25));
  const fill=new T.DirectionalLight(0xe3f2ff,1.8);
  fill.position.set(1,.7,-.7);
  scene.add(fill);
}

export function fittings(){
  const finish=(colour,metalness=.7,roughness=.32)=>new T.MeshStandardMaterial({color:colour,metalness,roughness});
  const brass=finish(0xd19a48,.74,.29), bright=finish(0xf6c86c,.72,.24);
  const brown=finish(0x865226,.67,.34), steel=finish(0xb7c1c3,.84,.29);
  const iron=finish(0x3e5364,.72,.31), black=finish(0x1d2a35,.62,.34), red=finish(0x99351f,.37,.45);
  const cache=new Map();
  function geometry(id,make){
    if(!cache.has(id)) cache.set(id,make());
    return cache.get(id);
  }
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function solid(parent,geom,material,x,y,z){
    const s=new T.Mesh(geom,material);
    s.position.set(x,y,z);
    s.receiveShadow=true;
    s.castShadow=true;
    parent.add(s);
    return s;
  }
  function box(parent,x,y,z,w,h,d,m){
    const s=solid(parent,geometry('box',()=>new T.BoxGeometry()),m,x,y,z);
    s.scale.set(w,h,d);
    return s;
  }
  function barrel(parent,x,y,z,r,h,m,bevel=.42,segments=40,bore=0){
    const t=Math.min(h*.29,bevel,(r-bore)*.32);
    const tag=['r',r,h,t,segments,bore].join('/');
    const geo=geometry(tag,()=>{
      const profile=[[bore,0],[r-t,0],[r,t],[r,h-t],[r-t,h],[bore,h]];
      if(bore)profile.push([bore,0]);
      const lathe=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments);
      return lathe;
    });
    return solid(parent,geo,m,x,y,z);
  }
  function screw(parent,x,y,z,r=3,tilt=.3){
    barrel(parent,x,y,z,r,1.6,steel,.6,24);
    box(parent,x,y+1.6,z,1.62*r,.14,.57,black).rotation.y=tilt;
  }
  function strap(parent,a,c,y,width,height,m,cutA=0,cutB=0){
    const x=c[0]-a[0],z=c[1]-a[1],length=Math.hypot(x,z);
    const ratio=.5+(cutA-cutB)/(2*length);
    const part=box(parent,a[0]+x*ratio,y,a[1]+z*ratio,length-cutA-cutB,height,width,m);
    part.rotation.y=-Math.atan2(z,x);
    return part;
  }
  function angular(parent,profile,depth,m){
    const shape=new T.Shape();
    for(let i=0;i<profile.length;i++)shape[i?'lineTo':'moveTo'](...profile[i]);
    shape.closePath();
    const id=JSON.stringify(['plank',profile,depth]);
    return solid(parent,geometry(id,()=>new T.ExtrudeGeometry(shape,
      {depth,bevelEnabled:false,steps:1})),m,0,0,-depth/2);
  }
  function rim(disk){
    // Use every point in the contact calculation. Join the closed outline
    // to the turned inner ring without triangulating the holes in a wheel.
    return geometry(disk,()=>{
      const v=[],idx=[];
      const n=disk.points.length;
      for(let i=0;i<n;++i){
        const [x,z]=disk.points[i], r=Math.hypot(x,z);
        const vx=57*x/r,vz=57*z/r;
        v.push(x,4,z, vx,4,vz, x,-4,z, vx,-4,vz, x,4,z, x,-4,z);
        const a=i*6, b=(i+1)%n*6;
        idx.push(a,b,a+1, b,b+1,a+1, a+2,a+3,b+2, b+2,a+3,b+3,
                 a+4,a+5,b+4, b+4,a+5,b+5);
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    });
  }
  const numbers=new Map();
  function face(pitch){
    if(numbers.has(pitch))return numbers.get(pitch);
    // Geometry can also be measured without a canvas in the offline test.
    if(typeof document==='undefined')return black;
    const c=document.createElement('canvas');
    c.width=c.height=1024;
    const p=c.getContext('2d');
    p.scale(8,8);
    p.translate(64,64);
    p.fillStyle='#352715';p.strokeStyle='#483725';
    const count=Math.round(2*Math.PI/pitch);
    p.font=count===40?'bold 6.45px Georgia, serif':'bold 8px Georgia, serif';
    p.textAlign='center';p.textBaseline='middle';
    for(let j=0;j<count;j++){
      p.lineWidth=j%5?.4:.85;
      p.beginPath();p.moveTo(0,-57);p.lineTo(0,j%5?-54.7:-53.65);p.stroke();
      p.fillText(String(j%10),0,-49.3);
      p.rotate(pitch);
    }
    const ink=new T.CanvasTexture(c);
    ink.colorSpace=T.SRGBColorSpace;
    ink.anisotropy=4;
    const m=new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
    numbers.set(pitch,m);
    return m;
  }
  function wheel(parent,mount,y){
    const g=group(parent,0,y,0);
    solid(g,rim(mount.disk),brass,0,0,0);
    barrel(g,0,-5,0,58.4,10,bright,.6,120,41.8);
    barrel(g,0,-5.7,0,43.5,11.4,brown,.5,120,41.7);
    barrel(g,0,-5.7,0,58.45,11.4,brass,.4,120,57.3);
    const digits=solid(g,geometry('marks',()=>new T.PlaneGeometry(128,128)),face(mount.disk.pitch),0,5.08,0);
    digits.rotation.x=-Math.PI/2;
    digits.castShadow=false; digits.receiveShadow=false;
    barrel(g,0,-7,0,19,14,brass,.75,72,10.15);
    barrel(g,0,7,0,14.2,1.5,steel,.4,48,10.15);
    for(let j=0;j<6;j++){
      const l=group(g);
      l.rotation.y=j*Math.PI/3;
      box(l,0,0,30,9,6.6,26,brass);
      box(l,0,3.8,30,3,1.1,24,bright);
      if(j%2===0)screw(l,0,7,16.3,1.85,j);
    }
    return g;
  }
  function rocker(parent,mount,arm,y,r){
    const b=mount.disk.b, middle=arm.web.indexOf(arm.pivot);
    const [x,z]=b.pivot;
    const g=group(parent,x,y,z);
    const path=arm.web.map(p=>[p[0]-x,p[1]-z]);
    const [rx,rz]=path[0], [ex,ez]=path.at(-1);
    const last=path.length-1;
    for(let j=0;j<last;j++){
      strap(g,path[j],path[j+1],0,5,4.6,iron,j===middle?9:0,
            j+1===last?r-1:j+1===middle?9:0);
      if(j!==middle)barrel(g,path[j][0],-2.3,path[j][1],2.5,4.6,iron,.25,18);
    }
    barrel(g,0,-4,0,11.1,8,iron,.55,56,6.7);
    barrel(g,0,4,0,10,1.5,brass,.3,48,6.7);
    barrel(g,ex,-7,ez,r,14,iron,.45,48,6.56).name='sleeve';
    barrel(g,ex,7,ez,r,1,brass,.3,48,6.56);
    barrel(g,rx,-17,rz,mount.disk.radius,8,steel,.12,32).name='roller';
    barrel(g,rx,-9,rz,1,12,bright,.18,24);
    screw(g,rx,2.3,rz,1.85,.85);
    return {g,angle:arm.angle,initial:arm.position};
  }
  function dispose(){
    for(const g of cache.values())g.dispose();
    for(const m of numbers.values()){m.map.dispose();m.dispose();}
    for(const m of [brass,bright,brown,steel,iron,black,red])m.dispose();
    cache.clear();numbers.clear();
  }
  return {brass,bright,brown,steel,iron,black,red,barrel,screw,strap,box,angular,group,solid,wheel,rocker,dispose};
}
