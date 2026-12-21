;(()=>{
const video=$('filme'),replay=$('replay'),cover=$('inicio')
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let playing=false
function stop(){
 playing=false;video.pause();cover.classList.remove('playing')
 replay.textContent='▷  Ver filme · 10 s'
}
function run(){
 playing=true;video.muted=true
 if(!video.src)video.src='maresia.mp4'
 video.currentTime=0
 video.play().catch(stop)
}
video.onplaying=()=>{if(playing){cover.classList.add('playing');replay.textContent='Pular filme  →'}}
video.onended=stop
video.onerror=()=>{stop();replay.hidden=true}
replay.onclick=()=>playing?stop():run()
document.addEventListener('click',e=>{if(playing&&!replay.contains(e.target)&&e.target.closest('button,a'))stop()},true)
addEventListener('scroll',()=>{if(playing&&scrollY>innerHeight*.28)stop()},{passive:true})
if(!reduced.matches&&!location.hash&&!navigator.connection?.saveData)run()
let active=true,visible=false,app,waiting
function toggle(on){
 active=on
 $('live').setAttribute('aria-pressed',on)
 $('legacy').setAttribute('aria-pressed',!on)
 $('realtime').hidden=!on
 if(!on)app?.pause()
 paint()
}
$('live').onclick=()=>toggle(true)
$('legacy').onclick=()=>toggle(false)
async function start(){
 if(!visible||!active)return
 if(!app){
  loading('Preparando o tour 3D…')
  try{
   waiting??=import('./tour.js').then(m=>m.setup())
   app=await waiting
  }catch(e){
   console.error(e);waiting=null;toggle(false)
   $('live').textContent='Tentar 3D novamente'
   return
  }
 }
 if(active&&visible){app.sync(cur,mode,time);loading()}
}
window.showLive=()=>{
 if(!active)return false
 ++serial;stopSpin();turn.hidden=true;world.hidden=true
 document.querySelector('.dock').hidden=true
 viewer.dataset.view=mode
 document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===mode))
 $('hint').textContent=['Arraste para girar. Use dois dedos ou + e − para ajustar a distância.','Gire a planta ou aproxime para observar os espaços.','Arraste para olhar. Segure ↑ ou ↓ para caminhar ou escolha o ambiente.'][mode]
 $('orbit').hidden=mode===2;$('wander').hidden=mode!==2
 start()
 return true
}
toggle(true)
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 if(visible)start();else app?.pause()
},{rootMargin:'120px'}).observe(viewer)
document.addEventListener('visibilitychange',()=>document.hidden?app?.pause():start())
})()
