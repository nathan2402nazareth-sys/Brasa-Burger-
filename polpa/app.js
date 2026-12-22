const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const c=$('canvas'),stage=$('#stage'),v=$('video'),film=$('#film'),split=$('#split'),d=$('dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const extras=['Banana','Morango','Granola','Leite em pó','Paçoca'], recipes=['012','13','034'],sizes=[300,500,700],prices=[14,19,24]
let active=[0,1,2],size=0,mode=0,apart=false,night=0,light=0,engine,angle=-.025,velocity=0,tilt=.53,scale=1.2,focus=-.58,gaps=extras.map(()=>0),drag,frame,last,w,h
function buttons(q,labels,fn){labels.forEach((x,i)=>{let b=document.createElement('button');b.textContent=x;b.onclick=()=>{stop();fn(i);refresh()};$(q).append(b)})}
buttons('#recipes',['Tropical','Morango & leite','Paçoca'],i=>{active=[...recipes[i]].map(Number);mode=0;apart=false})
buttons('#sizes',sizes.map((x,i)=>x+' ml · R$ '+prices[i]),i=>size=i)
buttons('#extras',extras,i=>{active=active.includes(i)?active.filter(x=>x!==i):[...active,i].sort();if(!active.length)apart=false})
function mark(q,fn){all(q+' button').forEach((b,i)=>{b.classList.toggle('on',fn(i));b.setAttribute('aria-pressed',!!fn(i))})}
function refresh(){
 mark('#recipes',i=>recipes[i]===active.join(''));mark('#extras',i=>active.includes(i));mark('#sizes',i=>i===size);mark('#tools',i=>i===3?apart:mode===i&&!apart)
 split.disabled=!active.length;$('#split span').textContent=apart?'Juntar':'Separar'
 all('.layer').forEach((e,i)=>{e.style.display=active.includes(i)?'':'none';e.style.transform=apart?'translateY(-'+(10+i*9)+'px)':''})
 const msg='Açaí '+sizes[size]+' ml • '+(active.map(i=>extras[i]).join(', ')||'Sem complementos'),cost='R$ '+prices[size]+',00'
 $('#details').textContent=msg;$('#summary').textContent=msg+' • '+cost;$('#order').textContent='Ver pedido · '+cost+' ↗'
 $('#wa').href='https://wa.me/?text='+encodeURIComponent('Polpa Roxa (demonstração) — '+$('#summary').textContent)
 wake()
}
all('button.bag').forEach(b=>b.onclick=()=>{stop();d.showModal()});$('#close').onclick=()=>d.close()
function stop(){stage.classList.remove('playing');v.pause();film.textContent='▶　Ver filme · 0:09'}
function play(){v.currentTime=0;stage.classList.add('playing');film.textContent='Pular filme ›';v.play().catch(stop)}
film.onclick=()=>stage.classList.contains('playing')?stop():play();v.onended=stop
if(!reduce&&!navigator.connection?.saveData)play()
all('#tools button').forEach((b,i)=>b.onclick=()=>{stop();if(i===3){apart=!apart;mode=0}else{apart=false;mode=i}refresh()})
$('#night').onclick=()=>{stop();night=1-night;document.body.classList.toggle('dark',!!night);$('#night').setAttribute('aria-pressed',night===1);wake()}
stage.onpointerdown=e=>{stop();stage.setPointerCapture(e.pointerId);drag=e.clientX;velocity=0}
stage.onpointermove=e=>{if(drag==null)return;let delta=(e.clientX-drag)*7/stage.clientWidth;angle+=delta;drag=e.clientX;velocity=reduce?0:Math.max(-.09,Math.min(.09,delta));wake()}
stage.onlostpointercapture=()=>{drag=null;wake()}
stage.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){stop();angle+=e.key==='ArrowRight'?.32:-.32;wake()}}
function wake(){if(w&&engine&&!frame)frame=requestAnimationFrame(draw)}
function draw(now){
 frame=0;let dt=Math.min(60,now-last||17);last=now
 function move(x,y,t=135){if(reduce||Math.abs(x-y)<.001)return y;wake();return x+(y-x)*(1-Math.exp(-dt/t))}
 if(drag==null&&Math.abs(velocity)>.001){angle+=velocity*dt/17;velocity*=Math.exp(-dt/140);wake()}
 tilt=move(tilt,apart?.31:[.53,1.56,.93][mode]);scale=move(scale,(apart?(active.length>3?.785:.87):[1.2,1.18,1.78][mode])*Math.min(1,w/h));focus=move(focus,apart?(active.length>3?.36:.09):[-.58,-.36,-.12][mode]);light=move(light,night,250)
 gaps=gaps.map((x,i)=>move(x,+apart,125+(apart?4-i:i)*16))
 engine.light(light);engine.draw(angle,tilt,scale,active,gaps,focus)
 c.dataset.state=JSON.stringify({angle,tilt,gaps,light,active});$('#alt').hidden=true
}
refresh()
try{
 engine=await (await import('./model.js')).studio(c)
 new ResizeObserver(()=>{w=stage.clientWidth;h=stage.clientHeight;let ratio=Math.min(devicePixelRatio,2,(navigator.deviceMemory<=4?720:1050)/Math.max(w,h));engine.size(Math.round(w*ratio),Math.round(h*ratio));wake()}).observe(stage)
}catch(e){$('#hint').textContent='Prévia 2D • WebGL indisponível';all('#tools button').slice(0,3).forEach(b=>b.disabled=true);console.warn(e)}
