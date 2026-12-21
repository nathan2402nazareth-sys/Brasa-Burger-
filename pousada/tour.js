import * as T from './three.js'
import {engine,mix,limit,ease} from './motor.js'
import {motion} from './clima.js'
const by=id=>document.getElementById(id)
const {sin,cos,PI,abs,exp,max,min,hypot}=Math
export async function setup(){
 const c=by('explorer'),e=await engine(c),{camera,r}=e
 await e.change(cur)
 const gl=r.getContext(),points=new Map(),held=new Set()
 const pos=new T.Vector3(),target=new T.Vector3(),label=new T.Vector3()
 const lightUI=by('legendas'),dest=by('location3d')
 const constrained=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4
 let w,h,room=-1,view=-1,n=0,desired=0,opening=0,door=0,angle=.23,tilt=.34,zoom=1
 let az=angle,el=tilt,mag=1,x=0,z=0,spin=false,v=0,walk=0
 let slow=0,anim=0,enabled=false,prev=0,dirty=true,prevFrame=0,fence,visibleClock=0,delay=0
 let savedTilt=.34,spots=[]
 const syncSize=()=>{
  w=c.clientWidth;h=c.clientHeight
  if(!w||!h)return
  const ratio=min(devicePixelRatio||1,constrained?1.4:1.8,(constrained?920:1440)/max(w,h))
  e.size(Math.round(w*ratio),Math.round(h*ratio))
 }
 const request=()=>{
  if(enabled&&!anim)anim=requestAnimationFrame(loop)
 }
 const wake=()=>{dirty=true;request()}
 new ResizeObserver(()=>{syncSize();wake()}).observe(c)
 function auto(on){
  spin=on;by('rotate360').textContent=on?'Pausar':'Giro 360°'
  by('rotate360').setAttribute('aria-pressed',on);wake()
 }
 function moveTo(i){
  ;[,x,z,az,el]=spots[i];angle=az;tilt=el;mag=zoom=1
  dest.value=i
  wake()
 }
 function reset(){
  auto(false);v=0
  if(view===2){moveTo(0);return}
  az=.19;el=view===1?1.47:.34;mag=1
  wake()
 }
 function sync(id,m,t){
  const swapped=room!==id,changed=m!==view
  enabled=true
  if(swapped){
   room=id
   e.change(id).then(wake)
   spots=id===2?[['Sala',1.39,2.71,-.69,-.22],['Quarto 1',-3,2.36,-.28,-.21],['Quarto 2',3,2.36,.28,-.21],['Piscina',-.38,4.37,PI,-.24],['Jantar',-.3,-.01,-.51,-.25]]:
    [['Quarto',-.39,1.91,-.35,-.18],['Varanda',.24,4.01,PI,-.12]]
   if(id===1)spots.push(['Banheira',.69,2.14,1.2,-.47])
   dest.replaceChildren(...spots.map(([title],i)=>new Option(title,i)))
   lightUI.replaceChildren(...e.model.pins.map(([title])=>{
    const b=document.createElement('span');b.textContent=title;return b
   }))
  }
  if(changed||swapped){
   const before=view
   if(before===0)savedTilt=el
   view=m;held.clear();walk=0;points.clear();auto(false);v=0;zoom=mag=1
   if(m===2){moveTo(0);opening=0}
   else{
    if(before===2||swapped){angle=az=.18;tilt=el=view===1?1.47:.34}
    el=view===1?1.47:savedTilt
    if(swapped)opening=+(view===1)
   }
   if(before!==-1&&(swapped||before===2||m===2)&&!motion.matches)c.animate([{opacity:.3},{opacity:1}],{duration:410})
  }
  desired=t
  syncSize();wake()
 }
 function move(forward,side){
  const dx=sin(angle)*forward+cos(angle)*side,dz=-cos(angle)*forward+sin(angle)*side
  const valid=(a,b)=>Math.abs(a)<e.model.W-.2&&b> -3.1&&b<4.7&&
   !(b>2.98&&b<3.48&&door<.88)&&
   !e.model.blockers.some(([l,t,r,k])=>a>l-.18&&b>t-.18&&a<r+.18&&b<k+.18)
  if(valid(x+dx,z))x+=dx
  if(valid(x,z+dz))z+=dz
 }
 function loop(now){
  anim=0
  if(!enabled||!w||!h)return
  if(fence){
   if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED){request();return}
   gl.deleteSync(fence);fence=null
  }
  let dt=limit((now-prev)/1000,.001,.32)
  const running=points.size||walk||held.size||spin||abs(v)>.02||abs(desired-n)+abs(opening-+(view===1))+abs(door-+(view===2))+abs(az-angle)+abs(el-tilt)+abs(mag-zoom)>.001
  if(!running&&!dirty){
   if(motion.matches||slow>=3)return
   if(now-prevFrame<(constrained?100:55)){request();return}
  }
  if(!dirty&&now-prevFrame>150&&now-prevFrame<10000)slow++;dirty=false;prevFrame=prev=now
  visibleClock+=dt
  const k=motion.matches?1:1-exp(-dt*13)
  if(spin)az+=dt*.41
  if(!points.size&&abs(v)>.02){az+=v*dt;v*=exp(-6*dt)}
  if(view===2){
   const speed=dt*1.85
   move(speed*(walk+held.has('w')+held.has('arrowup')-held.has('s')-held.has('arrowdown')),speed*(held.has('d')-held.has('a')))
  }
  const smooth=(a,b,t)=>abs(a-b)<.001?b:mix(a,b,t)
  angle=smooth(angle,az,k);tilt=smooth(tilt,el,k);zoom=smooth(zoom,mag,k)
  n=motion.matches?desired:limit(n+Math.sign(desired-n)*min(abs(desired-n),dt*.68))
  opening=motion.matches?+(view===1):limit(opening+(view===1?1:-1)*dt*1.4)
  door=motion.matches?+(view===2):limit(door+(view===2?1:-1)*dt*1.7)
  const roof=ease(opening)
  if(view===2){
   camera.fov=72/zoom;camera.position.set(x,1.53,z)
   target.set(x+sin(angle)*cos(tilt),1.53+sin(tilt),z-cos(angle)*cos(tilt))
  }else{
   camera.fov=49
   const extra=max(1,1.15/camera.aspect)
   const distance=(room===2?16:13)*extra/zoom
   target.set(0,mix(1.4,.25,roof),room===2?2.4:.7)
   pos.set(distance*sin(angle)*cos(tilt),distance*sin(tilt),distance*cos(angle)*cos(tilt))
   camera.position.copy(pos).add(target)
  }
  camera.lookAt(target);camera.updateProjectionMatrix()
  e.render(visibleClock,ease(n),roof,ease(door))
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  lightUI.hidden=view!==1||roof<.85
  if(!lightUI.hidden)e.model.pins.forEach(([,a,b],i)=>{
   label.set(a,1,b).project(camera)
   let node=lightUI.children[i]
   node.style.left=(label.x+1)*50+'%';node.style.top=(1-label.y)*50+'%'
  })
  c.dataset.state=[room,view,n.toFixed(2),opening.toFixed(2),angle.toFixed(2),x.toFixed(2),z.toFixed(2)].join(',')
  request()
 }
 function scale(d){mag=limit(mag*d,view===2?.8:.68,view===2?1.6:1.8);wake()}
 function rotate(d){auto(false);az+=d;v=0;wake()}
 by('forward').onclick=()=>rotate(PI/6)
 by('backward').onclick=()=>rotate(-PI/6)
 by('near').onclick=()=>scale(1.18)
 by('far').onclick=()=>scale(1/1.18)
 by('rotate360').onclick=()=>auto(!spin)
 by('resetAngle').onclick=reset
 dest.onchange=()=>moveTo(+dest.value)
 for(const [id,sign] of [['advance',1],['retreat',-1]]){
  const b=by(id)
  b.onpointerdown=a=>{b.setPointerCapture(a.pointerId);walk=sign;move(sign*.12,0);wake()}
  b.onlostpointercapture=()=>walk=0
  b.onclick=a=>{if(!a.detail){move(.22*sign,0);wake()}}
 }
 const pinch=()=>{let [a,b]=points.values();return max(1,hypot(a.clientX-b.clientX,a.clientY-b.clientY))}
 c.onpointerdown=a=>{c.setPointerCapture(a.pointerId);points.set(a.pointerId,a);auto(false);v=0}
 c.onpointermove=a=>{
  const last=points.get(a.pointerId);if(!last)return
  const length=points.size===2?pinch():0
  points.set(a.pointerId,a)
  if(length){scale(pinch()/length);return}
  const delta=(last.clientX-a.clientX)*.009
  az+=delta;el=limit(el+(a.clientY-last.clientY)*.006,view===2?-1.32:view===1?.65:.085,view===2?1.32:1.55)
  v=motion.matches?0:limit(delta*600/max(16,a.timeStamp-last.timeStamp),-2,2)
  wake()
 }
 c.onlostpointercapture=a=>{if(a.timeStamp-points.get(a.pointerId)?.timeStamp>85)v=0;points.delete(a.pointerId);wake()}
 c.onwheel=a=>{if(a.ctrlKey||document.getElementById('viewer').classList.contains('full')){a.preventDefault();scale(exp(-a.deltaY*.001))}}
 c.onkeydown=a=>{
  const key=a.key.toLowerCase()
  if(!['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','+','-','home'].includes(key))return
  a.preventDefault();held.add(key)
  if(key==='arrowleft'||key==='arrowright')rotate(key==='arrowleft'?-.19:.19)
  if(key==='+'||key==='-')scale(key==='+'?1.17:1/1.17)
  if(view!==2&&key.startsWith('arrow'))el=limit(el+(key==='arrowup'?.1:key==='arrowdown'?-.1:0),.1,1.54)
  if(key==='home')reset();wake()
 }
 c.onkeyup=a=>held.delete(a.key.toLowerCase())
 c.onblur=()=>held.clear()
 function pause(){enabled=false;cancelAnimationFrame(anim);anim=0;walk=0;points.clear();held.clear();auto(false)}
 return {sync,pause}
}
