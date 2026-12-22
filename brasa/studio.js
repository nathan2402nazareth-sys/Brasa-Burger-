import * as T from './three.js'
const {sin,cos,max,min,abs,PI}=Math
const clamp=x=>min(1,max(0,x))
// Greg Zaal / Poly Haven, studio.exr (CC0), converted to RGBA half float.
const photo=new Image()
photo.src=new URL('./assets/brasa-food-grid.webp',import.meta.url)
const [hdr]=await Promise.all([fetch(new URL('./studio.f16',import.meta.url)).then(r=>r.arrayBuffer()).then(b=>new Uint16Array(b)),photo.decode()])
function studio(id,canvas,film=false){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:film})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.05,60),root=new T.Group()
 scene.add(root)
 const light=(color,p,x,y,z)=>{
 const l=new T.DirectionalLight(color,p);l.position.set(x,y,z);scene.add(l);return l}
 const key=light(0xffeedc,2.15,-4,5,3)
 if(!film&&innerWidth>760){
  r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
  key.castShadow=true;key.shadow.normalBias=.015;key.shadow.bias=-.0002
  Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:15});key.shadow.camera.updateProjectionMatrix()
 }
 light(0xffba67,3.9,3,3,-4)
 light(0xfff5ef,.76,3,1,4)
 scene.add(new T.HemisphereLight(0xffeedd,0xffb680, .32))
 const env=new T.DataTexture(hdr,256,128,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 scene.environment=env;scene.environmentIntensity=.38
 const atlas=new T.Texture(photo)
 atlas.needsUpdate=true;atlas.flipY=false;atlas.anisotropy=4
 const [v,f]=mesh(id),geo=new T.BufferGeometry(),n=v.length/11
 const pos=new Float32Array(n*3),nor=pos.slice(),col=pos.slice(),color=new T.Color()
 const parts=recipes[id].map(()=>[])
 for(let j=0;j<n;j++){
 let k=j*11,x=v[k],y=v[k+1],z=v[k+2],t=v[k+10]
 const a=Math.atan2(y,x),radius=Math.hypot(x,y)
 const layer=v[k+9]+(parts.length-1)/2
 const ridge=sin(13*x+9*y)*cos(17*z-7*x)+.6*sin(28*x-15*y+13*z)
 const bark=sin(39*x+19*z)*sin(27*y-21*z)+.5*cos(61*x-44*y+38*z)
 let d=t===1?.026*bark+.014*ridge:t===5||t===0?.006*ridge+.002*bark:t===6?.009*bark:.002*ridge
 let fall=0
 if(t===2||t===4){
 const edge=clamp((radius-(t===2?1.15:.93))/.28)
 const drop=max(0,cos(5*a+layer+.53*sin(7*a)))**14
 fall=edge*((t===2?.15:.068)*drop+.022*sin(9*a+layer)+.012*ridge)
 }
 pos.set([x+d*v[k+3],z-.15+d*v[k+5]-fall,-y-d*v[k+4]],3*j);nor.set([v[k+3],v[k+5],-v[k+4]],3*j)
 color.setRGB(min(255,v[k+6])/255,min(255,v[k+7])/255,min(255,v[k+8])/255,T.SRGBColorSpace).toArray(col,3*j)
 }
 for(let j=0;j<f.length;j+=3){
 const a=f[j]/9,b=f[j+1]/9,c=f[j+2]/9
 parts[v[a*11+9]+(parts.length-1)/2].push(a,b,c)}
 for(const [key,arr] of Object.entries({position:pos,normal:nor,color:col}))geo.setAttribute(key,new T.BufferAttribute(arr,3))
 const layers=parts.map((indices,i)=>{
 const type=recipes[id][i][0],g=new T.BufferGeometry()
 g.attributes=geo.attributes;g.setIndex(indices)
 // Sample local detail from the original menu photograph in object space.
 const foodRegion=[[180,492,184,45],[247,334,197,38],[192,308,80,26],[133,262,59,27],[251,219,96,17],[135,112,325,87],[754,236,102,39],[821,345,76,28]][type]
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:[.57,.36,.32,.42,.36,.35,.34,.39][type],side:type===1?T.DoubleSide:T.FrontSide,shadowSide:T.DoubleSide})
 const gap={value:0}
 mat.onBeforeCompile=s=>{
 s.uniforms.kind={value:type}
 s.uniforms.opening=gap
 s.uniforms.menuMap={value:atlas}
 s.uniforms.foodRegion={value:new T.Vector4(...foodRegion)}
 s.uniforms.level={value:recipes[id][i][1]-.15}
 s.vertexShader='varying vec3 food;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfood=position;')
 s.fragmentShader=`varying vec3 food;
 uniform float opening,level,kind;
 uniform sampler2D menuMap;
 uniform vec4 foodRegion;
 vec3 detail(vec2 coord){
 vec2 uv=1.-abs(mod(coord/foodRegion.zw,2.)-1.);
 return texture2D(menuMap,(foodRegion.xy+uv*foodRegion.zw)/1254.).rgb;
 }
 float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float noise3(vec3 p){
 vec3 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 vec3 a=vec3(1.,0.,0.);
 return mix(mix(mix(hash3(i),hash3(i+a),u.x),mix(hash3(i+a.yxz),hash3(i+a+a.yxz),u.x),u.y),
 mix(mix(hash3(i+a.zxy),hash3(i+a+a.zxy),u.x),mix(hash3(i+a.yxz+a.zxy),hash3(i+1.),u.x),u.y),u.z);}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float coarse=noise3(food*23.);
 float grain=noise3(food*106.)-.5;
 vec3 q=vec3(food.x,food.y-level,food.z);
 vec3 w=abs(cross(dFdx(food),dFdy(food)));
 w/=max(.00000001,max(w.x,max(w.y,w.z)));
 w*=w;w*=w;
 w/=max(.00001,w.x+w.y+w.z);
 vec3 uvw=q*(kind==1.?144.:196.)+vec3(127.,33.,71.)+8.*noise3(food*5.);
 vec3 sampleRGB=detail(uvw.xy)*w.z+detail(uvw.zy+47.)*w.x+detail(uvw.xz+17.)*w.y;
 float luma=dot(sampleRGB,vec3(.32,.56,.12));
 float pores=grain*.52+.6*(coarse-.5)+1.3*(luma-.4);
 if(kind==1.){
  diffuseColor.rgb=mix(diffuseColor.rgb,pow(sampleRGB,vec3(2.2)),.75)*1.78;
  diffuseColor.rgb*=.65+.35*smoothstep(.04,.33,abs(sin(food.x*11.+coarse*.65)));
 }else if(kind==5.){
  diffuseColor.rgb=mix(diffuseColor.rgb,pow(sampleRGB,vec3(2.2)),.47)*vec3(.96,.79,.52);
  diffuseColor.rgb*=mix(vec3(1.15,1.45,1.6),vec3(.89,.68,.56),smoothstep(.06,.65,q.y+.05*coarse));
 }else if(kind==2.) diffuseColor.rgb*=vec3(1.,.81,.68)*(.79+.39*luma);
 else diffuseColor.rgb*=.52+.94*luma;
 diffuseColor.rgb*=1.+pores*(kind==1.?.86:(kind==0.||kind==5.?.33:.12));
 diffuseColor.rgb*=1.-(1.-opening)*smoothstep(0.,.7,1.72-length(food.xz))*(kind==5.?.03:kind==1.?.68:.85);
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+grain*.13+.22*(.5-luma),.19,.85);')
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 #ifdef DOUBLE_SIDED
 normal*=faceDirection;
 #endif
 vec3 dp=dFdx(-vViewPosition),dq=dFdy(-vViewPosition);
 vec3 a1=cross(dq,normal),a2=cross(normal,dp);
 float det=dot(dp,a1);
 normal=normalize(normal-sign(det)*(a1*dFdx(pores)+a2*dFdy(pores))*(kind==1.?.01:(kind==2.||kind==4.?.001:.004))/max(abs(det),.00000001));
 `)
 }
 mat.customProgramCacheKey=()=>'brasa-pbr-6.1'
 const layer=new T.Mesh(g,mat);layer.userData={gap,type};layer.castShadow=layer.receiveShadow=true;root.add(layer);return layer
 })
 function dispose(){scene.traverse(m=>{m.shadow?.dispose();m.geometry?.dispose();m.material?.dispose()});atlas.dispose();env.dispose();r.dispose()}
 return {r,scene,camera,root,layers,dispose}
}
export function view(id,c,onReady){
 const {r,scene,camera,root,layers,dispose}=studio(id,c)
 const slider=$('layers'),length=layers.length
 let angle=.04,tilt=.14,velocity=0,drag,frame,last=0,dirty=true
 const gaps=layers.map(()=>({x:0,v:0}))
 // Coalesce pointer events while the previous frame is still on the GPU.
 const gl=r.getContext()
 let fence=null
 const wake=()=>{if(!frame){last=performance.now();frame=requestAnimationFrame(draw)}}
 const zoom=document.createElement('button')
 zoom.className='macro'
 zoom.setAttribute('aria-label','Ampliar detalhes')
 zoom.setAttribute('aria-pressed','false')
 zoom.textContent='1×'
 c.after(zoom)
 zoom.onclick=()=>{
  camera.zoom=camera.zoom===1?1.55:1
  zoom.textContent=camera.zoom===1?'1×':'1,55×'
  zoom.setAttribute('aria-pressed',String(camera.zoom!==1))
  wake()
 }
 function draw(time){
 frame=0
 if(fence){
  const status=gl.clientWaitSync(fence,0,0)
  if(status===gl.TIMEOUT_EXPIRED){frame=requestAnimationFrame(draw);return}
  gl.deleteSync(fence);fence=null
 }
 const dt=max(.001,min(.35,(time-last)/1000)),target=slider.value/100
 last=time
 let moving=false,total=0
 for(let i=1;i<length;i++){
 const g=gaps[i],w=[16,14,19,18,21,15,17,16][layers[i].userData.type]
 const a=g.x-target,h=g.v+w*a,e=Math.exp(-w*dt)
 g.x=target+(a+h*dt)*e;g.v=(g.v-w*h*dt)*e
 if(reduce||abs(g.x-target)+abs(g.v)<.001){g.x=target;g.v=0}else moving=true
 total+=g.x*.54
 }
 if(!drag&&abs(velocity)>.008){angle+=velocity*(1-Math.exp(-5*dt))/5;velocity*=Math.exp(-5*dt);moving=true}
 let y=-total/2
 layers.forEach((m,i)=>{y+=gaps[i].x*.54;m.position.y=y;m.userData.gap.value=total/(length-1)/.54})
 root.rotation.set(tilt,-angle,0,'XYZ')
 const w=c.clientWidth,h=c.clientHeight
 if(!w||!h)return
 // Keep the render target, PBR program and shadow settings stable throughout a gesture.
 if(dirty){
  dirty=false
  const px=min(devicePixelRatio,1.8,1050/max(w,h))
  const width=Math.floor(w*px),height=Math.floor(h*px)
  if(c.width!==width||c.height!==height)r.setSize(width,height,false)
 }
 camera.aspect=w/h;camera.position.z=max(6.55/camera.aspect,5.95+id*.25+total*1.77)
 camera.updateProjectionMatrix()
 r.render(scene,camera)
 fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 if(onReady){onReady();onReady=null}
 c.dataset.angle=angle;c.dataset.gap=total
 if(moving)frame=requestAnimationFrame(draw)
 }
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);drag=e;velocity=0}
 c.onpointermove=e=>{if(drag&&drag.pointerId===e.pointerId){
 const d=(e.clientX-drag.clientX)*.014
 velocity=reduce?0:min(5,max(-5,d*1000/max(16,e.timeStamp-drag.timeStamp)))
 angle+=d;tilt=min(1.16,max(-.6,tilt+(e.clientY-drag.clientY)*.008));drag=e;wake()}}
 c.onlostpointercapture=e=>{if(drag&&e.timeStamp-drag.timeStamp>90)velocity=0;drag=null;wake()}
 c.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?-.24:.24;velocity=0;wake()}}
 slider.oninput=wake
 for(const b of document.querySelectorAll('[data-gap]'))b.onclick=()=>{slider.value=b.dataset.gap;wake()}
 const ro=new ResizeObserver(()=>{dirty=true;wake()});ro.observe(c)
 const mo=new MutationObserver(()=>{if(!panel.open||!c.isConnected){cancelAnimationFrame(frame);ro.disconnect();mo.disconnect();if(fence)gl.deleteSync(fence);dispose();r.forceContextLoss()}})
 mo.observe(panel,{subtree:true,childList:true,attributes:true,attributeFilter:['open']})
 wake()
}
