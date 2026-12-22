import * as T from './three.js'
export function build(s){
 const options=[0,1,2,3,4]
function group(parent){let a=new T.Group;parent.add(a);return a}
let root=group(s),cache={},ball=new T.SphereGeometry(1,24,16),small=new T.SphereGeometry(1,7,5);
function mesh(a,g,color,x=0,y=0,z=0){let m=new T.Mesh(g,cache[color]??=new T.MeshStandardMaterial({color,roughness:.48}));a.add(m);m.position.set(x,y,z);return m}
function dot(a,color,x,y,z,w,h=w,d=w){let m=mesh(a,w<.07?small:ball,color,x,y,z);m.scale.set(w,h,d);return m}
let {sin,cos,PI}=Math,seed=347
const R=()=>((seed=seed*16807%2147483647)/2147483647)
mesh(root,new T.LatheGeometry([[0,-1.67],[.63,-1.67],[.76,-1.63],[1,-1.49],[1.25,-1.25],[1.43,-.93],[1.51,-.61],[1.5,-.55],[1.41,-.55],[1.38,-.7],[0,-.8]].map(v=>new T.Vector2(...v)),96),0xc6db72);
function ring(rad,y,col){mesh(root,new T.TorusGeometry(rad,.045,12,96),col,0,y).rotation.x=PI/2}
ring(1.46,-.55,0xfff2ca);ring(.7,-1.63,0x88a440);
dot(root,0x561144,0,-.59,0,1.42,.28,1.42);
// Ribbed, folded sorbet following the original concentric swirls.
for(let i=0;i<18;i++){
 const g=new T.TorusGeometry(.07+i*.073,.103,12,92,5.92)
 const v=g.attributes.position
 for(let j=0;j<v.count;j++){
  const x=v.getX(j),y=v.getY(j),a=Math.atan2(y,x)
  const d=.035*sin(a*4+i*.45)+.017*cos(y*22+x*9)
  v.setXYZ(j,x+.032*sin(y*7),y+.027*sin(x*7),v.getZ(j)*1.22+d+.012*sin(x*43+y*32))
 }
 g.computeVertexNormals()
 let swirl=mesh(root,g,i%3?0x581138:0x65163e,0,-.32-i*i*.00063)
 swirl.rotation.order='YXZ';swirl.rotation.x=PI/2;swirl.rotation.y=i*.65
}
let gs=options.map(()=>group(root));
for(let j=0;j<5;j++){
 let a=group(gs[0]);a.position.set(-.7+.14*sin(j),.07*sin(j*2),j*.37-.75);a.rotation.set(.49,.15,j*.12-.23);
 mesh(a,new T.CylinderGeometry(.33,.32,.14,40),0xe9b759);
 mesh(a,new T.CylinderGeometry(.298,.3,.15,40),0xffeab0);
 for(let i=0;i<9;i++){let t=i*2*PI/9;dot(a,0x905524,.09*sin(t),.076,.09*cos(t),.012,.008,.024).rotation.y=t}
}
for(let j=0;j<4;j++){
 let a=group(gs[1]);a.position.set(.66+.17*cos(3*j),.1*sin(j*3),j*.45-.66);a.rotation.set(-.45+j*.18,.2,j%2?.55:-.5);
 let g=new T.SphereGeometry(1,70,48),v=g.attributes.position;
 for(let k=0;k<v.count;k++){let h=v.getY(k),f=.32*(1+.36*h);let t=Math.atan2(v.getX(k),v.getZ(k))
 const row=Math.round((h+.76)/.24),dy=h-(row*.24-.76)
 const dx=sin((t-row*.31)*5)*.20
 const pit=Math.exp(-dx*dx/.002-dy*dy/.004)
 f*=1-.065*pit+.024*sin(t*3+h*4)
 v.setXYZ(k,v.getX(k)*f,h*.43,v.getZ(k)*f)}g.computeVertexNormals();mesh(a,g,0xca091b);
 for(let i=0;i<7;i++){let h=i*.24-.76,f=.32*(1+.36*h)*Math.sqrt(1-h*h);for(let k=0;k<10;k++){let t=k*.628+i*.31;dot(a,0xe9bc61,f*.965*sin(t),h*.43,f*.965*cos(t),.011,.020,.009)}}
 for(let k=0;k<7;k++){let t=k*.898;const leaf=new T.PlaneGeometry(.146,.35,4,10),p=leaf.attributes.position
 for(let l=0;l<p.count;l++){
 const u=leaf.attributes.uv.getY(l),dx=p.getX(l)
 p.setXYZ(l,dx*sin(PI*u)**.8,.42+.055*sin(u*6+k*.5)-u*.146+.32*Math.abs(dx),u*.345)
 }
 leaf.computeVertexNormals();mesh(a,leaf,k%2?0x487625:0x618d32).rotation.y=t}
}
for(let i=0;i<3;i++)for(let j=0;j<[205,330,86][i];j++){
 let w=[.026+R()*.066,.011+R()*.03,.055+R()*.06][i];
 let x=(R()-.5)*.54,y=R()*.17,z=(R()-.5)*1.88;
 let m=i===2?mesh(gs[4],new T.DodecahedronGeometry(w,0),j%2?0xc67b35:0xe9ab60,x,y,z):dot(gs[i+2],i?0xfff5da:[0xb06027,0xf1b855,0x944425][j%3],x,y,z,w,w*.72,w*1.32);m.rotation.set(R(),R()*5,R())
 const p=m.geometry.attributes.position
 if(i===0){m.scale.y*=.46+R()*.49;m.scale.z*=.65+R()*.88;m.geometry=new T.DodecahedronGeometry(1,0);m.scale.x*=.78}
 if(i===2)for(let l=0;l<p.count;l++)p.setXYZ(l,p.getX(l)*1.35,p.getY(l)*.88,p.getZ(l))
}

 for(const parent of [root,...gs]){
  const batches=new Map()
  parent.updateMatrixWorld(true)
  for(const a of [...parent.children]){
   if(gs.includes(a))continue
   a.traverse(m=>{
    if(!m.isMesh)return
    const key=m.material.color.getHex()
    const type=[0xc6db72,0xfff2ca,0x88a440].includes(key)?0:parent===root?1:parent===gs[0]?2:parent===gs[1]?(key===0xca091b?3:4):5
    if(!batches.has(type))batches.set(type,[[],[],[],[]])
    let [vs,ns,cs,coords]=batches.get(type)
    const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
    const v=g.attributes.position
    for(let j=0;j<v.count;j++)coords.push(v.getX(j),v.getY(j),v.getZ(j))
    g.applyMatrix4(m.matrixWorld)
    vs.push(...v.array);ns.push(...g.attributes.normal.array)
    for(let j=0;j<v.count;j++)cs.push(...m.material.color.toArray())
    g.dispose()
   })
   parent.remove(a)
  }
  for(let [type,arr] of batches){
   const g=new T.BufferGeometry()
   ;['position','normal','color','localFood'].forEach((k,i)=>g.setAttribute(k,new T.Float32BufferAttribute(arr[i],3)))
   const obj=new T.Mesh(g,material(type))
   obj.castShadow=obj.receiveShadow=true
   parent.add(obj)
  }
 }
 return {root,gs}
}
function material(kind){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:kind===4?T.DoubleSide:T.FrontSide,roughness:[.34,.36,.56,.345,.56,.74][kind]})
 m.onBeforeCompile=s=>{
  s.uniforms.foodType={value:kind}
  s.vertexShader='attribute vec3 localFood; varying vec3 q;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nq=localFood;')
  s.fragmentShader=`uniform float foodType;
  varying vec3 q;
  float hash(vec3 a){a=fract(a*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float noise(vec3 p){
   vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
   vec3 a=vec3(1,0,0),b=a.yxz,c=a.zyx;
   return mix(mix(mix(hash(i),hash(i+a),u.x),mix(hash(i+b),hash(i+a+b),u.x),u.y),
    mix(mix(hash(i+c),hash(i+a+c),u.x),mix(hash(i+b+c),hash(i+1.),u.x),u.y),u.z);
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float g=noise(q*102.)-.5;
  float h=noise(q*19.)-.5;
  float pores=g+.55*h;
  if(foodType==0.){
    diffuseColor.rgb*=1.+.045*pores-.25*smoothstep(.32,.46,g);
  }else if(foodType==1.){
    diffuseColor.rgb*=1.+.71*pores;
    diffuseColor.rgb+=vec3(.045,.006,.014)*smoothstep(.23,.48,g);
  }else if(foodType==2.){
    float rad=length(q.xz);
    float fiber=sin(atan(q.x,q.z)*39.+h*6.);
    diffuseColor.rgb*=1.+.18*pores+.05*fiber;
    diffuseColor.rgb*=mix(vec3(.79,.56,.36),vec3(1.),smoothstep(.035,.19,rad+h*.06));
  }else if(foodType==3.){
    diffuseColor.rgb*=vec3(.93+h*.48,.61,.42);
    diffuseColor.rgb+=vec3(.11,.046,.008)*smoothstep(.19,.44,q.y+h*.05);
  }else diffuseColor.rgb*=1.+.61*pores;
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+.18*pores,.2,.9);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 dp=dFdx(-vViewPosition),dq=dFdy(-vViewPosition);
   vec3 a=cross(dq,normal),b=cross(normal,dp);
   float det=dot(dp,a);
   normal=normalize(normal-sign(det)*(a*dFdx(pores)+b*dFdy(pores))*(foodType==1.?.0038:foodType==0.?.00038:.0017)/max(abs(det),1e-8));
  `)
 }
 return m
}
export async function studio(c,film=false){
 const r=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:film})
 const s=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.1,40)
 const env=new T.DataTexture(new Uint16Array(await (await fetch('./studio.f16')).arrayBuffer()),256,128,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;s.environment=env;s.environmentIntensity=.45
 const {root,gs}=build(s)
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const key=new T.DirectionalLight(0xfff3e7,1.68);key.position.set(-4,6,4)
 key.castShadow=true;key.shadow.mapSize.set(768,768)
 Object.assign(key.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.1,far:17});key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00025;key.shadow.normalBias=.009
 const rim=new T.DirectionalLight(0xffe2ee,2.46);rim.position.set(3,3,-4)
 s.add(key,rim,new T.HemisphereLight(0xfff6f3,0xc698a9,.48))
 function size(w,h){r.setSize(w,h,false);cam.left=-2*w/h;cam.right=-cam.left}
 function draw(angle,tilt,scale,active,gaps,focus=-.6,twist=0){
  cam.position.set(0,focus+10*Math.sin(tilt),10*Math.cos(tilt));cam.lookAt(0,focus,0);cam.zoom=scale;cam.updateProjectionMatrix()
  root.rotation.y=angle
  const dry=active.filter(i=>i>1)
  gs.forEach((a,i)=>{
   const k=active.indexOf(i);a.visible=k>=0
   if(k<0)return
   const u=gaps[i],side=i===0?-.72:i===1?.68:0
   const spread=i<2?0:(dry.indexOf(i)-(dry.length-1)/2)*.47
   const top=active.length===1?1.33:(active.length>3?.74:.69)+(active.length>3?1.88:1.37)*k/(active.length-1)
   a.position.set(spread*(1-u)+u*(.54*Math.sin(k*2.4)-side*.67),-.221+top*u,0)
   a.rotation.y=u*(i%2?-.49:.35)+twist*u
   a.rotation.z=.08*u*Math.sin(k*2)
  })
  r.render(s,cam)
 }
 return {r,size,draw,light(t){s.environmentIntensity=.45-.16*t;key.intensity=1.68-.56*t;key.position.x=-4+7*t;rim.color.setRGB(1-.54*t,.76-.2*t,.86+.14*t);rim.intensity=2.46+t}}
}
