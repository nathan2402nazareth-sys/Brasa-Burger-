import * as T from './three.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
import {clock,period,fabric,water} from './clima.js'
const {sin,cos,PI}=Math
const loader=new T.TextureLoader(),maps={},pending=[]
export function texturesReady(){return Promise.all(pending)}
function surface(color,name,options={}){
 if(name&&!maps[name]){
  maps[name]={}
  for(let [slot,suffix] of [['map',''],['normalMap','-n'],['roughnessMap','-r']]){
   let done
   pending.push(new Promise(resolve=>done=resolve))
   let tex=loader.load(name+suffix+'.webp',done,undefined,done)
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   if(slot==='map')tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=1;maps[name][slot]=tex;
  }
 }
 return new T.MeshStandardMaterial({color,...maps[name],...options})
}
export function house(index){
 let seed=724
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const villa=index===2,W=villa?6:4, blockers=[],pins=[];
 const group=new T.Group(),roof=new T.Group(),batches=new Map(),moving=[],lights=[]
 const wall=surface(0xfff4db,'calcario'),stone=surface(0xd7c3a2,'calcario'),wood=surface(0xbd8251,'madeira'),dark=surface(0x68412c,'madeira'),deck=surface(0xc1936a,'madeira'),metal=surface(0xae8a55,null,{metalness:.84,roughness:.35})
 const white=surface(0xfff8ea,'linho'),accent=surface([0x61786b,0xb57052,0x517983][index],'linho'),rug=surface(0xd7b88e,'linho')
 const glass=surface(0xb5dbd8,null,{transparent:true,opacity:.14,roughness:.08,metalness:.44,depthWrite:false,side:T.DoubleSide})
 const voile=fabric(surface(0xfff9ee,'linho',{side:T.DoubleSide,transparent:true,opacity:.85}),.055)
 const glow=surface(0xffebbb,'linho',{emissive:0xffb05b})
 const bush=[0x355c31,0x719643,0x2f642c,0x507c39].map(c=>fabric(surface(c,null,{side:T.DoubleSide,roughness:.65}),.12,true))
 const sand=surface(0x809153,'calcario'),grout=surface(0x393129),ocean=surface(0x167882,null,{roughness:.24,metalness:.26}),pool=water()
 let parent=group
 function add(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(g.index)g=g.toNonIndexed()
  g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z)
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push(g)
 }
 function flush(){
  for(const [m,items] of batches){
   const mesh=new T.Mesh(mergeGeometries(items),m)
   mesh.castShadow=!m.transparent&&m!==sand&&m!==ocean
   mesh.receiveShadow=m!==ocean
   parent.add(mesh)
   items.forEach(g=>g.dispose())
  }
  batches.clear()
 }
 function box(m,x,y,z,w,h,d,r=0,ry=0,rx=0,rz=0){
  const g=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)
  const uv=g.attributes.uv
  const stride=uv.count/6
  for(let i=0;i<uv.count;i++){
   const face=Math.floor(i/stride)
   uv.setXY(i,uv.getX(i)*(face<2?d:w)/2+.2*x,uv.getY(i)*(face===2||face===3?d:h)/2+.15*z)
  }
  add(g,m,x,y,z,rx,ry,rz)
 }
 function cyl(m,x,y,z,r,h,base=r){add(new T.CylinderGeometry(r,base,h,20),m,x,y,z)}
 function lamp(x,y,z,power){
  const l=new T.PointLight(0xffb25e,power,6,1.8);l.position.set(x,y,z)
  group.add(l);lights.push([l,power])
 }
 function palm(x,z,size){
  let a=rand()*6
  const base=-.35
  add(new T.CylinderGeometry(.105*size,.175*size,4.8*size,10),dark,x,base+2.4*size,z)
  for(let i=0;i<16;i++){
   const angle=a+i*2.4,span=(1.85+rand()*1.3)*size
   const lift=(i%4)*.49*size
   const leaf=new T.PlaneGeometry(1,1,2,24),p=leaf.attributes.position
   for(let j=0;j<p.count;j++){
    const t=leaf.attributes.uv.getY(j),u=p.getX(j)*2
    const reach=span*t,fringe=Math.abs(u)**2
    p.setXYZ(j,reach+fringe*.24*size,Math.sin(t*PI)*.8*size+lift*t-1.3*size*t*t-fringe*(.18+.18*rand())*size,u*Math.sin(PI*t)**.64*(j%2?.26:.43)*size)
   }
   leaf.computeVertexNormals();add(leaf,bush[i%4],x,base+4.79*size,z,0,angle)
  }
 }
 function plant(x,y,z,s){
  for(let i=0;i<12;i++){
   const g=new T.PlaneGeometry(1,1,2,6),p=g.attributes.position,len=(.5+rand())*s
   for(let j=0;j<p.count;j++){
    const t=g.attributes.uv.getY(j),u=p.getX(j)
    p.setXYZ(j,t*t*s*(i%4+.7)*.26,len*(1.3*t-.49*t*t)-Math.abs(u)*.08,u*s*.38*sin(PI*t))
   }
   g.computeVertexNormals();add(g,bush[i%4],x,y,z,0,i*2.4+x)
  }
 }
 box(sand,0,-.53,0,74,.3,48)
 for(let i=0;i<9;i++)box(stone,0,-.315,10.9+i*1.15,2.52,.16,1.04)
 for(let s of [-1,1])for(let j=0;j<8;j++)plant(s*(1.8+rand()*3),-.37,10.7+j*.8,1.05)
 box(ocean,0,-.61,0,220,.12,220)
 for(let i=0;i<22;i++)palm((i%2?-1:1)*(W+2.7+rand()*14),rand()*26-14,.75+rand()*.88)
 for(let i=0;i<7;i++)palm(rand()*20-10,-7-rand()*5,.9+rand())
 for(let i=0;i<54;i++)plant((i%2?-1:1)*(W+1.8+rand()*5),-.4,rand()*17-6,.8+rand()*.95)
 for(const s of [-1,1]){
  palm(s*(W+2.4),4.5+s*1.7,1.13)
  for(let i=0;i<9;i++)plant(s*(W+1.4),-.38,-3+i*.75,1.1)
 }
 // Deck and recessed pool
 box(grout,0,-.27,0,W*2+.8,.47,10)
 for(let i=0;i<51;i++)box(deck,0,-.032,-4.9+i*.196,W*2+.8,.05,.188)
 if(villa){
 box(stone,0,-.42,7.15,8.5,.18,4.4)
 box(ocean,0,-.31,7.15,8.1,.08,4.18)
 for(let s of [-1,1]){
  box(stone,s*4.17,-.19,7.15,.28,.36,4.7)
  box(stone,0,-.19,7.15+s*2.21,8.5,.36,.26)
 }
 add(new T.PlaneGeometry(8.12,4.22),pool,0,-.085,7.15,-PI/2)
 for(let i=0;i<12;i++)box(stone,-3.8+i*.69,-.2,9.9,.66,.35,1)
 }
 function barrier(x,z,w,d){blockers.push([x-w/2,z-d/2,x+w/2,z+d/2])}
 function partition(x,z,w,d){
  box(wall,x,1.55,z,w,3.1,d);barrier(x,z,w,d)
 }
 partition(0,-3.4,W*2+.18,.16)
 for(let s of [-1,1]){
  partition(W*s,-.1,.16,6.65)
  box(wood,s*(W-.07),1.55,3.18,.22,3.1,.26)
  box(glass,(W+1)/2*s,1.5,3.2,W-1,3,.035)
  barrier((W+1)/2*s,3.2,W-1,.12)
  for(let i=0;i<=(villa?4:2);i++)box(dark,s*(.99+i*(W-1)/(villa?4:2)),1.5,3.22,.072,3,.095)
  for(let j=0;j<9;j++)box(wood,s*(W-.97+j*.11),1.5,3.34,.045,3,.12)
  for(let z of [3.8]){
   cyl(stone,(W-.56)*s,.285,z,.36,.56,.245)
   plant(s*(W-.56),.56,z,1.35)
  }
  const drape=new T.PlaneGeometry(1.1,3,36,16),p=drape.attributes.position
  for(let i=0;i<p.count;i++){
   const u=drape.attributes.uv.getX(i),t=drape.attributes.uv.getY(i)
   p.setXYZ(i,p.getX(i)+s*.16*sin(PI*t),p.getY(i),sin(37*u+t*.48)*.081+.015*sin(79*u))
  }
  drape.computeVertexNormals();add(drape,voile,s*(W-1.04),1.53,2.96)
  box(dark,s*(W-.33),1.78,3.5,.2,.52,.18)
  box(glow,s*(W-.33),1.78,3.61,.15,.42,.06)
  lamp(s*(W-.35),1.8,3.97,5)
 }
 box(dark,0,2.98,3.23,W*2+.12,.19,.19)
 const bath=villa?1.04:2.73,bw=villa?1.84:2.44
 partition(bath-bw/2,-1.95,.12,2.9)
 partition(bath+.49,-.48,bw-.98,.12)
 box(stone,bath,.009,-1.91,bw,.04,2.83)
 box(wood,bath+bw/2-.42,.58,-1.78,.76,.77,1.18)
 barrier(bath+bw/2-.42,-1.78,.76,1.18)
 cyl(white,bath+bw/2-.43,1.01,-1.78,.29,.15,.22)
 box(glass,bath+bw/2-.09,1.7,-1.78,.04,1.13,1.3)
 cyl(metal,bath-.42,2.42,-2.89,.17,.04)
 pins.push(['Banheiro',bath,-1.83])
 if(villa){
  for(let s of [-1,1]){
   partition(s*2.08,-1.2,.13,4.45)
   partition(s*2.08,2.81,.13,.78)
  }
  cyl(deck,-1.02,.79,-1.64,.75,.088)
  cyl(dark,-1.02,.41,-1.64,.33,.8)
  barrier(-1.02,-1.64,1.56,1.56)
  for(let z of [-2.69,-.59])cyl(rug,-1.02,.25,z,.31,.48)
  pins.push(['Jantar',-1.02,-1.64])
 }
 const shade=surface(0x321b0b,null,{transparent:true,opacity:.67,depthWrite:false})
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#000');gradient.addColorStop(.55,'#0009');gradient.addColorStop(1,'#0000')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 shade.map=new T.CanvasTexture(c)
 function ao(x,z,w,d,h=.012){
  add(new T.PlaneGeometry(w,d),shade,x,h,z,-PI/2)
 }
 for(let s of [-1,1]){
  ao(s*2,4.08,2.5,1.48);ao(s*3.44,3.8,1.24,1.24)
 }
 ao(2.54,1.42,1.43,1.32);ao(3.46,1.42,1.32,3.5)
 const bed=(cx,w,cover)=>{
  barrier(cx,-1.94,w+.1,2.56)
  for(let i=0;i<25;i++)box(wood,cx-1.82+i*.152,1.06,-3.29,.127,2.1,.078)
  for(let x of [cx-1.49,cx+1.49]){
   ao(x,-2.78,1.26,1.26,.049);cyl(wood,x,.36,-2.78,.295,.63)
   cyl(metal,x,.91,-2.78,.04,.48);cyl(glow,x,1.19,-2.78,.18,.36,.27)
   lamp(x,1.35,-2.54,4.6)
  }
  box(wood,cx,2.32,-3.28,1.87,.95,.08)
  box(white,cx,2.32,-3.22,1.77,.85,.05)
  for(let i=0;i<3;i++)add(new T.CircleGeometry(.27,40),i===1?cover:deck,cx-.54+i*.54,2.32,-3.18)
  ao(cx,-1.88,w*1.86,4.18,.041)
  ao(cx,-1.88,w*1.54,3.7,.042)
  box(rug,cx,.018,-1.53,w+.95,.026,3.29)
  box(dark,cx,.22,-1.94,w+.12,.34,2.56,.05)
  box(white,cx,.51,-1.94,w,.35,2.44,.13)
  box(wood,cx, .83,-3.19,w+.38,1.55,.13,.04)
  const quilt=new RoundedBoxGeometry(w+.09,.24,1.92,5,.115),p=quilt.attributes.position
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),z=p.getZ(i)
   p.setY(i,p.getY(i)+.022*sin(x*8+z)*sin(z*6)+.014*sin(x*28+sin(z*7))+.009*sin(x*39+z*3))
  }
  quilt.computeVertexNormals();add(quilt,white,cx,.68,-1.57)
  box(cover,cx,.82,-1.1,w+.14,.089,.71,.042)
  for(let s of [-1,1]){
   box(white,cx+w*s*.234,.94,-2.79,w*.48,.63,.28,.13,.05*s,-.36,s*.06)
   box(cover,cx+w*s*.21,.92,-2.46,w*.34,.41,.19,.087,.12*s,-.32)
  }
 }
 const coral=surface(0xc06c42,'linho'),sage=surface(0x80916a,'linho')
 if(villa){
  bed(-4.02,2.06,coral);bed(4.02,2.06,sage)
  pins.push(['Quarto 1',-4,-1.7],['Quarto 2',4,-1.7],['Piscina',0,7.1])
 }else{
  bed(-1.38,2.27,index===0?sage:coral)
  pins.push(['Quarto',-1.38,-1.64],['Varanda',-1.3,4.24])
 }
 if(index===1){
  const tub=new T.Mesh(new T.CylinderGeometry(.81,.64,.66,48),white)
  tub.position.set(2.61,.34,1.54);tub.scale.x=1.35;group.add(tub)
  const bathWater=new T.Mesh(new T.CircleGeometry(.735,48),pool)
  bathWater.position.set(2.61,.683,1.54);bathWater.rotation.x=-PI/2;bathWater.scale.x=1.35;group.add(bathWater)
  barrier(2.61,1.54,2.23,1.68);pins.push(['Banheira',2.61,1.54])
 }
 function couch(x,z,w,m){
  box(m,x,.33,z,w,.52,.85,.115)
  box(m,x,.78,z-.35,w,.66,.23,.098,0,-.07)
  for(let s of [-1,1])box(rug,x+s*w*.28,.78,z-.12,.44,.41,.21,.083,.13*s,-.23)
  barrier(x,z,w,.89);ao(x,z,w*1.72,1.73)
  cyl(wood,x,.25,z+1.06,.38,.46);ao(x,z+1.06,1.2,1.2)
 }
 if(villa){
  couch(0,.51,2.44,white)
  cyl(glow,-1.02,2.28,-1.64,.32,.34,.43)
  cyl(metal,-1.02,2.71,-1.64,.013,.54)
  lamp(-1.02,2.05,-1.57,3.6)
  lamp(.38,2.52,1.76,2.1)
  pins.push(['Sala',0,1.28])
  for(let s of [-1,1])couch(s*4,.6,1.68,white)
 }else if(!index)couch(2.18,.73,1.1,sage)
 else couch(-1.51,.55,2.07,white)
 for(let s of [-1,1]){
  let x=villa?-5+s*.69:-1.98+s*.88
  box(wood,x,.2,4.17,.92,.22,1.47,.06)
  box(white,x,.39,4.17,.92,.21,1.46,.095)
  box(white,x,.67,3.76,.92,.58,.19,.085,0,-.23)
  barrier(x,4.17,.92,1.46)
 }
 flush()
 group.add(roof);parent=roof
 box(wood,0,3.16,0,W*2+.88,.16,7.69)
 for(let i=0;i<=2*W;i++)box(dark,-W+i,3,0,.1,.15,7.8)
 for(let j=0;j<45;j++)box(dark,0,3.29,-3.83+j*.174,W*2+1.14,.12,.17)
 box(deck,0,3.17,3.91,W*2+1.16,.35,.14)
 flush()
 const doors=[]
 for(let s of [-1,1]){
  const door=new T.Group();door.position.set(s*.99,0,3.19)
  parent=door;group.add(door)
  box(glass,-s*.49,1.45,0,.98,2.9,.045)
  box(dark,-s*.925,1.45,0,.072,2.9,.084)
  box(metal,-s*.85,1.19,.09,.032,.43,.05)
  flush();doors.push(door)
 }
 return {W,blockers,pins,group,roof,doors,lights,glow,dispose(){
  coral.dispose();sage.dispose();shade.map.dispose();shade.dispose();group.traverse(o=>o.geometry?.dispose())
  for(const m of [wall,stone,wood,dark,deck,metal,white,accent,rug,glass,voile,glow,...bush,sand,grout,ocean,pool])m.dispose()
 }}
}
