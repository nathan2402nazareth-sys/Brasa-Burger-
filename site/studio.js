import * as T from './vendor/three.module.min.js'
import {RoomEnvironment} from './vendor/RoomEnvironment.js'
export function studio(renderer,scene){
 renderer.toneMappingExposure=1.06
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 scene.environment=pm.fromScene(room,.04).texture;room.dispose();pm.dispose()
 scene.background=new T.Color(0x202327)
 // Uma parede curva mantém o salão visível em qualquer direção sem carregar outra textura externa.
 const wallCanvas=document.createElement('canvas')
 wallCanvas.width=1536;wallCanvas.height=512
 const g=wallCanvas.getContext('2d')
 const grad=g.createLinearGradient(0,0,0,512)
 grad.addColorStop(0,'#15181a');grad.addColorStop(.66,'#444748');grad.addColorStop(1,'#202223')
 g.fillStyle=grad;g.fillRect(0,0,1536,512)
 for(let x=0;x<1536;x+=12){
  if(x>528&&x<1008)continue
  g.fillStyle='#2b2522';g.fillRect(x,0,11,512)
  g.fillStyle='#8e7359';g.fillRect(x,0,5,512)
  g.fillStyle='#c2a27e';g.fillRect(x,0,1,512)
 }
 g.shadowColor='#ffca83';g.shadowBlur=14;g.fillStyle='#ffe2b6'
 for(let x of [532,1002])g.fillRect(x,0,2,512)
 g.fillRect(0,493,1536,2)
 g.textAlign='center';g.font='26px Arial';g.fillStyle='#ffeed6';g.fillText('A U R U M',768,325)
 const texture=new T.CanvasTexture(wallCanvas)
 texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;texture.repeat.x=-6;texture.offset.x=.5
 const wall=new T.Mesh(new T.CylinderGeometry(10.5,10.5,3.7,96,1,true),new T.MeshBasicMaterial({map:texture,side:T.BackSide,toneMapped:false}))
 wall.position.y=1.85;scene.add(wall)

 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d');ctx.fillStyle='#757678';ctx.fillRect(0,0,512,512)
 function patch(w,h,blur,color){ctx.filter='blur('+blur+'px)';ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(256-w/2,256-h/2,w,h,Math.min(w,h)*.23);ctx.fill()}
 patch(205,400,50,'#333336');patch(172,380,15,'#08090c');patch(155,365,5,'#030306')
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;map.repeat.setScalar(40);map.offset.setScalar(-19.5)
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({map,roughness:.32,metalness:.17}))
 floor.position.y=-.002;floor.rotation.x=-Math.PI/2;scene.add(floor)
 scene.add(new T.HemisphereLight(0xffffff,0x666970,.6))
 for(const [x,y,z,col,p] of [[4,6,-3,0xfff1df,1.6],[-4,3,2,0xd4e7ff,2.2]]){
 const l=new T.DirectionalLight(col,p);l.position.set(x,y,z);scene.add(l)}
}
export function finish(model,id){
 model.traverse(o=>{if(!o.isMesh)return;const m=o.material,n=m.name.toLowerCase()
 if(n.includes('paint')||n==='exterior'){m.metalness=n==='exterior'?.16:.68;m.roughness=.225;if(n==='paint')m.color.set(0x235755)}
 if(n==='window'||id==='bugatti'&&n==='glass'){m.color.set(0x11181e);m.metalness=.27;m.roughness=.12;m.transparent=false;m.opacity=1}
 if(n.includes('aluminum')){m.metalness=.86;m.roughness=.32}
 if(n.includes('rubber')){m.roughness=.72;m.metalness=.02}
 if(n.includes('light')&&n.includes('glass')){m.roughness=.135;m.metalness=.13}
 if(n==='silver'||n.includes('steel')){m.roughness=.3;m.metalness=.82}
 if(id==='bugatti' && (n==='primary_paint'||n==='secondary_paint')){m.metalness=.65;m.roughness=.22;if(m.isMeshPhysicalMaterial){m.clearcoat=.48;m.clearcoatRoughness=.135}}
 if(m.map)m.map.anisotropy=2
 })
}
