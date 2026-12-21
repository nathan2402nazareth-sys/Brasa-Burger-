import * as T from './three.js'
import {outdoors,environment} from './clima.js'
import {house,texturesReady} from './arquitetura.js'
export const mix=(a,b,k)=>a+(b-a)*k,limit=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),ease=x=>limit(x)**2*(3-2*limit(x))
export async function engine(canvas,film=false){
 const r=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:film,powerPreference:'high-performance'})
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.07
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.045,240)
 const climate=outdoors(scene,r)
 const env=environment(scene)
 let model,lastRoof,lastDoor,selected=-1
 async function change(i){
  if(i===selected)return
  if(model){scene.remove(model.group);model.dispose();r.renderLists.dispose()}
  model=house(i);selected=i
  scene.add(model.group);r.shadowMap.needsUpdate=true
  await Promise.all([env,texturesReady()])
 }
 function size(w,h){
  camera.aspect=w/h;camera.updateProjectionMatrix()
  r.setSize(w,h,false)
 }
 function render(time,n,open,door){
  model.roof.visible=open<.995
  model.roof.position.y=6*open
  model.roof.scale.set(1-open*.92,1-open*.88,1-open*.92)
  model.doors.forEach((d,i)=>d.rotation.y=(i?1:-1)*door*1.56)
  if(open!==lastRoof||lastDoor!==door){r.shadowMap.needsUpdate=true;lastRoof=open;lastDoor=door}
  model.lights.forEach(([l,p])=>l.intensity=p*(.19+2.4*n))
  model.glow.emissiveIntensity=.22+2.6*n
  climate(n,time,camera)
  r.render(scene,camera)
 }
 return {get model(){return model},scene,r,camera,change,size,render}
}
export function filmPose(engine,t){
 const {camera,render}=engine
 let eye,at,night,door=1
 if(t<4){
  const u=t/4,k=u*u*(3-2*u)
  eye=[mix(-7,0,k),mix(11,1.65,k),mix(18,5.28,k)]
  at=[0,mix(.2,1.42,k),mix(2,-2,k)]
  night=.42*(1-k);door=ease((t-2.35)/1.35)
 }else if(t<7){
  const k=(t-4)/3
  eye=[-2.87-k*.38,1.5,2.81-k*1.9]
  at=[-4.21+k*.24,1.09,-1.75]
  night=.01
 }else{
  const k=(t-7)/3
  eye=[4.1-4*k,1.32+k*.79,11.25+k*1.42]
  at=[0,1.5,2.2];night=.42+.55*k
 }
 camera.position.set(...eye);camera.lookAt(...at)
 render(t,night,0,door)
}
