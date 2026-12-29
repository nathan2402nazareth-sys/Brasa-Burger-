;(function(){
var bt=i=>document.querySelector(i),Zi=[[15,10,109],[20,18,169],[25,28,239]],Yl=i=>"R$ "+i+",00",Zn=bt("#stage"),Zl=bt("dialog"),Ai=1,Ge=1,Je=0,In;function Ci(){let[i,t,e]=Zi[Ai];bt("#sizes").innerHTML=Zi.map(([n,s],r)=>'<button class="'+(r==Ai?"on":"")+'">'+n+" cm<sub>"+s+" fatias</sub></button>").join(""),document.querySelectorAll("#sizes button").forEach((n,s)=>n.onclick=()=>{Ai=s,Ci(),In?.update()}),bt("#serv").textContent="\u2248 "+t*Ge+" por\xE7\xF5es",bt("#qty").textContent=Ge,bt(".price").textContent=Yl(e*Ge),bt("#minus").disabled=Ge==1,bt("#plus").disabled=Ge==9,bt("#copy").textContent="Copiar pedido",bt("textarea").value="Solina \u2022 "+bt("h1").textContent+`
`+Ge+" \xD7 "+i+" cm (\u2248 "+Ge*t+` fatias)
Total: `+Yl(Ge*e)+(bt("#phrase").value?`
Plaquinha: `+bt("#phrase").value:"")+(bt("#date").value?`
Retirada: `+bt("#date").value.split("-").reverse().join("/"):"")+`
Pode confirmar a disponibilidade?`}bt("#minus").onclick=()=>{Ge--,Ci()};bt("#plus").onclick=()=>{Ge++,Ci()};bt("#make").onclick=bt("#order").onclick=()=>Zl.showModal();bt("#close").onclick=()=>Zl.close();bt("#date").min=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);bt("#date").oninput=bt("#phrase").oninput=Ci;bt("#copy").onclick=async()=>{let i=bt("textarea");try{await navigator.clipboard.writeText(i.value)}catch{if(i.select(),!document.execCommand("copy")){bt("#copy").textContent="Selecione e copie o texto acima";return}}bt("#copy").textContent="Pedido copiado \u2713"};var Zs=0,io=0,Ys=i=>[...document.querySelectorAll(i)],so=[["morango","Morango","ao sol",[109,169,239],bt("section>p").textContent,bt("details p").textContent,"morango, baunilha, geleia e hortel\xE3",["Morango, geleia e chantilly","3 discos de massa de baunilha","2 recheios de creme com morangos"],[16772043,15180363,12586007,16732225,5407269,16761947,16774379,9962006,11162659]],["manga","Manga","com maracuj\xE1",[115,179,249],"Manga em cubos, mousse de maracuj\xE1 e um toque de hortel\xE3. A calda de maracuj\xE1 traz acidez \xE0 massa de baunilha.","Entre os tr\xEAs discos de baunilha, duas camadas de mousse com manga. No topo, cubos de manga, rosetas de mousse e calda com sementes.","manga, maracuj\xE1, baunilha e hortel\xE3",["Manga, calda de maracuj\xE1 e hortel\xE3","3 discos de massa de baunilha","2 recheios de mousse com manga"],[16768659,15644007,16749317,16758558,4355358,3217166,16774634,16024064,11952928]],["cacau","Cacau","com brigadeiro",[125,195,269],"Massa de cacau, ganache cremosa e brigadeiros enrolados no granulado. Lascas de chocolate d\xE3o o toque crocante.","Tr\xEAs discos de cacau intercalados com ganache e chocolate. A cobertura recebe brigadeiros, lascas e calda de chocolate.","cacau, chocolate, leite condensado, granulado e soja",["Brigadeiros, lascas e calda","3 discos de massa de cacau","2 recheios de ganache com chocolate"],[8994858,6368024,4396556,7680027,4355358,3149824,16774378,3542280,10047020]]];Ci();var Js=[...document.querySelectorAll("nav button")];Js.forEach((i,t)=>i.onclick=async()=>{let e=++io;if(Je=t,Js.forEach((n,s)=>n.classList.toggle("on",t==s)),bt("#layers").hidden=t!==3,bt("#hint").hidden=!t,bt("#tag").textContent=t?"\xD8 "+Zi[Ai][0]+" cm":"\u2733 Edi\xE7\xE3o de ver\xE3o",t&&!In)try{bt("#hint").textContent="Carregando modelo 3D\u2026";In=cm(),bt("#hint").textContent="Arraste para girar \u2022 360\xB0"}catch(n){if(e!==io)return;console.error(n),bt("#hint").textContent="3D indispon\xEDvel \u2022 Veja a composi\xE7\xE3o abaixo",bt("#layers").hidden=!1;return}In&&(In.canvas.hidden=!t,In.update()),bt("#stage img").hidden=!!t});bt("#explore").onclick=()=>{Js[3].click(),Zn.scrollIntoView({behavior:"smooth"})};Ys("#flavors button").forEach((i,t)=>i.onclick=()=>{if(Zs===t)return;In?.dispose(),In=null,Zs=t,Js[Je].click(),Ge=1;let[e,n,s,r,a,o,l,c,h]=so[t];Ys("#flavors button").forEach((u,d)=>{u.classList.toggle("on",d===t),u.setAttribute("aria-pressed",t===d)}),bt("#stage img").src=e+".jpg",bt("#stage img").alt=n+" "+s+" com uma fatia destacada",bt("h1").innerHTML=n+" <br><i>"+s+"</i>",bt("section>small").textContent="0"+(t+1)+" / Cole\xE7\xE3o de ver\xE3o",bt("section>p").textContent=a,bt("details p").textContent=o,Ys("details p")[1].textContent="Receita ilustrativa com trigo, leite, ovos, a\xE7\xFAcar, "+l+". Cont\xE9m gl\xFAten e lactose. Confirme a composi\xE7\xE3o e poss\xEDveis tra\xE7os com a confeitaria.",Ys("#layers div").forEach((u,d)=>{u.lastChild.textContent=c[d],u.firstChild.style.background="#"+h[[7,1,0][d]].toString(16).padStart(6,"0")}),Zi.forEach((u,d)=>u[2]=r[d]),Ci()});
function buildCake(T,flavor){
 const root=new T.Group(),parts=[],pi=Math.PI,tau=pi*2,{sin,cos,pow}=Math;
 let seed=12411+flavor;
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const cocoa=flavor===2;
 const [crumb,cream,fruit,glaze]=[
 ['#efb868','#fff0d9','#d32239','#ba0a22'],
 ['#efbf6e','#fff1c5','#ff9609','#ffae05'],
 ['#6e321d','#c3825d','#692b1a','#431914']
 ][flavor];
 // Tileable sponge texture with recessed pores of several scales.
 function texture(pores){
 const n=pores?512:128,c=document.createElement('canvas');c.width=c.height=n;
 const g=c.getContext('2d'),data=g.createImageData(n,n);
 for(let i=0;i<data.data.length;i+=4){
 const v=pores?169+rand()*86:217+rand()*38;
 data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255}
 g.putImageData(data,0,0);
 if(pores){
 for(let k=0;k<10400;k++){
 let x=rand()*n,y=rand()*n,r=.35+pow(rand(),5)*4.0,ry=r*(.5+.7*rand());
 g.fillStyle='rgba(255,246,209,.66)';g.beginPath();g.ellipse(x,y+r*.27,r,ry,0,0,tau);g.fill();
 g.fillStyle='rgba(65,26,9,'+(.18+.58*rand())+')';g.beginPath();g.ellipse(x,y,r,ry,0,0,tau);g.fill();
 }
 }
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
 }
 const grain=texture(true),silk=texture(false);
 function surface(color,roughness,tex,scale){
 return new T.MeshStandardMaterial({color,vertexColors:true,roughness,metalness:0,map:tex,bumpMap:tex,bumpScale:scale})
 }
 const sponge=surface(crumb,.92,grain,.012),creamMat=surface(cream,.56,silk,.002),jam=surface(fruit,.32,silk,.001),icing=surface(glaze,.22,null,0);
 const drops=Array.from({length:23},(_,i)=>[(i+.25+rand()*.5)*tau/23,.027+rand()*.043,.047+pow(rand(),1.8)*.32]);
 function syrup(a){
 let y=.022+.01*sin(13*a)+.01*sin(6*a);
 for(const [center,w,d] of drops){const t=(a-center)/w;
 if(Math.abs(t)<2.9)y+=d/(1+t*t*t*t)}
 return y;
 }
 const levels=[0,.34,.59,.93,1.18,1.54];
 for(const slice of [false,true]){
 const start=slice?-pi/6:pi/6,span=slice?pi/3:5*pi/3;
 for(let layer=0;layer<=4;layer++){
 const obj=new T.Group();root.add(obj);parts.push({obj,layer,slice});
 const a0=levels[layer],a1=levels[layer+1],h=a1-a0;
 // Profiles start at the base axis, round the edge, and return along the upper face.
 function solid(mat,profile,dense=false){
 const pos=[],uv=[],rgb=[],ix=[];
 function put(x,y,z,u,v,s){pos.push(x,y,z);uv.push(u,v);rgb.push(s,s,s)}
 function quad(i,j,k,l){ix.push(i,j,k,k,j,l)}
 const steps=(slice?28:140)*(dense?3:1);
 let length;
 for(let i=0;i<=steps;i++){
 const a=start+span*i/steps,rows=profile(a);length=rows.length;
 for(let j=0;j<length;j++){
 const [r,y,s]=rows[j],x=r*sin(a),z=r*cos(a),idx=pos.length/3;
 const end=j<2||j>=length-2;
 put(x,y,z,end?x*.6:a*6/tau,end?z*.6:y*.6+layer*.239,s);
 if(i&&j)quad(idx-length-1,idx-1,idx-length,idx);
 }
 }
 for(let edge=0;edge<2;edge++){
 const a=start+span*edge,rows=profile(a);
 if(mat===icing)rows.splice(1,6,[1.62,1.532,.85]);
 const eps=mat===jam?(edge?1:-1)*.001:0,dx=eps*cos(a),dz=-eps*sin(a);
 for(let j=1;j<rows.length-1;j++){
 const [r,y,s]=rows[j],idx=pos.length/3,off=layer*.233;
 put(dx,y,dz,off,y*.6,s);put(r*sin(a)+dx,y,r*cos(a)+dz,off+r*.6,y*.6,s);
 if(j>1){if(edge)quad(idx-1,idx-2,idx+1,idx);else quad(idx-2,idx-1,idx,idx+1)}
 }
 }
 const geo=new T.BufferGeometry();
 for(const [key,arr,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,n));
 geo.setIndex(ix);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;obj.add(mesh);
 }
 if(layer%2===0){
 solid(sponge,a=>{
 const r=1.585+.009*sin(12*a+layer)+.005*cos(27*a)+.006*sin(41*a+layer);
 const p=[[0,a0,.67],[r-.041,a0,.60],[r-.014,a0+.009,.50],[r,a0+.025,.65]];
 for(let i=1;i<=7;i++){
 const t=i/8;
 p.push([r+.008*sin(50*a+i)+.006*sin(23*a-i)+.006*sin(t*pi),a0+h*t,.94+.087*sin(9*a+i)+.042*sin(7*i+a)])
 }
 return p.concat([[r,a1-.019,.62],[r-.019,a1-.004,.66],[r-.04,a1,.75],[0,a1,1]]);
 });
 }else{
 const wave=a=>.009*sin(11*a+layer)+.006*sin(23*a)+.003*cos(37*a);
 solid(creamMat,a=>{
 let r=1.588+wave(a)+.011*cos(33*a+layer),w=wave(a);
 return [[0,a0,.8],[1.53,a0,.65],[r-.014,a0+.012,.77],[r,a0+.036,.93],[r+.003,a0+.059+w,.99],[r-.002,a0+.086+w,.95],[r-.009,a0+.115+w,.79],[r-.002,a0+.148+w,.9],[r+.014,a0+.178+w,1],[r+.011,a0+.205,.94],[r,a1-.015,.77],[1.53,a1,.6],[0,a1,.78]]
 });
 solid(jam,a=>{
 const y=a0+.119+wave(a)*1.6,r=1.6+.012*sin(21*a+layer),d=.028+.016*cos(17*a+3*layer)+.005*sin(41*a);
 return [[0,y-d,.84],[1.57,y-d,.78],[r,y-d*.8,.85],[r+.008,y,1],[r,y+d*.87,.94],[1.56,y+d,.86],[0,y+d,.97]]
 });
 }
 if(layer%2){
   const chunk=new T.IcosahedronGeometry(1,1),pts=chunk.attributes.position;
   for(let i=0;i<pts.count;i++){
      const x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i),d=1+.09*cos(7*x+4*y+z*8);
      pts.setXYZ(i,x*d,y*d,z*d)
   }
   chunk.computeVertexNormals();
   const flesh=new T.MeshStandardMaterial({color:cocoa?0xffffff:0xffe6ce,roughness:.38});
   const count=slice?4:25;
   const bits=new T.InstancedMesh(chunk,flesh,count+10),tmp=new T.Object3D();
   for(let i=0;i<count+10;i++){
      let cut=i>=count,edge=i>=count+5;
      const a=cut?start+span*Number(edge):start+span*(i+.35+.28*rand())/count,
       r=cut?.19+.30*((i-count)%5)+.046*rand():1.542,
       side=cut?(edge?-.051:.051):0;
      tmp.position.set(r*sin(a)+side*cos(a),a0+.123+(rand()-.5)*.053,r*cos(a)-side*sin(a));
      tmp.scale.set(.062+rand()*.048,.06+rand()*.041,.059+rand()*.026);
      tmp.rotation.set(rand()*.52,a,rand()-.5);
      tmp.updateMatrix();bits.setMatrixAt(i,tmp.matrix);
      bits.setColorAt(i,new T.Color(fruit).multiplyScalar(.72+rand()*.55));
   }
   obj.add(bits)
 }
 if(layer===4)solid(icing,a=>{
 const y=1.505-syrup(a),r=1.636+.005*sin(18*a),w=.004*sin(17*a);
 return [[0,1.533,.78],[1.57,1.533,.72],[1.575,y+.021,.62],[r-.039,y+.006,.72],[r-.021,y,.82],[r-.007,y+.006,.91],[r,y+.027,.98],[r-.002,(y+1.59)*.5+.018,1],[r,1.585+w,1],[r-.007,1.611+w,1],[r-.025,1.634+w,1],[r-.05,1.647+w,1],[1.51,1.65,1],[0,1.65,1]]
 },true)
 }
 }
 return {root,parts}
}

function decorate(T,flavor){
 const root=new T.Group(), tau=Math.PI*2,{cos,sin,pow,sqrt}=Math;
 let seed=583+flavor;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function material(color,roughness=.62,extra={}){return new T.MeshStandardMaterial({color,roughness,...extra})}
 function patch(nx,ny,f){
   const p=[],uv=[],idx=[],c=[];
   for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const u=i/nx,v=j/ny,[x,y,z,b=1]=f(u,v);
    p.push(x,y,z);uv.push(u,v);c.push(b,b,b);
    if(i&&j){const a=j*(nx+1)+i;idx.push(a-nx-2,a-nx-1,a,a-nx-2,a,a-1)}
   }
   const g=new T.BufferGeometry();
   for(const [k,data,n] of [['position',p,3],['uv',uv,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
   g.setIndex(idx);g.computeVertexNormals();
   const normal=g.attributes.normal;
   for(let j=0;j<=ny;j++){let i=j*(nx+1),k=i+nx;if(Math.hypot(p[i*3]-p[k*3],p[i*3+1]-p[k*3+1],p[i*3+2]-p[k*3+2])<1e-5){
     const n=new T.Vector3().fromBufferAttribute(normal,i).add(new T.Vector3().fromBufferAttribute(normal,k)).normalize();normal.setXYZ(i,n.x,n.y,n.z);normal.setXYZ(k,n.x,n.y,n.z)
   }}return g
 }
 function mesh(parent,g,m,y=0){const s=new T.Mesh(g,m);s.position.y=y;s.castShadow=s.receiveShadow=true;parent.add(s);return s}
 function canvas(size){const c=document.createElement('canvas');c.width=c.height=size;return c.getContext('2d')}
 function tex(ctx,srgb=true){let m=new T.CanvasTexture(ctx.canvas);if(srgb){if(T.SRGBColorSpace)m.colorSpace=T.SRGBColorSpace;else m.encoding=T.sRGBEncoding}return m}
 const oc=canvas(64),shade=oc.createRadialGradient(32,32,1,32,32,32);
 shade.addColorStop(0,'rgba(52,14,0,.6)');shade.addColorStop(.54,'rgba(55,10,0,.29)');shade.addColorStop(1,'rgba(54,11,0,0)');oc.fillStyle=shade;oc.fillRect(0,0,64,64);
 const contact=new T.MeshBasicMaterial({map:tex(oc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const plane=new T.PlaneGeometry(1,1);
 function piece(deg,r,w){
  let a=deg*tau/360,o=new T.Group();o.position.set(sin(a)*r,0,cos(a)*r);o.rotation.y=a;root.add(o);
  if(w){let s=mesh(o,plane,contact,.009);s.rotation.x=-Math.PI/2;s.scale.setScalar(w);s.castShadow=s.receiveShadow=false}return o
 }
 const cream=material(flavor===2?0x945438:0xfff2d9,.68,{vertexColors:true,side:T.DoubleSide});
 const piping=patch(56,21,(u,t)=>{
  const a=u*tau,tw=a+1.58*t+.65*t*t;
  const b=cos(7*a+.8*sin(7*a)),r=(.181+.045*sin(Math.PI*pow(t,.56)))*pow(1-t,.59)*(1+.175*b);
  return [r*sin(tw)+.091*t**5,.35*t-.009,r*cos(tw)-.057*t**4,(.66+.34*Math.min(1,t*6))*(.89+.11*b)]
 });
 function swirl(angle,r,scale){const o=piece(angle,r,.55*scale);mesh(o,piping,cream).rotation.y=rnd()*tau;o.scale.setScalar(scale);return o}
 const greens=material(0x598422,.68,{side:T.DoubleSide,vertexColors:true});
 const leaves=patch(7*8,6,(u,v)=>{
  const a=u*tau,l=Math.abs((u*7)%1-.5)*2,r=.016+v*(.075+.15*(1-l))*(.92+.08*sin(3*a));
  return [r*sin(a),-.045*v+.024*sin(a*4)*v-.065*v*l+.035*v**5,r*cos(a),.36+.62*v-.16*l]
 });
 const twig=material(0x6c8b25),stem=new T.CylinderGeometry(.009,.018,.089,6);
 const cocoa=material(0x4b2015,.37,{side:T.DoubleSide,vertexColors:true});
 const white=material(0xffdfae,.49,{side:T.DoubleSide,vertexColors:true});
 const curlicue=patch(29,4,(u,v)=>{
   const a=8.5*u,r=.035+.069*u;
   return [r*cos(a),r*sin(a),.12*(v-.5)+.14*u,.44+.53*u+.08*v]
 });
 function curl(o,x,y,z,m,sz){let p=mesh(o,curlicue,m,y);p.position.x=x;p.position.z=z;p.rotation.set(.15,rnd()*tau,.8);p.scale.setScalar(sz)}
 const pos=[0,46,84,123,161,199,237,276,314];
 if(flavor===0){
  const c=canvas(512),h=canvas(512);
  let grad=c.createLinearGradient(0,0,0,512);
  for(const [y,col] of [[0,'#ffa05c'],[.14,'#ec321c'],[.38,'#cf0712'],[.76,'#e91c20'],[1,'#93101b']])grad.addColorStop(y,col);
  c.fillStyle=grad;c.fillRect(0,0,512,512);h.fillStyle='#888';h.fillRect(0,0,512,512);
  for(let j=0;j<11;j++){
   let n=[8,13,17,19,20,19,17,16,13,10,6][j];
   for(let k=0;k<n;k++){
    let x=512*(k+.5+.15*(rnd()-.5))/n,y=45+j*42+9*rnd();
    for(const ctx of [c,h]){
     ctx.save();ctx.translate(x,y);ctx.scale(16/n,1.45);ctx.rotate((rnd()-.5)*.35);
     let g=ctx.createRadialGradient(0,0,1,0,0,11);
     g.addColorStop(0,ctx===c?'#6e0004':'#111');g.addColorStop(.59,ctx===c?'#b2091545':'#666');g.addColorStop(.83,ctx===c?'#ffb08a32':'#aaa');g.addColorStop(1,'#ffffff00');
     ctx.fillStyle=g;ctx.fillRect(-11,-11,22,22);ctx.beginPath();ctx.ellipse(0,0,2.6,4.7,0,0,tau);ctx.fillStyle=ctx===c?(rnd()<.7?'#ffa941':'#ffd681'):'#aaa';ctx.fill();ctx.restore()
    }
   }
  }
  const berry=material(0xffffff,.35,{map:tex(c),bumpMap:tex(h,false),bumpScale:.006,vertexColors:true});
  const fruit=patch(36,23,(u,t)=>{
    const a=u*tau,r=.235*pow(Math.max(0,sin(t*Math.PI)),.64)*(.6+.76*t)*(1+.018*cos(5*a)+.015*sin(3*a+2*t));
    return [r*sin(a),.565*t,r*cos(a),.62+.38*Math.min(1,t*3)]
  });
  pos.forEach((angle,i)=>{
   const o=piece(angle,1.13,.68),p=new T.Group();o.add(p);p.position.set(0,-.019,-.04);p.rotation.x=.24+rnd()*.25;p.rotation.z=(rnd()-.5)*.38;
   mesh(p,fruit,berry).rotation.y=rnd()*tau;mesh(p,leaves,greens,.558);mesh(p,stem,twig,.593).rotation.z=.4;
   o.scale.setScalar(.9+rnd()*.15)
  });
 }
 if(flavor===1){
   const mango=material(0xffaa19,.34,{vertexColors:true,side:T.DoubleSide}),mango2=material(0xffc037,.41,{vertexColors:true,side:T.DoubleSide});
   const dice=patch(24,14,(u,v)=>{
     const a=u*tau,t=(v-.5)*Math.PI,box=x=>Math.sign(x)*pow(Math.abs(x),.22),r=box(cos(t));
     return [.159*r*box(sin(a)),.11*box(sin(t)),.123*r*box(cos(a)),.61+.39*v]
   })
   pos.forEach((angle,i)=>{
    let o=piece(angle,1.15,.62);
    for(let j=0;j<3;j++){let d=mesh(o,dice,j===1?mango2:mango,j===2?.29:.106);
     d.position.z=j===2?0:j===1?.115:-.119;d.position.x=(rnd()-.5)*.13;d.rotation.set(rnd()*.32,rnd()*.69,rnd()*.48-.24);d.scale.setScalar(.85+rnd()*.21)
    }
    if(i%2===0){let l=mesh(o,leaves,greens,.158);l.position.x=.18;l.rotation.z=.84;l.scale.setScalar(.9)}
   })
 }
 if(flavor===2){
   const bonbon=material(0x542317,.31,{vertexColors:true});
   const g=patch(26,16,(u,v)=>{
    const a=u*tau,t=(v-.5)*Math.PI,r=.204*cos(t)*(1+.012*sin(a*7+v*7)+.02*cos(4*a));
    return [r*sin(a),.185*sin(t),r*cos(a),.5+.5*v]
   });
   const wafer=new T.BoxGeometry(.267,.441,.082,1,1,1),dark=material(0x37170e,.39),milk=material(0x703620,.46);
   pos.forEach((angle,i)=>{
     let o=piece(angle,1.16,.61);
     if(i%2===0){mesh(o,g,bonbon,.168);curl(o,0,.355,0,cocoa,.75)}
     else {
       const bar=mesh(o,wafer,dark,.179);bar.rotation.set(.37,.35,.44);
       for(let j=0;j<3;j++)for(let k=0;k<2;k++){
         let b=mesh(bar,wafer,milk,(j-1)*.137);b.scale.set(.438,.278,.32);b.position.x=(k-.5)*.127;b.position.z=.05
       }
     }
   })
 }
 for(const a of [15,65,104,142,180,218,256,295,345])swirl(a,1.267,a===15||a===345?.77:1);
 for(const a of [0,61,98,138,180,222,262,299]){
  const o=swirl(a,.78,.69);
  if(flavor!==0)curl(o,0,.196,0,flavor===1?white:cocoa,.67)
 }
 // Scattered couverture shavings around the inner rim.
 const chips=new T.DodecahedronGeometry(1,0),shards=[[],[]];
 for(let i=0;i<110;i++){
   let a=rnd()*tau,r=.32+.64*rnd(),x=r*sin(a),z=r*cos(a);
   if(Math.abs(Math.abs(x)*.866-z*.5)<.06)continue;
   const s=shards[Math.abs(x)*.866-z*.5<0?1:0],size=.008+.027*rnd(),skew=rnd()*2;
   const v=chips.attributes.position;
   for(let j=0;j<v.count;j++)s.push(x+size*(v.getX(j)+v.getZ(j)*skew),.008+size*v.getY(j)*.63,z+size*v.getZ(j)- (s===shards[1]?.55:-.55))
 }
 const crumb=material(flavor===1?0x4a2a16:flavor===2?0xbd7748:0xc4171f);
 shards.forEach((arr,i)=>{if(arr.length){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));geo.computeVertexNormals();let m=mesh(root,geo,crumb);m.position.z=i?.55:-.55}});
 return root
}

function cm(){
const T=THREE, renderer=new T.WebGLRenderer({alpha:true,antialias:true}),canvas=renderer.domElement,
scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,50),{root,parts}=buildCake(T,Zs);
const top=decorate(T,Zs);
for(const child of top.children.slice()){
 const p=child.position,cut=Math.abs(Math.atan2(p.x,p.z))<Math.PI/6;
 p.y+=1.65;parts.find(x=>x.layer===4&&!!x.slice===cut).obj.add(child)
}
scene.add(root);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,1050/Math.max(Zn.clientWidth,Zn.clientHeight)));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true});
scene.add(new T.HemisphereLight(0xfffaff,0xffd1b4,1.09));
function light(color,n,x,y,z){let l=new T.DirectionalLight(color,n);l.position.set(x,y,z);scene.add(l);return l}
const key=light(0xfff4ec,2.08,-4,7,4);key.castShadow=true;key.shadow.mapSize.set(768,768);
Object.assign(key.shadow.camera,{left:-3,right:3,bottom:-3,top:5,near:.1,far:18});key.shadow.normalBias=.009;key.shadow.bias=-.00028;
light(0xffe4ba,2.55,3,4,-4);light(0xfff9ff,.63,3,1,4);
const dish=new T.Group();root.add(dish);
const profile=[[0,-.14],[1.56,-.14],[1.65,-.11],[1.96,-.077],[2.04,-.045],[2.05,-.023],[2.04,-.006],[2.02,0],[1.94,-.008],[1.84,-.019],[1.65,-.009],[0,-.009]];
let plate=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),128),new T.MeshStandardMaterial({color:0xfff6ec,roughness:.27,side:T.DoubleSide}));
plate.receiveShadow=true;dish.add(plate);
const ring=new T.Mesh(new T.TorusGeometry(2.024,.009,8,128),new T.MeshStandardMaterial({color:0xc39150,metalness:.3}));ring.rotation.x=Math.PI/2;dish.add(ring);
const shadow=new T.Mesh(new T.PlaneGeometry(15,15),new T.ShadowMaterial({opacity:.045}));shadow.rotation.x=-Math.PI/2;shadow.position.y=-.152;shadow.receiveShadow=true;scene.add(shadow);plate.castShadow=true;

const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d'),grad=cx.createRadialGradient(64,64,0,64,64,64);
for(const [f,a] of [[0,.46],[.58,.33],[.76,.17],[.91,.035],[1,0]])grad.addColorStop(f,'rgba(75,27,10,'+a+')');
cx.fillStyle=grad;cx.fillRect(0,0,128,128);
const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));contact.rotation.x=-Math.PI/2;scene.add(contact);
let yaw=.46,pitch=.46,drag,frame,last=0,v=0,w=0,u=0,scale=1,mode=0;
function run(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
function draw(now){
 if(!Je)return;
 const dt=Math.min(.08,(now-last)/1000);last=now;
 let anim=false;
 function ease(a,b){if(Math.abs(a-b)<.001)return b;anim=true;return a+(b-a)*(1-Math.exp(-dt*8))}
 scale=ease(scale,[.79,1,1.17][Ai]);u=ease(u,Je>1?1:0);w=ease(w,Je===3?+bt('#gap').value/100:0);
 if(!drag){yaw+=v*dt;v*=Math.exp(-dt*5)}
 root.rotation.y=yaw;root.scale.set(scale,1,scale);
 for(const {obj,layer,slice} of parts){
 obj.visible=slice||u<.995;
 obj.position.set(0,layer*w*.39,slice?.29*(1-u)-.86*u:-.04-u*4);
 obj.scale.setScalar(slice?1:1-u);
 }
 contact.position.y=-.149;contact.scale.setScalar((5.35-3.06*u)*scale);
dish.visible=u<.98;dish.scale.setScalar(1-u);
 let center=.93+.75*w,height=(4.78*(1-u)+3.4*u+1.54*w),width=(4.86-2.11*u)*scale;
 let dist=Math.max(height*Math.max(1,scale*.94),width/camera.aspect)*1.96;
 camera.position.set(0,center+dist*Math.sin(pitch),dist*Math.cos(pitch));camera.lookAt(0,center,0);
 renderer.render(scene,camera);if(anim||Math.abs(v)>.009)run()
}
function update(){
 if(!Je)return;
 bt('#tag').textContent='Ø '+Zi[Ai][0]+' cm';
 if(mode!==Je){mode=Je;yaw=Je===1?.49:1.11;pitch=Je===1?.47:Je===2?.32:.18;v=.04}
 run()
}
function resize(){let x=Zn.clientWidth,y=Zn.clientHeight;renderer.setSize(x,y,false);camera.aspect=x/y;camera.updateProjectionMatrix();run()}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e;v=0};
canvas.onpointermove=e=>{if(!drag)return;let dx=(e.clientX-drag.clientX)*.012;yaw+=dx;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.clientY)*.007,.08,1.25);v=T.MathUtils.clamp(dx*1000/Math.max(16,e.timeStamp-drag.timeStamp),-3,3);drag=e;run()};
canvas.onlostpointercapture=e=>{if(drag&&e.timeStamp-drag.timeStamp>80)v=0;drag=null;run()};
Object.assign(bt('#hint').style,{bottom:'auto',top:'16px',left:'auto',right:'12px',transform:'none',fontSize:'11px',padding:'7px 9px'});
Zn.prepend(canvas);bt('#gap').oninput=run;let ro=new ResizeObserver(resize);ro.observe(Zn);resize();
return {canvas,update,dispose(){ro.disconnect();cancelAnimationFrame(frame);scene.traverse(o=>{o.geometry?.dispose();if(o.material){for(const val of Object.values(o.material))if(val?.isTexture)val.dispose();o.material.dispose()}});key.shadow.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();bt('#gap').oninput=null}}
}

})();