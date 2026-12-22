let ready
function loadScene(){
 return ready??=Promise.all([fetch('burger.bin').then(r=>{if(!r.ok)throw Error('Malha indisponível')
 return r.arrayBuffer()}).then(b=>data=b),import('./studio.js?v=61').catch(()=>null)]).then(([,mod])=>mod)
}
async function startViewer(i){
 const c=$('model')
 const status=document.createElement('span')
 status.className='load'
 status.role='status'
 status.textContent='Preparando o 3D…'
 c.after(status)
 try{
 const mod=await loadScene()
 if(!c.isConnected||!panel.open)return
 if(mod&&c.getContext('webgl2',{alpha:true,antialias:true}))mod.view(i,c,()=>status.remove())
 else {status.remove();render3D(i)}
 }catch(e){console.error(e);if(!data){
 ready=null
 status.textContent='Falha no carregamento. Selecione o lanche para tentar de novo.'
 }else if(c.isConnected){status.remove();c.replaceWith(c.cloneNode());render3D(i)}}
}

const stage=document.querySelector('.visual')
stage.insertAdjacentHTML('beforeend','<video id="film" muted playsinline preload="none" aria-label="Montagem do Duplo Brasa na grelha"></video><button id="play" type="button"></button>')
const film=$('film'),play=$('play')
let active=false
function stopFilm(){
 active=false
 stage.classList.remove('rolling')
 film.pause()
 play.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 4l13 8-13 8Z" fill="currentColor"/></svg>Ver filme <span>0:08</span>'
}
function runFilm(){
 if(index)slide(-index)
 active=true
 film.muted=true
 if(!film.src)film.src='brasa.mp4?v=61'
 film.currentTime=0
 play.innerHTML='Pular filme <svg viewBox="0 0 24 24"><path d="m6 5 7 7-7 7M18 5v14"/></svg>'
 film.play().catch(stopFilm)
}
film.onplaying=()=>{if(active)stage.classList.add('rolling')}
film.onended=stopFilm
film.onerror=()=>{stopFilm();play.hidden=true}
play.onclick=()=>active?stopFilm():runFilm()
document.addEventListener('click',e=>{if(active&&!play.contains(e.target)&&e.target.closest('button,a'))stopFilm()},true)
addEventListener('scroll',()=>{if(active&&scrollY>innerHeight*.45)stopFilm()},{passive:true})
stopFilm()
if(!reduce&&!navigator.connection?.saveData&&!location.hash)runFilm()
if(location.hash==='#3d')viewer(1)
