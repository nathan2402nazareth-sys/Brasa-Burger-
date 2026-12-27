import * as T from './vendor/three.module.min.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp, V=(x,y,z)=>new T.Vector3(x,y,z);
const paintColors={silver:[0x7b8490,'Prata grafite'],champagne:[0xb8ac94,'Champagne'],blue:[0x1f426d,'Azul atlântico'],red:[0x751e31,'Vermelho escuro'],black:[0x252a30,'Preto metálico']};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let softwareMode=false;
function material(color,metalness,roughness,more={}){return new T.MeshStandardMaterial({color,metalness,roughness,...more})}
const paint=new T.MeshPhysicalMaterial({color:paintColors.silver[0],metalness:.78,roughness:.29,clearcoat:1,clearcoatRoughness:.13,envMapIntensity:1.35,side:T.DoubleSide});
const rubber=material(0x171918,0,.89), dark=material(0x161b1d,.22,.53,{side:T.DoubleSide}), carbon=material(0x292f33,.45,.46), rim=material(0xadb3b8,.92,.24), chrome=material(0xa1a8b0,1,.16), trim=material(0x49505a,.72,.31), leather=material(0x2d3031,.06,.86), seatTrim=material(0xa39178,.02,.68), glass=new T.MeshPhysicalMaterial({color:0x273f50,metalness:.35,roughness:.16,clearcoat:1,transparent:true,opacity:.54,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.7});
const whiteLED=material(0xf1f7ff,.05,.18,{emissive:0xb6dcff,emissiveIntensity:2.7}),redLED=material(0x650415,.05,.28,{emissive:0xf82434,emissiveIntensity:1.5}),amber=material(0xbd681c,.35,.32,{emissive:0xdc5b18,emissiveIntensity:.25});
function mesh(parent,geometry,mat,x=0,y=0,z=0){const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m}
function box(parent,w,h,d,mat,x,y,z,rot=0){const m=mesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);m.rotation.y=rot;return m}
function cyl(parent,r,h,mat,x,y,z,segments=32){return mesh(parent,new T.CylinderGeometry(r,r,h,segments),mat,x,y,z)}
function ellipsoid(parent,rx,ry,rz,mat,x,y,z){const m=mesh(parent,new T.SphereGeometry(1,softwareMode?12:24,softwareMode?8:14),mat,x,y,z);m.scale.set(rx,ry,rz);return m}
function tube(parent,points,r,mat,closed=false){return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p)),closed),Math.max(8,points.length*(softwareMode?2:5)),r,softwareMode?5:6,closed),mat)}
function surface(parent,fn,nu,nv,mat){
 if(softwareMode){nu=Math.max(3,Math.ceil(nu*.52));nv=Math.max(3,Math.ceil(nv*.65))}
 const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...fn(i/nu,j/nv));
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return mesh(parent,g,mat)
}
function polygon(parent,pts,mat){let a=[];for(let i=1;i<pts.length-1;i++)a.push(...pts[0],...pts[i],...pts[i+1]);let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();return mesh(parent,g,mat)}
// Longitudinal profiles, front at +Z; sculpted surfaces with continuous rounded shoulders.
const strips=[[-2.36,.79,.76,.65],[-2.23,.91,.89,.78],[-1.96,.99,.99,.89],[-1.55,1.045,1.08,.99],[-1.08,1.02,1.095,.98],[-.70,.96,1.06,.95],[0,.94,1.03,.94],[.65,.98,1.05,.96],[1.08,1.02,1.04,.96],[1.55,1.04,1.02,.95],[1.96,.98,.91,.85],[2.22,.9,.77,.70],[2.36,.82,.68,.60]];
function profile(z){z=clamp(z,strips[0][0],strips.at(-1)[0]);let i=0;while(i<strips.length-2&&z>strips[i+1][0])i++;let a=strips[i],b=strips[i+1],t=(z-a[0])/(b[0]-a[0]);let q=[];for(let j=1;j<=3;j++){const prev=strips[Math.max(0,i-1)],next=strips[Math.min(strips.length-1,i+2)];const m0=(b[j]-prev[j])/(b[0]-prev[0])*(b[0]-a[0]),m1=(next[j]-a[j])/(next[0]-a[0])*(b[0]-a[0]);q.push((2*t**3-3*t*t+1)*a[j]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*b[j]+(t**3-t*t)*m1)}return q}
function tp(z,u){const [w,center,edge]=profile(z);return [u*w,edge+(center-edge)*(1-Math.pow(Math.abs(u),2.25)),z]}
function bottom(z){let h=.34;for(const a of [-1.43,1.43]){let d=Math.abs(z-a);if(d<.505)h=Math.max(h,.455+Math.sqrt(Math.max(0,.505**2-d*d)))}return h}
function sidePt(z,v,sign){const [w,,edge]=profile(z);let low=Math.min(bottom(z),edge-.028),y=lerp(low,edge,v),x=sign*w*(.96+Math.sin(v*Math.PI)*.035+.04*v);return [x,y,z]}
function topPatch(parent,a,b,u0,u1,mat=paint,offset=[0,0,0]){return surface(parent,(s,t)=>{let p=tp(lerp(a,b,s),lerp(u0,u1,t));return p.map((x,i)=>x-offset[i])},Math.max(5,Math.ceil((b-a)*21)),12,mat)}
function sidePatch(parent,a,b,sign,mat=paint,offset=[0,0,0],low=0,high=1){return surface(parent,(s,t)=>sidePt(lerp(a,b,s),lerp(low,high,t),sign).map((x,i)=>x-offset[i]),Math.max(8,Math.ceil((b-a)*30)),8,mat)}
function makeCar(){
 const root=new T.Group(), body=new T.Group(), cabin=new T.Group(), doors=[],wheels=[],pivotHood=new T.Group(),pivotTrunk=new T.Group();
 root.add(body,cabin,pivotHood,pivotTrunk);
 // Top fenders + panel gaps; open cabin, under bonnet and rear luggage areas.
 topPatch(body,-2.36,2.36,-1,-.78);topPatch(body,-2.36,2.36,.78,1);
 topPatch(body,-2.36,-2.27,-.78,.78);topPatch(body,-1.50,-1.36,-.78,.78);topPatch(body,.74,.81,-.78,.78);topPatch(body,2.23,2.36,-.78,.78);
 for(const sign of [-1,1]){
  sidePatch(body,-2.36,-.83,sign);sidePatch(body,.83,2.36,sign);sidePatch(body,-.83,.83,sign,paint,[0,0,0],0,.14);
  // sculpted wheel opening surround, rocker and black intake detailing
  for(const z of [-1.43,1.43]){let points=[];for(let i=0;i<=18;i++){const a=Math.PI*i/18,zz=z+.505*Math.cos(a),yy=.455+.505*Math.sin(a),w=profile(zz)[0];points.push([sign*(w+.001),yy,zz])}tube(body,points,.018,dark)}
  tube(body,[[sign*.90,.37,-.89],[sign*.96,.36,-.54],[sign*.95,.36,.46],[sign*.96,.40,.82]],.037,carbon);
 }
 // front and rear sculpted fascias (grille inset, splitter, lamps).
 for(const sign of [-1,1]){
  polygon(body,[[sign*.82,.60,2.36],[sign*.92,.38,2.23],[sign*.75,.27,2.27],[sign*.42,.27,2.38],[sign*.35,.57,2.39]],paint);
  polygon(body,[[sign*.36,.55,2.396],[sign*.79,.59,2.34],[sign*.83,.39,2.28],[sign*.57,.34,2.36]],dark);
  tube(body,[[sign*.17,.65,2.373],[sign*.46,.70,2.30],[sign*.76,.77,2.20],[sign*.91,.77,2.10]],.032,dark);
  tube(body,[[sign*.21,.665,2.386],[sign*.48,.707,2.32],[sign*.77,.775,2.22],[sign*.90,.774,2.13]],.014,whiteLED);
  tube(body,[[sign*.22,.632,2.386],[sign*.55,.682,2.29],[sign*.82,.742,2.16]],.008,whiteLED);
  tube(body,[[sign*.75,.80,-2.26],[sign*.95,.84,-2.12],[sign*.98,.86,-2.0]],.027,redLED);
 }
 polygon(body,[[-.85,.67,2.361],[-.82,.33,2.29],[-.55,.29,2.4],[.55,.29,2.4],[.82,.33,2.29],[.85,.67,2.361]],paint);
 polygon(body,[[-.54,.615,2.372],[.54,.615,2.372],[.65,.37,2.399],[.45,.315,2.413],[-.45,.315,2.413],[-.65,.37,2.399]],dark);
 for(let i=0;i<8;i++)box(body,1.05-.035*Math.abs(i-3),.011,.013,trim,0,.346+i*.034,2.415);
 tube(body,[[-.92,.32,2.22],[-.64,.27,2.36],[0,.255,2.43],[.64,.27,2.36],[.92,.32,2.22]],.035,carbon);
 polygon(body,[[-.79,.78,-2.36],[-.89,.42,-2.26],[-.65,.31,-2.27],[.65,.31,-2.27],[.89,.42,-2.26],[.79,.78,-2.36]],paint);
 box(body,1.47,.16,.10,carbon,0,.34,-2.31);tube(body,[[-.74,.82,-2.33],[-.35,.79,-2.372],[0,.78,-2.376],[.35,.79,-2.372],[.74,.82,-2.33]],.022,redLED);
 for(const x of [-.58,.58]){const ex=box(body,.22,.085,.16,chrome,x,.345,-2.39);box(body,.16,.04,.17,dark,x,.345,-2.405)}
 box(body,1.65,.12,3.39,carbon,0,.34,0);
 // Bonnet: true hinge and visible engine compartment.
 pivotHood.position.set(0,1.055,.81);topPatch(pivotHood,.82,2.218,-.775,.775,paint,[0,1.055,.81]);
 tube(pivotHood,[[-.52,.002,.03],[-.48,-.015,.45],[-.36,-.13,1.27]],.011,trim);
 tube(pivotHood,[[.52,.002,.03],[.48,-.015,.45],[.36,-.13,1.27]],.011,trim);
 box(body,1.46,.14,1.40,dark,0,.53,1.48);box(body,.82,.28,.78,carbon,0,.72,1.43);box(body,.57,.055,.59,trim,0,.891,1.43);
 for(const x of [-.33,.33])for(let i=0;i<4;i++){const m=cyl(body,.08,.20,chrome,x,.76,1.13+i*.19,12);m.rotation.z=Math.PI/2}
 for(const x of [-.54,.54])tube(body,[[x,.72,1.03],[x,.85,1.33],[x*.65,.76,1.76]],.055,dark);
 // Rear boot panel and luggage floor.
 pivotTrunk.position.set(0,1.055,-1.5);topPatch(pivotTrunk,-2.265,-1.505,-.775,.775,paint,[0,1.055,-1.5]);box(body,1.43,.10,.70,dark,0,.54,-1.86);box(body,1.33,.2,.10,leather,0,.68,-1.57);
 // Interior chassis, cockpit, dashboard and sculpted seats.
 box(body,1.52,.13,2.10,dark,0,.54,-.2);
 for(const sign of [-1,1]){
  const sx=sign*.385;ellipsoid(body,.28,.12,.35,leather,sx,.72,-.18);
  const back=ellipsoid(body,.265,.40,.13,leather,sx,1.02,-.48);back.rotation.x=-.17;
  ellipsoid(body,.16,.145,.095,leather,sx,1.40,-.55);
  tube(body,[[sx-.22,.77,-.04],[sx-.23,.93,-.35],[sx-.19,1.23,-.48]],.037,seatTrim);
  tube(body,[[sx+.22,.77,-.04],[sx+.23,.93,-.35],[sx+.19,1.23,-.48]],.037,seatTrim);
 }
 box(body,.22,.21,.85,carbon,0,.79,-.02);box(body,.14,.03,.35,trim,0,.92,.14);
 ellipsoid(body,.76,.16,.22,leather,0,1.12,.67);box(body,1.18,.12,.12,trim,0,1.15,.53);
 const display=box(body,.57,.14,.025,material(0x071319,.1,.25,{emissive:0x0d314b,emissiveIntensity:.55}),.23,1.22,.61);display.rotation.x=-.13;
 const steering=new T.Group();steering.position.set(-.39,1.12,.43);steering.rotation.x=-.27;body.add(steering);
 mesh(steering,new T.TorusGeometry(.153,.027,10,36),leather);box(steering,.235,.04,.035,trim,0,0,0);box(steering,.04,.14,.035,trim,0,-.05,0);ellipsoid(steering,.09,.07,.035,leather,0,0,.015);
 // Roof and raked windscreen: a flowing fastback upper silhouette.
 const roof=[[-1.49,.765,1.075],[-1.19,.715,1.36],[-.81,.638,1.53],[-.35,.61,1.58],[.12,.60,1.55],[.45,.66,1.42],[.79,.79,1.065]];
 function canopy(z){let i=0;while(i<roof.length-2&&z>roof[i+1][0])i++;let a=roof[i],b=roof[i+1],t=clamp((z-a[0])/(b[0]-a[0]),0,1);return [lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
 function canopyPatch(a,b,mat){surface(cabin,(u,v)=>{let z=lerp(a,b,u),[w,h]=canopy(z),x=(v*2-1)*w;return [x,h-.055*Math.pow(Math.abs(x/w),2),z]},24,16,mat)}
 canopyPatch(-.80,.12,paint);canopyPatch(.12,.79,glass);canopyPatch(-1.49,-.8,glass);
 for(const side of [-1,1]){
  let rimPoints=roof.map(([z,w,h])=>[side*w,h-.05,z]);tube(cabin,rimPoints,.024,paint);
  tube(cabin,[[side*.79,1.045,.79],[side*.66,1.37,.45],[side*.6,1.5,.12]],.036,paint);
  tube(cabin,[[side*.77,1.05,-1.49],[side*.715,1.31,-1.19],[side*.64,1.48,-.81]],.038,paint);
  polygon(cabin,[[side*.785,1.066,-1.46],[side*.71,1.30,-1.18],[side*.638,1.47,-.82],[side*.88,1.025,-.78]],glass);
  tube(cabin,[[side*.83,1.048,-1.43],[side*.89,1.045,-.79]],.018,trim);
  // Hinged door and attached side glass. Geometry is authored in pivot-local coordinates.
  const pivot=new T.Group(),off=[side*.94,.43,.83];pivot.position.set(...off);root.add(pivot);
  sidePatch(pivot,-.814,.811,side,paint,off,.14,1);
  const lp=p=>p.map((v,i)=>v-off[i]);
  polygon(pivot,[[side*.94,1.045,-.80],[side*.925,1.045,.77],[side*.66,1.38,.43],[side*.60,1.49,.11],[side*.625,1.51,-.70]].map(lp),glass);
  tube(pivot,[[side*.94,1.05,-.80],[side*.925,1.05,.76],[side*.66,1.38,.43],[side*.60,1.49,.11],[side*.625,1.51,-.70],[side*.94,1.05,-.80]].map(lp),.017,trim);
  tube(pivot,[[side*.95,.86,-.58],[side*.96,.89,-.34]].map(lp),.016,chrome);
  tube(pivot,[[side*.93,.51,-.77],[side*.97,.52,.15],[side*.94,.53,.80]].map(lp),.009,trim);
  const mirror=ellipsoid(pivot,.17,.065,.105,paint,...lp([side*1.02,1.09,.58]));tube(pivot,[[side*.90,1.07,.58],[side*1.02,1.09,.58]].map(lp),.028,dark);
  doors.push({pivot,side});
 }
 // Wheels: tire, alloy spokes, brake discs/calipers, hub, tread rings.
 for(const x of [-1,1])for(const z of [-1.43,1.43]){
  const group=new T.Group();group.position.set(x*.933,.445,z);root.add(group);
  const spin=new T.Group();group.add(spin);
  const tire=mesh(spin,new T.TorusGeometry(.339,.113,softwareMode?9:18,softwareMode?28:48),rubber);tire.rotation.y=Math.PI/2;
  const sidewall=mesh(spin,new T.CylinderGeometry(.417,.417,.21,48),rubber);sidewall.rotation.z=Math.PI/2;
  const outerX=x*.121,disc=mesh(spin,new T.CylinderGeometry(.313,.313,.025,40),dark,outerX,0,0);disc.rotation.z=Math.PI/2;
  const ring=mesh(spin,new T.TorusGeometry(.311,.024,softwareMode?5:9,softwareMode?28:48),rim,outerX+x*.02,0,0);ring.rotation.y=Math.PI/2;
  const brake=mesh(spin,new T.CylinderGeometry(.232,.232,.026,36),trim,outerX+x*.012,0,0);brake.rotation.z=Math.PI/2;
  for(let j=0;j<10;j++){
   let a=j*Math.PI/5;const spoke=box(spin,.026,.043,.245,rim,outerX+x*.037,.167*Math.sin(a),.167*Math.cos(a));spoke.rotation.x=-a;
   const inner=box(spin,.022,.025,.184,chrome,outerX+x*.04,.135*Math.sin(a+.12),.135*Math.cos(a+.12));inner.rotation.x=-(a+.12);
  }
  const hub=mesh(spin,new T.CylinderGeometry(.072,.072,.046,24),chrome,outerX+x*.051,0,0);hub.rotation.z=Math.PI/2;
  for(let j=0;j<5;j++){const a=j*Math.PI*2/5;ellipsoid(spin,.013,.012,.012,dark,outerX+x*.079,.044*Math.sin(a),.044*Math.cos(a))}
  const caliper=box(group,.036,.12,.115,amber,outerX+x*.025,.10,.19);caliper.rotation.x=.42;
  wheels.push({group,spin,x,z});
 }
 return {root,body,cabin,doors,wheels,pivotHood,pivotTrunk};
}
// Canvas2D software projection for browsers without a hardware WebGL context.
// The same Three.js geometry, camera, pivots and materials remain interactive.
class SoftwareRenderer {
 constructor(canvas){this.domElement=canvas;this.ctx=canvas.getContext('2d');if(!this.ctx)throw new Error('Canvas indisponível');this.ratio=1;this.w=1;this.h=1;this.lastDraw=0;this.key=V(.6,.9,.65).normalize();this.fill=V(-.7,.35,-.6).normalize();}
 setPixelRatio(v){this.ratio=v}
 setSize(w,h){const sc=Math.min(1,750/w,530/h);this.w=Math.max(1,Math.round(w*sc));this.h=Math.max(1,Math.round(h*sc));this.domElement.width=this.w;this.domElement.height=this.h;this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';this.depth=new Float32Array(this.w*this.h);}
 render(scene,camera){
  const now=performance.now();this.lastDraw=now;
  const c=this.ctx,w=this.w,h=this.h;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const pv=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),night=scene.background.r<.2;
  const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,night?'#1e2934':'#eaf0eb');bg.addColorStop(.58,night?'#34414d':'#dce4dc');bg.addColorStop(1,night?'#202d36':'#b4c0b6');c.fillStyle=bg;c.fillRect(0,0,w,h);
  function circle(radius,y){c.beginPath();for(let i=0;i<=72;i++){let a=i/72*Math.PI*2,p=V(Math.cos(a)*radius,y,Math.sin(a)*radius).project(camera),x=(p.x*.5+.5)*w,yy=(-p.y*.5+.5)*h;if(!i)c.moveTo(x,yy);else c.lineTo(x,yy)}c.closePath()}
  circle(3.55,-.12);c.fillStyle=night?'#3a444c':'#b0bcb3';c.fill();circle(3.55,-.02);c.fillStyle=night?'#4e5963':'#dbe1d8';c.fill();circle(3.32,.001);c.strokeStyle=night?'#83724c':'#b7a67b';c.lineWidth=1.8;c.stroke();
  const origin=V(0,0,0).project(camera),sx=(origin.x*.5+.5)*w,sy=(-origin.y*.5+.5)*h,scale=clamp(1.8/(camera.position.length()/7),1.1,2.5);
  c.save();c.translate(sx,sy+9);c.scale(1,.33);const shadow=c.createRadialGradient(0,0,1,0,0,w*.25*scale);shadow.addColorStop(0,'rgba(9,17,16,.45)');shadow.addColorStop(.56,'rgba(12,25,22,.22)');shadow.addColorStop(1,'rgba(10,20,16,0)');c.fillStyle=shadow;c.beginPath();c.ellipse(0,0,w*.24*scale,w*.25*scale,0,0,Math.PI*2);c.fill();c.restore();
  const tris=[],eye=camera.position.clone().normalize();
  scene.traverseVisible(o=>{
   if(!o.isMesh||!o.geometry||['cpu-floor','cpu-platform','cpu-ring','cpu-shadow'].includes(o.name))return;
   const g=o.geometry,m=o.material;if(Array.isArray(m)||!m.color)return;const pos=g.attributes.position,normal=g.attributes.normal;if(!pos||!normal)return;
   const matrix=new T.Matrix4().multiplyMatrices(pv,o.matrixWorld).elements,nm=new T.Matrix3().getNormalMatrix(o.matrixWorld).elements,coord=new Float32Array(pos.count*3),norm=new Float32Array(pos.count*3),vc=new Float32Array(pos.count*3),base=m.color.clone().convertLinearToSRGB(),metal=m.metalness||0,rough=m.roughness||.7,transparent=m.transparent&&m.opacity<.98;
   for(let k=0;k<pos.count;k++){const x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k),cw=matrix[3]*x+matrix[7]*y+matrix[11]*z+matrix[15];const k3=k*3;coord[k3]=((matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12])/cw*.5+.5)*w;coord[k3+1]=(-(matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13])/cw*.5+.5)*h;coord[k3+2]=(matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14])/cw;
    const nx=normal.getX(k),ny=normal.getY(k),nz=normal.getZ(k);norm[k3]=nm[0]*nx+nm[3]*ny+nm[6]*nz;norm[k3+1]=nm[1]*nx+nm[4]*ny+nm[7]*nz;norm[k3+2]=nm[2]*nx+nm[5]*ny+nm[8]*nz}
   const idx=g.index?.array,len=idx?idx.length:pos.count,half=this.key.clone().add(eye).normalize();let emission=m.emissiveIntensity||0;
   for(let i=0;i<pos.count;i++){let k=i*3,nx=norm[k],ny=norm[k+1],nz=norm[k+2],ln=Math.hypot(nx,ny,nz)||1;nx/=ln;ny/=ln;nz/=ln;
    let ndv=nx*eye.x+ny*eye.y+nz*eye.z;if(m.side===T.DoubleSide&&ndv<0){nx=-nx;ny=-ny;nz=-nz;ndv=-ndv}
    let lam=Math.max(0,nx*this.key.x+ny*this.key.y+nz*this.key.z),fl=Math.max(0,nx*this.fill.x+ny*this.fill.y+nz*this.fill.z),spec=Math.pow(Math.max(0,nx*half.x+ny*half.y+nz*half.z),metal>.5?12:18),fres=Math.pow(1-Math.abs(ndv),2);
    let light=(night?.39:.59)+lam*(night?.4:.57)+fl*.17,high=(metal*.28+(m.clearcoat||0)*.13)*spec+metal*.13*fres;
    if(m===paint){let ry=2*ndv*ny-eye.y,rx=2*ndv*nx-eye.x;high+=.20*Math.exp(-Math.pow((ry-.50)/.16,2))+.08*Math.exp(-Math.pow((rx+.65)/.26,2));light*=.95}
    if(emission>1)light+=.58;
    vc[k]=clamp(base.r*light+high,0,1)*255;vc[k+1]=clamp(base.g*light+high,0,1)*255;vc[k+2]=clamp(base.b*light+high,0,1)*255;
   }
   for(let k=0;k<len;k+=3){const a=(idx?idx[k]:k)*3,b=(idx?idx[k+1]:k+1)*3,d=(idx?idx[k+2]:k+2)*3;let ax=coord[a],ay=coord[a+1],bx=coord[b],by=coord[b+1],dx=coord[d],dy=coord[d+1];if(Math.max(ax,bx,dx)<-1||Math.max(ay,by,dy)<-1||Math.min(ax,bx,dx)>w+1||Math.min(ay,by,dy)>h+1)continue;
    const winding=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax);if(Math.abs(winding)<.12)continue;if(m.side!==T.DoubleSide&&winding>0)continue;const z=(coord[a+2]+coord[b+2]+coord[d+2])/3;if(z>1||z< -1)continue;
    let nx=norm[a]+norm[b]+norm[d],ny=norm[a+1]+norm[b+1]+norm[d+1],nz=norm[a+2]+norm[b+2]+norm[d+2],nn=Math.hypot(nx,ny,nz)||1;nx/=nn;ny/=nn;nz/=nn;
    if(m.side===T.DoubleSide&&nx*eye.x+ny*eye.y+nz*eye.z<0){nx=-nx;ny=-ny;nz=-nz}
    const lam=Math.max(0,nx*this.key.x+ny*this.key.y+nz*this.key.z),fl=Math.max(0,nx*this.fill.x+ny*this.fill.y+nz*this.fill.z),spec=Math.pow(Math.max(0,nx*half.x+ny*half.y+nz*half.z),metal>.5?8:17),fres=Math.pow(1-Math.abs(nx*eye.x+ny*eye.y+nz*eye.z),2);
    let light=(night?.38:.62)+lam*(night?.39:.50)+fl*.15,high=(metal*.22+(m.clearcoat||0)*.08)*spec+metal*.1*fres;
    if(emission>1)light+=.5;
    let rr=Math.round(clamp(base.r*light+high,0,1)*255),gg=Math.round(clamp(base.g*light+high,0,1)*255),bb=Math.round(clamp(base.b*light+high,0,1)*255);
    const opacity=transparent?Math.max(.42,m.opacity):1;tris.push([z,ax,ay,bx,by,dx,dy,rr,gg,bb,opacity,coord[a+2],coord[b+2],coord[d+2],vc[a],vc[a+1],vc[a+2],vc[b],vc[b+1],vc[b+2],vc[d],vc[d+1],vc[d+2]]);
   }
  });
  // True per-pixel Z-buffer instead of Canvas triangle outlines; prevents cracks and incorrect occlusion.
  const image=c.getImageData(0,0,w,h),pixels=image.data,depth=this.depth;depth.fill(Infinity);
  const translucent=[];
  function raster(t,alpha){
   const ax=t[1],ay=t[2],bx=t[3],by=t[4],dx=t[5],dy=t[6],den=(by-dy)*(ax-dx)+(dx-bx)*(ay-dy);if(Math.abs(den)<.1)return;
   const minX=Math.max(0,Math.floor(Math.min(ax,bx,dx))),maxX=Math.min(w-1,Math.ceil(Math.max(ax,bx,dx))),minY=Math.max(0,Math.floor(Math.min(ay,by,dy))),maxY=Math.min(h-1,Math.ceil(Math.max(ay,by,dy)));
   const z0=t[11],z1=t[12],z2=t[13];
   for(let y=minY;y<=maxY;y++){for(let x=minX;x<=maxX;x++){const px=x+.5,py=y+.5,u=((by-dy)*(px-dx)+(dx-bx)*(py-dy))/den,v=((dy-ay)*(px-dx)+(ax-dx)*(py-dy))/den,q=1-u-v;if(u<-.002||v<-.002||q<-.002)continue;const z=u*z0+v*z1+q*z2,idx=y*w+x;if(z>=depth[idx])continue;const k=idx*4,r=u*t[14]+v*t[17]+q*t[20],g=u*t[15]+v*t[18]+q*t[21],b=u*t[16]+v*t[19]+q*t[22];if(alpha>=.98){depth[idx]=z;pixels[k]=r;pixels[k+1]=g;pixels[k+2]=b}else{pixels[k]=r*alpha+pixels[k]*(1-alpha);pixels[k+1]=g*alpha+pixels[k+1]*(1-alpha);pixels[k+2]=b*alpha+pixels[k+2]*(1-alpha)}pixels[k+3]=255}}
  }
  for(const t of tris){if(t[10]<.98)translucent.push(t);else raster(t,1)}
  translucent.sort((a,b)=>b[0]-a[0]);for(const t of translucent)raster(t,t[10]);c.putImageData(image,0,0);
 }
}
export async function init(){
 const view=$('#threeView'),poster=$('#threePoster'); if(!view.hidden)return;
 let canvas=document.createElement('canvas');let renderer;
 try{const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false});if(!gl)throw new Error('WebGL indisponível');renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,powerPreference:'high-performance',alpha:false});}catch(e){softwareMode=true;canvas=document.createElement('canvas');renderer=new SoftwareRenderer(canvas);$('.three-live').lastChild.textContent=' MODO 3D COMPATÍVEL';}
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.setPixelRatio(softwareMode?1:Math.min(devicePixelRatio||1,1.55));
 view.appendChild(canvas);view.hidden=false;poster.hidden=true;$('#threeOverlay').hidden=false;
 const scene=new T.Scene();scene.background=new T.Color(0xd9dfd9);scene.fog=new T.Fog(0xd9dfd9,12,34);
 if(!softwareMode){const env=new RoomEnvironment();const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(env,.04).texture;env.dispose();pmrem.dispose();}
 const camera=new T.PerspectiveCamera(36,1,.07,70);camera.position.set(5.6,2.9,6.8);
 const controls=new OrbitControls(camera,canvas);controls.target.set(0,.79,0);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=3.7;controls.maxDistance=13;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.18;controls.enablePan=false;controls.update();
 const hemi=new T.HemisphereLight(0xf1f6ff,0x7b796b,2.1);scene.add(hemi);
 const key=new T.DirectionalLight(0xfff3dd,3.2);key.position.set(5,7,7);scene.add(key);
 const fill=new T.DirectionalLight(0xc7e3ff,1.8);fill.position.set(-5,3,-5);scene.add(fill);
 const floorMat=material(0xd0d6cf,.12,.60),platformMat=material(0xe3e6de,.27,.43),ringMat=material(0xab9569,.7,.36),floor=mesh(scene,new T.PlaneGeometry(100,100),floorMat,0,-.14,0);floor.rotation.x=-Math.PI/2;
 const platform=cyl(scene,3.55,.13,platformMat,0,-.075,0,96);const ring=mesh(scene,new T.TorusGeometry(3.35,.017,9,100),ringMat,0,-.001,0);ring.rotation.x=Math.PI/2;
 // Soft contact shadow keeps the model anchored; no live shadow-map cost on phones.
 const sh=document.createElement('canvas');sh.width=sh.height=128;const ctx=sh.getContext('2d');const grad=ctx.createRadialGradient(64,64,12,64,64,63);grad.addColorStop(0,'rgba(15,20,20,.60)');grad.addColorStop(.45,'rgba(15,20,20,.28)');grad.addColorStop(1,'rgba(15,20,20,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const shadow=mesh(scene,new T.PlaneGeometry(4.4,6.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(sh),transparent:true,depthWrite:false}),0,.001,0);shadow.rotation.x=-Math.PI/2;
 floor.name='cpu-floor';platform.name='cpu-platform';ring.name='cpu-ring';shadow.name='cpu-shadow';const car=makeCar();scene.add(car.root);
 const state={left:false,right:false,hood:false,trunk:false,lights:true,wheels:false,orbit:false,night:false,explode:false,tour:false},target={left:0,right:0,hood:0,trunk:0,explode:0},act={...target};
 let color='silver',raf=0,dirty=true,visible=true,last=0,tourStart=0,lastTourStep=-1,camMove=null,zoomBase=1;
 let controlsEnabled=true;
 const basePos={hero:[5.6,2.9,6.8],front:[0,2.3,8.3],side:[8.0,2.1,.02],rear:[.05,2.4,-8.2],top:[0,9.5,.4],cabin:[2.65,2.3,1.4]};
 function cameraTarget(which){return which==='cabin'?V(0,1.04,-.05):V(0,.79,0)}
 function setCamera(which){const p=basePos[which];if(!p)return;state.orbit=false;controls.minDistance=which==='cabin'?1.8:3.7;if(which==='cabin'){state.right=true;updateTargets()}sync();camMove={from:camera.position.clone(),to:V(...p).multiplyScalar(which==='cabin'?1:zoomBase),targetFrom:controls.target.clone(),targetTo:cameraTarget(which),time:performance.now(),duration:reduced?0:720};$$('[data-camera]').forEach(b=>b.classList.toggle('active',b.dataset.camera===which));wake()}
 function resize(){const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();zoomBase=clamp(1.1/(w/h),.88,1.24);dirty=true;wake()}
 function sync(){for(const b of $$('[data-three-action]'))b.setAttribute('aria-pressed',String(state[b.dataset.threeAction]));}
 function status(t){$('#threeStatus').textContent=t}
 function setLight(){whiteLED.emissiveIntensity=state.lights?2.7:0.0;redLED.emissiveIntensity=state.lights?1.5:0.0}
 function setNight(){scene.background.set(state.night?0x242b32:0xd9dfd9);scene.fog.color.copy(scene.background);floorMat.color.set(state.night?0x313b43:0xd0d6cf);platformMat.color.set(state.night?0x48505a:0xe3e6de);hemi.intensity=state.night?.72:2.1;key.intensity=state.night?1.2:3.2;fill.intensity=state.night?1.1:1.8;renderer.toneMappingExposure=state.night?1.0:1.15}
 function updateTargets(){target.left=state.left||state.explode?1:0;target.right=state.right||state.explode?1:0;target.hood=state.hood||state.explode?1:0;target.trunk=state.trunk||state.explode?1:0;target.explode=state.explode?1:0;setLight();setNight();sync();dirty=true;wake()}
 function paintTo(c){if(!paintColors[c])return;color=c;paint.color.set(paintColors[c][0]);$('#threeColorName').textContent=paintColors[c][1];$$('[data-three-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.threeColor===c)));dirty=true;wake()}
 function reset(){Object.assign(state,{left:false,right:false,hood:false,trunk:false,lights:true,wheels:false,orbit:false,night:false,explode:false,tour:false});paintTo('silver');updateTargets();setCamera('hero');status('Veículo restaurado à configuração original.')}
 function action(k){if(!(k in state))return;if(k==='tour'){state.tour=!state.tour;tourStart=performance.now();lastTourStep=-1;if(state.tour)status('Tour animado iniciado.');else status('Tour pausado.');}else{state[k]=!state[k];if(k==='explode')status(state.explode?'Visão de peças: cabine e rodas afastadas de forma ilustrativa.':'Visão de peças recolhida.');else if(k==='left'||k==='right'||k==='hood'||k==='trunk')status((state[k]?'Abrindo ':'Fechando ')+({left:'porta esquerda',right:'porta direita',hood:'capô',trunk:'porta-malas'}[k])+'.');else if(k==='wheels')status(state.wheels?'Rodas em rotação demonstrativa.':'Rodas paradas.');}updateTargets()}
 function animateTour(now){if(!state.tour)return;const elapsed=(now-tourStart)/1000,step=elapsed<2.7?0:elapsed<5.4?1:elapsed<8?2:elapsed<11?3:4;if(step===lastTourStep)return;lastTourStep=step;switch(step){case 0:resetComponents();setCamera('hero');state.lights=true;break;case 1:state.left=true;state.right=true;setCamera('side');break;case 2:state.hood=true;setCamera('front');break;case 3:state.trunk=true;state.night=true;setCamera('rear');break;default:state.tour=false;resetComponents();setCamera('hero');status('Tour concluído. Explore os componentes manualmente.')}updateTargets()}
 function resetComponents(){Object.assign(state,{left:false,right:false,hood:false,trunk:false,lights:true,wheels:false,night:false,explode:false})}
 function step(now){raf=0;if(!visible||document.hidden){last=0;return}const dt=Math.min((now-(last||now))/1000,.05);last=now;let moving=false;animateTour(now);
  for(const k in act){const old=act[k];act[k]=reduced?target[k]:T.MathUtils.damp(old,target[k],7,dt);if(Math.abs(act[k]-target[k])<.001)act[k]=target[k];if(Math.abs(old-act[k])>.00001)moving=true}
  const ex=act.explode;car.doors.forEach(({pivot,side})=>{const open=side<0?act.left:act.right;pivot.rotation.y=-side*open*1.02;pivot.position.y=.43+ex*.17});
  car.pivotHood.rotation.x=-act.hood*.86;car.pivotHood.position.y=1.055+ex*.31;car.pivotTrunk.rotation.x=act.trunk*.78;car.pivotTrunk.position.y=1.055+ex*.25;car.cabin.position.y=ex*.56;
  car.wheels.forEach(({group,spin,x})=>{group.position.x=x*(.933+ex*.67);if(state.wheels)spin.rotation.x+=dt*4.6});
  if(state.orbit&&!camMove){const p=camera.position.clone().sub(controls.target);p.applyAxisAngle(V(0,1,0),dt*.31);camera.position.copy(p.add(controls.target));moving=true}
  if(camMove){const t=camMove.duration?clamp((now-camMove.time)/camMove.duration,0,1):1,e=t*t*(3-2*t);camera.position.lerpVectors(camMove.from,camMove.to,e);controls.target.lerpVectors(camMove.targetFrom,camMove.targetTo,e);moving=true;if(t>=1)camMove=null}
  const ctrlMove=controls.update();if(dirty||moving||ctrlMove||state.wheels||state.tour){renderer.render(scene,camera);dirty=false}
  if(moving||ctrlMove||state.wheels||state.orbit||state.tour||camMove||Object.keys(act).some(k=>Math.abs(act[k]-target[k])>.001)){wake()}else last=0;
 }
 function wake(){if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(step)}
 controls.addEventListener('change',()=>{dirty=true;wake()});controls.addEventListener('start',()=>{camMove=null;state.orbit=false;state.tour=false;sync();$$('[data-camera]').forEach(b=>b.classList.remove('active'));wake()});
 view.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();let p=camera.position.clone().sub(controls.target);if(e.key==='ArrowLeft'||e.key==='ArrowRight')p.applyAxisAngle(V(0,1,0),e.key==='ArrowLeft'?-.15:.15);else if(e.key==='ArrowUp'||e.key==='ArrowDown')p.y=clamp(p.y+(e.key==='ArrowUp'?.3:-.3),1,10);else p.multiplyScalar(e.key==='+'?.9:1.1);camera.position.copy(p.add(controls.target));controls.update();dirty=true;wake()}});
 $$('[data-camera]').forEach(b=>b.addEventListener('click',()=>{state.tour=false;setCamera(b.dataset.camera)}));
 $$('[data-three-action]').forEach(b=>b.addEventListener('click',()=>action(b.dataset.threeAction)));
 $$('[data-three-color]').forEach(b=>b.addEventListener('click',()=>paintTo(b.dataset.threeColor)));
 $('#threeReset').addEventListener('click',reset);
 function manualZoom(f){camMove=null;const delta=camera.position.clone().sub(controls.target),d=clamp(delta.length()*f,controls.minDistance,controls.maxDistance);camera.position.copy(delta.setLength(d).add(controls.target));controls.update();dirty=true;wake()}
 $('#threeZoomIn').addEventListener('click',()=>manualZoom(.87));$('#threeZoomOut').addEventListener('click',()=>manualZoom(1.15));
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){if(state.tour){tourStart=performance.now();lastTourStep=-1}dirty=true;wake()}else if(raf){cancelAnimationFrame(raf);raf=0;last=0}},{rootMargin:'100px'});observer.observe(view);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf){cancelAnimationFrame(raf);raf=0}last=0}else{dirty=true;wake()}});
 const ro=new ResizeObserver(resize);ro.observe(view);resize();setCamera('hero');updateTargets();status(softwareMode?'Modo compatível por CPU: geometria e movimentos reais, com iluminação simplificada.':'Arraste para girar. Use os botões para mover componentes e alterar o acabamento.');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;status('Renderização 3D pausada pelo dispositivo. A galeria fotográfica permanece disponível.')});
}
