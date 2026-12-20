import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

// Same meshes, same layer placement, same camera/zoom as the existing Lab.
// Lightweight physically based lighting; no external runtime services.
const finishes = [
  [.83,.15,.11,0], [.28,.65,.035,1], [.89,.12,.23,2],
  [.40,.38,.04,3], [.88,.14,.25,2], [.36,.48,.04,3],
  [.60,.27,.13,4], [.50,.35,.10,0], [.40,.30,.12,5],
  [.43,.40,.04,3], [.59,.28,.18,4], [.53,.31,.13,4],
  [.77,.13,.18,5], [.79,.19,.20,2], [.36,.28,.045,1]
];
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const len = x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));

function makeMaterial(row, base) {
  const [roughness, sheen, detail, kind] = finishes[row];
  const material=new THREE.MeshPhysicalMaterial({
    color:0xffffff, vertexColors:true, roughness, metalness:0,
    clearcoat:sheen*.35, clearcoatRoughness:clamp(roughness*.53,.18,.65),
    side:THREE.DoubleSide
  });
  material.onBeforeCompile=shader=>{
    shader.uniforms.foodKind={value:kind};
    shader.uniforms.foodDetail={value:detail};
    shader.vertexShader=shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float sesame; varying vec3 foodPosition; varying float foodSesame;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfoodPosition=position; foodSesame=sesame;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 foodPosition; varying float foodSesame;
    uniform float foodKind, foodDetail;
    float fhash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
    float fnoise(vec3 p){vec3 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);vec3 x=vec3(1,0,0),y=x.yxz,z=x.yzx;return mix(mix(mix(fhash(i),fhash(i+x),f.x),mix(fhash(i+y),fhash(i+x+y),f.x),f.y),mix(mix(fhash(i+z),fhash(i+x+z),f.x),mix(fhash(i+y+z),fhash(i+x+y+z),f.x),f.y),f.z);}
    float fgrain(vec3 p){return .57*fnoise(p*13.)+.28*fnoise(p*45.)+.15*fnoise(p*115.);}
    float textureHeight(vec3 p){
      float coarse=fgrain(p); float pit=fnoise(p*78.);
      if(foodKind==0.)return .55*coarse-.45*smoothstep(.54,.78,pit);
      if(foodKind==2.)return .62*coarse+.38*fnoise(p*88.);
      if(foodKind==3.||foodKind==1.)return .24*fnoise(p*10.);
      return .67*coarse+.33*fnoise(p*48.);
    }`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 fp=foodPosition;
      float coarse=fgrain(fp); float microscopic=fnoise(fp*97.); float detailHeight=textureHeight(fp);
      vec3 tint=vec3(1.);
      if(foodKind==0.){
        float toast=smoothstep(.37,.72,coarse);
        tint=mix(vec3(.73,.48,.30),vec3(1.24,1.09,.83),toast);
        tint*=1.-.27*smoothstep(.52,.82,microscopic);
        tint=mix(tint,vec3(1.15,1.1,1.0),smoothstep(.1,.7,foodSesame));
      }else if(foodKind==2.){
        float sear=smoothstep(.38,.77,coarse);
        tint=mix(vec3(.34,.24,.19),vec3(1.55,1.20,.87),sear);
        tint+=vec3(.22,.13,.07)*smoothstep(.56,.83,microscopic);
      }else if(foodKind==3.||foodKind==1.){
        tint=mix(vec3(.87,.78,.57),vec3(1.12,1.07,.94),fnoise(fp*11.));
      }else{
        tint=mix(vec3(.52,.50,.31),vec3(1.32,1.16,.87),coarse);
      }
      diffuseColor.rgb*=tint;`)
    .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor+(detailHeight-.5)*.32,.16,.97);`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       // Micro-relief in view-space: material detail without changing the silhouette.
       vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);
       vec3 r1=cross(q1,normal),r2=cross(normal,q0);
       float det=dot(q0,r1);
       vec3 grad=sign(det)*(dFdx(detailHeight)*r1+dFdy(detailHeight)*r2);
       float strength=foodDetail*.045*(1.-.85*foodSesame);
       normal=normalize(abs(det)*normal-strength*grad+normal*1e-8);`);
  };
  return material;
}
function makeGeometry(encoded, color) {
  const [vertices,indices]=encoded.map(len);
  const view=new DataView(vertices.buffer),count=vertices.length/10;
  const p=new Float32Array(count*3),n=new Float32Array(count*3),c=new Float32Array(count*3),s=new Float32Array(count);
  const base=new THREE.Color('#'+color),seed=new THREE.Color('#f4d397');
  for(let i=0;i<count;i++){
    for(let j=0;j<3;j++){
      p[i*3+j]=view.getInt16(i*10+j*2,true)/18000;
      n[i*3+j]=view.getInt8(i*10+6+j)/126;
    }
    s[i]=view.getInt8(i*10+9)>0?1:0;
    const col=s[i]?seed:base;
    c.set([col.r,col.g,col.b],i*3);
  }
  const idx=new Uint16Array(indices.length/2),iv=new DataView(indices.buffer);
  for(let i=0;i<idx.length;i++)idx[i]=iv.getUint16(i*2,true);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(p,3));
  g.setAttribute('normal',new THREE.BufferAttribute(n,3));
  g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.setAttribute('sesame',new THREE.BufferAttribute(s,1));
  g.setIndex(new THREE.BufferAttribute(idx,1));g.computeBoundingSphere();
  return g;
}
export function create({cv,assets,palette,state,onLost}) {
  const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.20;
  const surface=renderer.domElement;
  surface.id='gpu';surface.dataset.renderer='three-pbr';surface.setAttribute('aria-hidden','true');
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,40);
  camera.position.set(0,0,9);camera.lookAt(0,0,0);
  const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
  const environment=pmrem.fromScene(room,.055);room.dispose();pmrem.dispose();
  scene.environment=environment.texture;scene.environmentIntensity=.48;
  const ambient=new THREE.HemisphereLight(0xffe8cc,0x594234,.75);scene.add(ambient);
  function light(color,intensity,x,y,z){const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);}
  light(0xffe2bf,2.6,-3,5,6);light(0xdde8ff,.72,4,2,4);light(0xffa767,1.28,1,4,-4);
  const root=new THREE.Group();root.matrixAutoUpdate=false;scene.add(root);
  const cache={},layers=[];
  let signature='',budget=540,last=0,frames=0,ms=0,oldW=0,oldH=0;
  function clearLayers(){while(layers.length){const m=layers.pop();root.remove(m);m.material.dispose();}}
  function ensure(rows){
    const key=rows.join(',');if(key===signature)return;
    signature=key;clearLayers();
    for(const row of rows){
      cache[row]??=makeGeometry(assets[row],palette[row]);
      const mesh=new THREE.Mesh(cache[row],makeMaterial(row,palette[row]));root.add(mesh);layers.push(mesh);
    }
  }
  function dispose(){clearLayers();Object.values(cache).forEach(g=>g.dispose());environment.dispose();renderer.dispose();}
  cv.after(surface);
  surface.addEventListener('webglcontextlost',event=>{event.preventDefault();dispose();surface.remove();onLost();},{once:true});
  return (w,h)=>{
    const a=state(), {rows,z,yaw,pitch,expl,zoom,selected,auto,drag,target}=a;
    ensure(rows);
    const moving=auto||drag||Math.abs(expl-target)>.001;
    const now=performance.now();
    if(auto&&!drag&&last&&now-last<250){ms+=now-last;if(++frames===20){if(ms>850)budget=Math.max(320,budget-80);else if(ms<430)budget=Math.min(780,budget+60);frames=0;ms=0;}}
    last=auto&&!drag?now:0;
    const ratio=moving?Math.min(cv.width/w,budget/Math.max(w,h)):cv.width/w;
    const W=Math.max(1,Math.round(w*ratio)),H=Math.max(1,Math.round(h*ratio));
    if(W!==oldW||H!==oldH){renderer.setSize(W,H,false);oldW=W;oldH=H;}
    surface.style.width='100%';surface.style.height=h+'px';surface.style.top=cv.offsetTop+'px';
    const n=rows.length,mid=(z[n-1]+.35)/2,scale=zoom*Math.min(w/2.95,(h-68)/(2.48+expl*(n-1)*.67));
    camera.left=-w/(2*scale);camera.right=w/(2*scale);camera.top=h/(2*scale);camera.bottom=-h/(2*scale);camera.updateProjectionMatrix();
    const c=Math.cos(yaw+.65),s=Math.sin(yaw+.65),cp=Math.cos(pitch),sp=Math.sin(pitch);
    root.matrix.set(c,-s,0,0,sp*s,sp*c,cp,0,-cp*s,-cp*c,sp,0,0,0,0,1);
    root.matrixWorldNeedsUpdate=true;
    layers.forEach((m,i)=>{
      m.position.z=z[i]-mid+expl*.67*(i-(n-1)/2);
      m.material.color.setScalar(selected<0||selected===i?1:.55);
    });
    renderer.render(scene,camera);
  };
}
