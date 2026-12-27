// Simplify the welded skin, then split corners at the hard edges.
// All three sets of indices address the same vertices and lighting.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const {MeshoptSimplifier:Q}=createRequire(import.meta.url)('meshoptimizer');
await Q.ready;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=v=>{const len=Math.hypot(...v)||1;return v.map(x=>x/len);};
// A 0.0075 inch lighting roll down exposed, straight-sided rims. Keep
// every outline and z limit. Only complete closed bands are changed,
// so an adjacent face can never acquire an unmatched split edge.
function soften(p,idx,kind){
  const adj=new Map(), caps=new Map(), quads=[],skip=new Set(),cap=new Map();
  const close=(a,b)=>Math.abs(a-b)<1e-7;
  const edge=(a,b)=>a<b?a*65536+b:b*65536+a;
  const v=(a,b)=>close(p[a][0],p[b][0])&&close(p[a][1],p[b][1]);
  const h=(a,b)=>close(p[a][2],p[b][2]);
  for(let i=0;i<idx.length;i+=3){
    const t=idx.subarray(i,i+3);
    for(let k=0;k<3;k++){
      const a=t[k],b=t[(k+1)%3],c=t[(k+2)%3];
      if(h(a,b)&&h(a,c)){
        const [x,y]=p[a], [u,w]=p[b], [s,r]=p[c];
        caps.set(edge(a,b),Math.sign((u-x)*(r-y)-(s-x)*(w-y)));
      }else if(v(a,b)&&h(b,c)||v(b,c)&&h(a,b)){
        const key=edge(a,c);
        if(!adj.has(key)){adj.set(key,{a,b,c,i});continue;}
        const q=adj.get(key);
        if(q.a!==c||q.c!==a||Math.abs(p[a][2]-p[c][2])<.055)continue;
        const d=q.b;
        if(!v(a,d)&&!v(c,d))continue;
        let ring=v(a,b)?[b,c,d,a]:[a,b,c,d];
        if(p[ring[0]][2]>p[ring[2]][2])ring=ring.slice(2).concat(ring.slice(0,2));
        if(v(ring[0],ring[3])&&v(ring[1],ring[2]))quads.push({ring,i,j:q.i});
      }
    }
  }
  for(const sign of [-1,1]){
    const map=new Map();
    for(const q of quads){
      const [a,b,c,d]=q.ring, l=sign>0?d:a,r=sign>0?c:b;
      if(caps.get(edge(l,r))===sign)map.set(l,r);
    }
    const seen=new Set();
    for(const start of map.keys()){
      if(seen.has(start))continue;
      const loop=[];
      let a=start;
      while(map.has(a)&&!seen.has(a)){seen.add(a);loop.push(a);a=map.get(a);}
      if(a===start&&loop.length>=3){
        const area=loop.reduce((sum,id)=>sum+p[id][0]*p[map.get(id)][1]-p[id][1]*p[map.get(id)][0],0);
        // The opposite end of the repeated broad wheels runs under
        // a neighbour. Keep the roll on exposed upper lips, omitting
        // buried arms and the cropped ends of the long shafts.
        if(kind.startsWith('inner')||kind.endsWith('shaft')||kind.includes('shaft '))continue;
        if(['S','L','cap'].includes(kind)&&(sign<0||loop.length<100))continue;
        if(area>.5)for(const id of loop)cap.set(id,[0,0,sign]);
      }
    }
  }
  const rings=new Map(),tri=[];
  function inset(j){
    if(!rings.has(j)){
      const [x,y,z]=p[j];rings.set(j,p.length);p.push([x,y,z-cap.get(j)[2]*.0075]);
    }
    return rings.get(j);
  }
  function band(a,b,c,d){tri.push(a,b,c,c,d,a);}
  for(const {ring:[a,b,c,d],i,j} of quads){
    if(!cap.has(a)&&!cap.has(d))continue;
    if(cap.has(a)!==cap.has(b)||cap.has(c)!==cap.has(d))throw Error('Open rim');
    if(cap.has(a))band(a,b,inset(b),inset(a));
    if(cap.has(d))band(inset(d),inset(c),c,d);
    band(...[a,b,c,d].map(h=>cap.has(h)?inset(h):h));
    skip.add(i);skip.add(j);
  }
  for(let i=0;i<idx.length;i+=3)if(!skip.has(i))tri.push(idx[i],idx[i+1],idx[i+2]);
  return {tri,cap};
}
// Flip a diagonal only inside a flat horizontal patch, never across a
// drawn boundary. Long fans between a dark bore and an open tooth
// otherwise produce dark spikes when the vertex lighting interpolates.
function evenCaps(p,idx){
  const adj=new Map(),edges=[];
  const orient=(a,b,c)=>(p[b][0]-p[a][0])*(p[c][1]-p[a][1])-(p[b][1]-p[a][1])*(p[c][0]-p[a][0]);
  const cot=(a,b,c)=>((p[a][0]-p[c][0])*(p[b][0]-p[c][0])+(p[a][1]-p[c][1])*(p[b][1]-p[c][1]))/
    Math.abs(orient(a,b,c));
  const key=(a,b)=>a*65536+b;
  function add(i){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      if(adj.has(key(v,u)))edges.push([u,v]);
      adj.set(key(u,v),i);
    }
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    if(Math.abs(p[a][2]-p[b][2])+Math.abs(p[a][2]-p[c][2])<1e-10)add(i);
  }
  const other=(i,a,b)=>idx[i]+idx[i+1]+idx[i+2]-a-b;
  while(edges.length){
    const [a,b]=edges.pop();
    const i=adj.get(key(a,b)),j=adj.get(key(b,a));
    if(i==null||j==null)continue;
    const c=other(i,a,b),d=other(j,b,a);
    if(!(cot(a,b,c)+cot(a,b,d)<-1e-5))continue;
    if(orient(c,d,b)*orient(a,b,c)<=0||orient(d,c,a)*orient(b,a,d)<=0)continue;
    adj.delete(key(a,b));adj.delete(key(b,a));
    idx.set([c,d,b],i);idx.set([d,c,a],j);
    add(i);add(j);
  }
}

// Sample the light along tall faces. If two triangles make a complete
// rectangle, discard their old diagonal. Otherwise zip the two boundary
// chains, sharing the points even where a long wall ends at a shoulder.
function courses(p,surface,locks){
  const tri=surface.tri, add=[], paired=new Set(), diag=new Map(), samples=new Map(), light=[];
  const dz=(a,b)=>p[b][2]-p[a][2];
  const key=(a,b)=>Math.min(a,b)*65536+Math.max(a,b);
  function edge(a,b){
    const length=Math.abs(dz(a,b));
    if(length<.575)return [a,b];
    const k=key(a,b);
    if(!samples.has(k)){
      const n=Math.max(2,Math.round(length/.43)),s=[a];
      for(let j=1;j<n;j++){
        const f=j/n;
        s.push(p.length);
        light[p.length]=Math.sin(f*Math.PI);
        p.push(p[a].map((x,i)=>x+(p[b][i]-x)*f));
      }
      s.push(b);
      samples.set(k,s);
    }
    const ids=samples.get(k);
    return ids[0]===a?ids:ids.slice().reverse();
  }
  const plumb=(a,b)=>Math.hypot(p[a][0]-p[b][0],p[a][1]-p[b][1])<1e-8;
  const level=(a,b)=>Math.abs(dz(a,b))<1e-8;
  for(let i=0;i<tri.length;i+=3){
    for(let j=0;j<3;j++){
      const a=tri[i+j],b=tri[i+(j+1)%3],c=tri[i+(j+2)%3];
      if(Math.abs(dz(a,c))<.575||!level(a,b)&&!level(b,c))continue;
      if(!plumb(a,b)&&!plumb(b,c))continue;
      const k=key(a,c),neighbor=diag.get(k);
      if(!neighbor){diag.set(k,[i,b]);continue;}
      const [m,d]=neighbor;
      if(paired.has(m)||paired.has(i))continue;
      const [l,r,u,v]=level(a,b)?[a,b,c,d]:[b,c,d,a];
      if(!plumb(l,v)||!plumb(r,u)||!level(u,v))continue;
      const x=edge(l,v),y=edge(r,u);
      if(x.length!==y.length)continue;
      for(let h=1;h<x.length;h++)
        add.push(x[h-1],y[h-1],y[h],y[h],x[h],x[h-1]);
      paired.add(i);paired.add(m);break;
    }
  }
  for(let i=0;i<tri.length;i+=3){
    if(paired.has(i))continue;
    const ids=tri.slice(i,i+3);
    const [a,b,c]=ids.slice().sort((x,y)=>-dz(x,y));
    if(dz(a,c)<.575){add.push(...ids);continue;}
    const x=edge(a,c), y=edge(a,b).slice(0,-1).concat(edge(b,c));
    const forward=ids[(ids.indexOf(a)+1)%3]===b;
    function put(l,r,u){
      if(l===r||l===u||r===u)return;
      if(forward)add.push(l,r,u);else add.push(l,u,r);
    }
    let j=0,k=0;
    while(j+1<x.length||k+1<y.length){
      if(k+1===y.length||j+1<x.length&&dz(x[j+1],y[k+1])>0)put(x[j],y[k],x[++j]);
      else put(x[j],y[k],y[++k]);
    }
  }
  const attributes=Float32Array.from(p,(_,i)=>light[i]||0);
  const pos=Float32Array.from(p.flat()),fine=Uint32Array.from(add);
  // Give a middle sample a cost when simplifying the distant views.
  const locked=locks.size?Uint8Array.from(p,(_,i)=>Number(locks.has(i))):null;
  const slim=(error,weight)=>Q.simplifyWithAttributes(fine,pos,3,attributes,1,[weight],locked,0,error,['ErrorAbsolute'])[0];
  return {fine,mid:slim(.015,.028),far:slim(locks.size ? .025 : .055,.055)};
}

// Sample only the interior of a planar triangle. Leave an allowance
// at its edges well above one position quantum. The old perimeter,
// including every edge shared with another face, stays exactly put.
function plates(p,t,rings){
  const first=p.length;
  for(const [z,sign,points] of rings){
    const faces=[];
    const area=([x,y],[u,v],[s,r])=>sign*((u-x)*(r-y)-(v-y)*(s-x));
    for(let i=0;i<t.length;i++){
      const [a,b,c]=t[i];
      if(Math.abs(p[a][2]-z)+Math.abs(p[b][2]-z)+Math.abs(p[c][2]-z)<1e-7
        &&area(p[a],p[b],p[c])>0)faces.push(i);
    }
    function inside(a,b,q){
      return area(a,b,q)>.0005*Math.hypot(a[0]-b[0],a[1]-b[1]);
    }
    for(const [x,y] of points){
      for(const i of faces){
        const [a,b,c]=t[i],q=[x,y,p[a][2]];
        if(!inside(p[a],p[b],q)||!inside(p[b],p[c],q)||!inside(p[c],p[a],q))continue;
        const id=p.push(q)-1;
        t[i]=[a,b,id];
        faces.push(t.length,t.length+1);
        t.push([b,c,id],[c,a,id]);
        break;
      }
    }
  }
  return new Set(p.slice(first).map((_,i)=>i+first));
}

function detail(kind,{p,t,rings,contacts}){
  const locks=plates(p,t,rings);
  for(const id of contacts)locks.add(id);
  // The finest mesh already fits the working sections. Generic error
  // simplification is reserved for the two more distant views.
  const fine=Uint32Array.from(t.flat());
  evenCaps(p,fine);
  const surface=soften(p,fine,kind);
  const split=courses(p,surface,locks);
  const indices=[],sums=[],groups=p.map(()=>[]);
  function map(idx,first){
    const out=[];
    for(let i=0;i<idx.length;i+=3){
      const ids=[idx[i],idx[i+1],idx[i+2]];
      const [a,b,c]=ids.map(j=>p[j]);
      const [x,y,z]=b.map((v,k)=>v-a[k]),[l,m,n]=c.map((v,k)=>v-a[k]);
      const dir=norm([y*n-z*m,z*l-x*n,x*m-y*l]);
      const e=[Math.hypot(x,y,z),Math.hypot(x-l,y-m,z-n),Math.hypot(l,m,n)];
      for(let k=0;k<3;k++){
        const j=ids[k], normal=first&&surface.cap.has(j)&&Math.abs(dir[2])<1e-6?surface.cap.get(j):dir;
        let best=first?Math.cos(32*Math.PI/180):-2, corner;
        for(const h of groups[j]){
          const d=dot(sums[h].normal,normal);
          if(d>best){best=d;corner=h;}
        }
        if(first){
          if(corner==null){
            corner=sums.length;
            indices.push(j);
            sums.push({v:[0,0,0],normal});
            groups[j].push(corner);
          }
          const q=sums[corner],u=e[k],v=e[(k+2)%3],w=e[(k+1)%3];
          const angle=Math.acos(Math.min(1,Math.max(-1,(u*u+v*v-w*w)/(2*u*v||1))));
          for(let d=0;d<3;d++)q.v[d]+=normal[d]*angle;
          if(dot(q.v,q.v)>1e-14)q.normal=norm(q.v);
        }
        if(corner==null)throw Error('LOD vertex missing');
        out.push(corner);
      }
    }
    return out;
  }
  const lod=[map(split.fine,true),map(split.mid,false),map(split.far,false)];
  return {p:indices.map(i=>p[i]),n:sums.map(q=>q.normal),lod};
}
const input=JSON.parse(readFileSync(0,'utf8'));
console.log(JSON.stringify(Object.fromEntries(Object.entries(input).map(([k,q])=>[k,detail(k,q)]))));
