import {head,program as decisionRows,subtract,display,reverse} from 'subtract'
import {barrel,execute,rowsFor} from 'barrel'
import {members} from 'members'
import * as T from 'three'
import {RoomEnvironment} from 'room'
import {addition,train} from 'transfer'
import {run} from 'contact'
import {read,pitch,unit,rad,C,W,E,F,pad,shelf,tip,polar} from 'machine'
const $=id=>document.getElementById(id),tau=2*Math.PI
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,5000)
camera.up.set(0,0,1)
let renderer
try {
  renderer=new T.WebGLRenderer({canvas:$('model'),alpha:true,antialias:true})
} catch(e) { $('error').textContent='This view needs WebGL 2. Enable graphics acceleration to see the mechanism.';throw e }
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=.92
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
let sun
const env=new T.PMREMGenerator(renderer)
scene.environment=env.fromScene(new RoomEnvironment(),.04).texture
scene.environmentIntensity=.50
env.dispose()
for(const [x,y,z,c,p] of [[-2,-5,6,0xffefd7,2.1],[2,2,4,0xd4f4ff,1.45],[3,-3,-1,0xaccde1,.7]]) {
  const l=new T.DirectionalLight(c,p)
  l.position.set(x,y,z);scene.add(l)
  if(!sun){
    sun=l;l.castShadow=true;scene.add(l.target)
    l.shadow.mapSize.set(1024,1024)
    Object.assign(l.shadow.camera,{left:-320,right:320,top:320,bottom:-320,near:1,far:1800})
    l.shadow.camera.updateProjectionMatrix()
    l.shadow.normalBias=.24;l.shadow.bias=-.00015
  }
}
const material=(color,metalness=.76,roughness=.29)=>new T.MeshStandardMaterial({color,metalness,roughness})
const brass=material(0xc38838),pale=material(0xf4cc78),dark=material(0x443020),
      iron=material(0x415157,.8,.33),steel=material(0x99a9b0,.81,.39),lacquer=material(0x197e7e,.5),
      red=material(0xe14b24,.38),deep=material(0x182628,.64),blue=material(0x77c8bb,.42)
const geometry=new Map()
function reuse(key,make){if(!geometry.has(key))geometry.set(key,make());return geometry.get(key)}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function mesh(g,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m
}
function band(backwards=false){
  const c=document.createElement('canvas');c.width=2048;c.height=100
  const p=c.getContext('2d')
  p.fillStyle='#ffedbd';p.fillRect(0,0,c.width,c.height)
  p.textAlign='center';p.textBaseline='middle';p.font='bold 86px Georgia'
  for(let i=0;i<10;i++){
    const x=(i+.5)*c.width/10
    p.fillStyle='#281d16';p.fillText(backwards?reverse[(10-i)%10]:(10-i)%10,x,52)
    p.fillRect(x+102,28,3,44)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.MeshStandardMaterial({map,metalness:.1,roughness:.45})
}
const numbers=band(),descending=band(true),bands=[]
const fixture=addition(99999,1),poses=[],assembly=group(scene),rack=group(scene),covers=group(assembly),trainCovers=group(rack),parts={}
const offset=fixture.size*pitch,height=offset
const palette={iron,steel,red,blue,brass,pale,dark,lacquer,numbers}
function bodyGeometry(r,bore,h){
  return reuse('ring'+[r,bore,h],()=>{
    const shape=new T.Shape()
    shape.absarc(0,0,r,0,tau,false)
    const hole=new T.Path()
    hole.absarc(0,0,bore,0,tau,true);shape.holes.push(hole)
    return new T.ExtrudeGeometry(shape,{depth:h,curveSegments:r>30?56:20,bevelEnabled:false})
  })
}
function drawMember(s,parent){
  const g=group(parent,s.x,s.y,s.z),m=palette[s.paint]
  if(s.box){
    const sh=new T.Shape(),[x,y,xx,yy]=s.box
    sh.moveTo(x,y);sh.lineTo(xx,y);sh.lineTo(xx,yy);sh.lineTo(x,yy);sh.closePath()
    for(const [a,b,r] of s.holes){
      const hole=new T.Path();hole.absarc(a,b,r,0,tau,true);sh.holes.push(hole)
    }
    mesh(g,new T.ExtrudeGeometry(sh,{depth:s.h,bevelEnabled:false}),m)
  }else if(s.paint==='numbers'){
    const [,,r,bore]=s.pins[0]
    const geo=reuse('drum',()=>{
      const geom=bodyGeometry(r,bore,s.h).clone()
      const {position:p,uv,normal}=geom.attributes
      for(let i=0;i<p.count;i++){
        const a=Math.atan2(p.getX(i),-p.getY(i))
        uv.setXY(i,Math.abs(normal.getZ(i))>.5?.02:((a/tau+1.05)%1),p.getZ(i)/s.h)
      }
      // Unwrap triangles that span the seam in the ivory strip.
      for(let i=0;i<p.count;i+=3){
        if(Math.max(uv.getX(i),uv.getX(i+1),uv.getX(i+2))-Math.min(uv.getX(i),uv.getX(i+1),uv.getX(i+2))>.5)
          for(let j=i;j<i+3;j++)if(uv.getX(j)<.5)uv.setX(j,uv.getX(j)+1)
      }
      return geom
    })
    numbers.map.wrapS=descending.map.wrapS=T.RepeatWrapping
    const drumBand=mesh(g,geo,m)
    if(s.spin!=='F5')bands.push(drumBand)
  }else{
    const kinds=new Map()
    for(const [d,a,r,hole] of s.pins){
      const geo=hole?bodyGeometry(r,hole,s.h):reuse('disc'+[r,s.h],()=>
        new T.CylinderGeometry(r,r,s.h,r>4?48:12).rotateX(Math.PI/2).translate(0,0,s.h/2))
      if(!kinds.has(geo))kinds.set(geo,[])
      kinds.get(geo).push(polar(d,a))
    }
    for(const [geo,locations] of kinds){
      if(locations.length===1)mesh(g,geo,m,...locations[0])
      else {
        const batch=new T.InstancedMesh(geo,m,locations.length)
        locations.forEach(([x,y],i)=>batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,0)))
        g.add(batch)
      }
    }
  }
  return g
}
for(const s of members(fixture)){
  const parent=s.bank==='train'?(s.cover?trainCovers:rack):(s.cover?covers:assembly)
  const g=parts[s.id]=drawMember(s,parent)
  poses.push({g,z:s.z,spin:s.spin,slide:s.slide})
}
const signHead=group(assembly)
for(const s of head(5).shapes){
  const g=parts[s.id]=drawMember(s,signHead)
  poses.push({g,z:s.z,spin:s.spin,slide:s.slide})
}
scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
const drum=group(scene),barrelPoses=[]
function setDrum(rows){
  for(const g of drum.children)g.traverse(m=>{if(m.isInstancedMesh)m.dispose()})
  drum.clear();barrelPoses.length=0
  for(const s of barrel(rows).shapes){
    const g=drawMember(s,drum)
    g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
    barrelPoses.push({g,z:s.z,spin:s.spin,slide:s.slide})
  }
}
let view='whole',yaw,tilt,zoom,plate=true
let state=fixture.q,broken=false
function home(){
  yaw=view==='gears'?(multiply||borrow?.56:.09):view==='detail'?(borrow?-.48:.4):-.32
  tilt=view==='gears'?(multiply||borrow?.41:1.20):view==='detail'?(borrow?.21:.145):.235
  zoom=1
}
let multiply=false,borrow=false
home()
function draw(){
  const el=$('drawing'),w=el.clientWidth,h=el.clientHeight
  const gears=view==='gears',detail=view==='detail',aspect=w/h
  const barrelView=gears&&(multiply||borrow),close=detail&&borrow
  const size=close?Math.max(100,136/aspect)/zoom:barrelView?Math.max(207,252/aspect)/zoom:Math.max(gears?585:detail?210:496,(gears?510:detail?235:320)/aspect)/zoom
  if(renderer.domElement.width!==Math.floor(w*renderer.getPixelRatio()) || renderer.domElement.height!==Math.floor(h*renderer.getPixelRatio())) renderer.setSize(w,h,false)
  camera.top=size/2;camera.bottom=-size/2;camera.left=-size*aspect/2;camera.right=size*aspect/2
  camera.updateProjectionMatrix()
  const at=new T.Vector3(...(close?[0,-9,5*pitch+43]:barrelView?[23,0,45]:gears?[95,-30,offset+172]:detail?[58,-10,pitch*2+37]:[39,-24,height/2-3]))
  camera.position.set(1200*Math.sin(yaw)*Math.cos(tilt),-1200*Math.cos(yaw)*Math.cos(tilt),1200*Math.sin(tilt)).add(at)
  camera.lookAt(at)
  assembly.visible=!gears;drum.visible=barrelView;rack.visible=gears&&!barrelView;covers.visible=plate;trainCovers.visible=plate
  signHead.visible=borrow
  parts['odd studs'].visible=!broken
  parts.slug2.visible=!broken||borrow
  for(const band of bands)band.material=borrow?descending:numbers
  for(const {g,spin,slide,z} of barrelView?barrelPoses:poses){g.rotation.z=state[spin]??0;g.position.z=z+(state[slide]??0)}
  sun.target.position.copy(at)
  sun.position.copy(at).add(new T.Vector3(-260,-600,810))
  renderer.render(scene,camera)
  const svg=$('notes')
  svg.replaceChildren()
  function label(msg,xyz,side,dy=0){
    const p=new T.Vector3(...xyz).project(camera)
    const x=(1+p.x)*w/2,y=(1-p.y)*h/2
    if(x<0||x>w||y<0||y>h)return
    const right=side>0,end=right?w*.936:w*.064
    if((end-x)*side<msg.length*7+27||y+dy<22||y+dy>h-46)return
    const elbow=end-side*(msg.length*7+12)
    svg.insertAdjacentHTML('beforeend',`<path d="M${x},${y} L${elbow},${y+dy} H${end}" fill="none" stroke="#d7bb85" stroke-opacity=".62"/><circle cx="${x}" cy="${y}" r="3" fill="#fed28a"/><text x="${end}" y="${y+dy-8}" fill="#f3d9aa" font-size="12" font-family="Segoe UI,sans-serif" letter-spacing="1" text-anchor="${right?'end':'start'}">${msg}</text>`)
  }
  if(barrelView){
    label('Shift clutch',[110,0,72+state.shiftLift],1,-32)
    label('Add lever',[85,0,13+state.rise],1,32)
    label('Studded barrel',[-35,-32,45],-1,-35)
  }else if(close){
    const top=5*pitch
    label('Index finger',[...polar(18,-Math.PI/2-2*Math.asin(2.5/18)+state.skip),top+69],-1,12)
    label('Reader',[...polar(18,-Math.PI/2-Math.PI/10+state.turn),top+57+state.lift],1,-8)
    label('Sign wheel',[0,-42,top+19],1,21)
  }else if(gears){
    label('Source A',[0,-85,offset+pitch*4+14],-1,-30)
    label('Twin gears S',[...train[2].origin,offset+pitch*4+25],1,30)
  }else{
    const slug=[...polar(60,unit+state.F2),pitch*2+(state.s2>4?42:36)+state.s2]
    label(broken?'Slug removed':'Loose slug',slug,1,-29)
    label('Figure wheel',[-39,-22,pitch*(detail?2:4)+20],-1,-26)
    label('Sector',[...C,pitch*(detail?2:1)+20+(detail?state.c2:state.c1)],1,36)
    if(!detail)label('Warning E',[...E,pitch*4+36+state.E],1,-32)
  }
}
